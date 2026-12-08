import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { tableNames } from "../db/table-names.mjs";

export async function migrateSupabase(sql) {
  const directory = new URL("../supabase/migrations/", import.meta.url);
  const files = (await readdir(directory))
    .filter((name) => name.endsWith(".sql"))
    .sort();
  await sql.begin(async (tx) => {
    await tx`SELECT pg_advisory_xact_lock(1948273101)`;
    await tx`CREATE SCHEMA IF NOT EXISTS wbf_internal`;
    await tx`REVOKE ALL ON SCHEMA wbf_internal FROM PUBLIC`;
    await tx`CREATE TABLE IF NOT EXISTS wbf_internal.migrations (name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())`;
    await tx`REVOKE ALL ON wbf_internal.migrations FROM PUBLIC`;
    for (const name of files) {
      const source = await readFile(new URL(name, directory), "utf8");
      const checksum = createHash("sha256").update(source).digest("hex");
      const [applied] =
        await tx`SELECT checksum FROM wbf_internal.migrations WHERE name=${name}`;
      if (applied) {
        if (applied.checksum !== checksum)
          throw new Error(
            `Migration changed: ${name}. Restore it and create a new migration.`,
          );
        continue;
      }
      await tx.unsafe(source);
      await tx`INSERT INTO wbf_internal.migrations(name,checksum) VALUES(${name},${checksum})`;
      console.log(`Applied ${name}`);
    }
  });
}

export async function checkSupabase(sql) {
  // A sequential health query alone misses pool stalls under concurrent traffic.
  await Promise.all(Array.from({ length: 8 }, () => sql`SELECT 1 AS ok`));
  const rows =
    await sql`SELECT c.relname,c.relrowsecurity FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relkind='r'`;
  for (const name of tableNames) {
    const table = rows.find((row) => row.relname === name);
    if (!table)
      throw new Error(
        `Supabase schema missing table ${name}. Run npm run supabase:setup.`,
      );
    if (!table.relrowsecurity)
      throw new Error(`Supabase RLS is disabled on ${name}.`);
  }
  const [role] =
    await sql`SELECT current_user AS name,rolbypassrls OR rolsuper AS bypass FROM pg_roles WHERE rolname=current_user`;
  const inaccessible =
    await sql`SELECT c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='public' AND c.relname=ANY(${tableNames}) AND pg_get_userbyid(c.relowner)<>current_user`;
  if (!role.bypass && inaccessible.length)
    throw new Error(
      "Supabase schema requires the server database owner connection, not the anon/authenticated role.",
    );
  console.log(
    `Supabase connection verified: ${tableNames.length} application tables; RLS enabled.`,
  );
}

export async function checkMigrations(sql) {
  const directory = new URL("../supabase/migrations/", import.meta.url);
  const files = (await readdir(directory))
    .filter((name) => name.endsWith(".sql"))
    .sort();
  const applied = await sql`SELECT name,checksum FROM wbf_internal.migrations`;
  for (const name of files) {
    const checksum = createHash("sha256")
      .update(await readFile(new URL(name, directory)))
      .digest("hex");
    if (!applied.some((row) => row.name === name && row.checksum === checksum))
      throw new Error(
        "Supabase schema migration pending or changed: " +
          name +
          ". Run npm run db:migrate.",
      );
  }
}
