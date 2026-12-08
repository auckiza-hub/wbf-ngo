import { DatabaseSync } from "node:sqlite";
import { createHash } from "node:crypto";
import { tableNames } from "../../db/table-names.mjs";

export function quoteIdentifier(value) {
  if (!/^[a-z_][a-z0-9_]*$/.test(value))
    throw new Error("Source schema has an invalid identifier.");
  return `"${value}"`;
}
export function rowDigest(rows, columns) {
  return createHash("sha256")
    .update(
      JSON.stringify(rows.map((row) => columns.map((column) => row[column]))),
    )
    .digest("hex");
}
export function readSqliteSnapshot(filename) {
  const db = new DatabaseSync(filename, { readOnly: true });
  try {
    db.exec("BEGIN");
    const known = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table'")
      .all()
      .map((row) => row.name);
    const unknown = known.filter(
      (name) =>
        !tableNames.includes(name) &&
        !name.startsWith("sqlite_") &&
        !name.startsWith("_cf_") &&
        name !== "d1_migrations",
    );
    if (unknown.length)
      throw new Error(
        `Source contains unmapped tables: ${unknown.join(", ")}. Add a migration before copying.`,
      );
    if (db.prepare("PRAGMA foreign_key_check").all().length)
      throw new Error(
        "Source database has foreign-key violations. Repair them before migration.",
      );
    const tables = tableNames.map((name) => {
      if (!known.includes(name))
        throw new Error(
          `Source schema missing ${name}. Apply SQLite fixture migrations before exporting.`,
        );
      const columns = db
        .prepare(`PRAGMA table_info(${quoteIdentifier(name)})`)
        .all()
        .map((column) => column.name)
        .sort();
      const rows = db
        .prepare(
          `SELECT * FROM ${quoteIdentifier(name)} ORDER BY id COLLATE BINARY`,
        )
        .all();
      return { name, columns, rows, checksum: rowDigest(rows, columns) };
    });
    db.exec("COMMIT");
    return {
      format: "wbf-d1-snapshot-v1",
      exportedAt: new Date().toISOString(),
      tables,
    };
  } finally {
    db.close();
  }
}

export async function importSnapshot(sql, snapshot) {
  if (
    snapshot.format !== "wbf-d1-snapshot-v1" ||
    JSON.stringify(snapshot.tables.map((table) => table.name)) !==
      JSON.stringify(tableNames)
  ) {
    throw new Error(
      "Source schema does not match the expected application tables.",
    );
  }
  await sql.begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(1948273101)`;
    await tx.unsafe(
      `LOCK TABLE ${tableNames.map((name) => "public." + quoteIdentifier(name)).join(",")} IN ACCESS EXCLUSIVE MODE`,
    );
    for (const table of snapshot.tables) {
      const [existing] = await tx.unsafe(
        `SELECT count(*) AS total FROM public.${quoteIdentifier(table.name)}`,
      );
      if (Number(existing.total))
        throw new Error(
          `Destination is not empty: ${table.name}. Use an empty project; existing data will not be overwritten.`,
        );
      const columns =
        await tx`SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name=${table.name} ORDER BY column_name`;
      if (
        JSON.stringify(columns.map((row) => row.column_name)) !==
        JSON.stringify(table.columns)
      )
        throw new Error(
          `Source schema differs for ${table.name}. Apply outstanding SQLite fixture migrations.`,
        );
      if (rowDigest(table.rows, table.columns) !== table.checksum)
        throw new Error(
          `Copy verification failed: source checksum for ${table.name}.`,
        );
    }
    // Existing product stock already includes pending reservations. Do not
    // reserve it a second time while restoring historical order items.
    await tx`ALTER TABLE public.store_items DISABLE TRIGGER store_reserve_stock`;
    for (const table of snapshot.tables) {
      for (let offset = 0; offset < table.rows.length; offset += 100) {
        const rows = table.rows.slice(offset, offset + 100);
        const args = rows.flatMap((row) =>
          table.columns.map((column) => row[column]),
        );
        let parameter = 0;
        const placeholders = rows
          .map(
            () => `(${table.columns.map(() => `$${++parameter}`).join(",")})`,
          )
          .join(",");
        await tx.unsafe(
          `INSERT INTO public.${quoteIdentifier(table.name)} (${table.columns.map(quoteIdentifier).join(",")}) VALUES ${placeholders}`,
          args,
        );
      }
      const copied = await tx.unsafe(
        `SELECT * FROM public.${quoteIdentifier(table.name)} ORDER BY id COLLATE "C"`,
      );
      if (rowDigest(copied, table.columns) !== table.checksum)
        throw new Error(
          `Copy verification failed: ${table.name}. Transaction rolled back.`,
        );
    }
    await tx`ALTER TABLE public.store_items ENABLE TRIGGER store_reserve_stock`;
  });
}

