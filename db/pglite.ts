import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { databaseAdapter, type QueryExecutor } from "./postgres";
import { safeInteger } from "./postgres-options.mjs";
import type { Database } from "./types";

async function runMigrations(pg: any) {
  const dir = path.join(process.cwd(), "supabase", "migrations");
  const files = (await readdir(dir))
    .filter((name) => name.endsWith(".sql"))
    .sort();
  await pg.transaction(async (tx: any) => {
    await tx.exec(`
      CREATE SCHEMA IF NOT EXISTS wbf_internal;
      CREATE TABLE IF NOT EXISTS wbf_internal.migrations (
        name text PRIMARY KEY,
        checksum text NOT NULL,
        applied_at timestamptz NOT NULL DEFAULT now()
      );
    `);
    for (const name of files) {
      const source = await readFile(path.join(dir, name), "utf8");
      const checksum = createHash("sha256").update(source).digest("hex");
      const existing = await tx.query(
        "SELECT checksum FROM wbf_internal.migrations WHERE name = $1",
        [name],
      );
      if (existing.rows.length > 0) continue;
      await tx.exec(source);
      await tx.query(
        "INSERT INTO wbf_internal.migrations(name, checksum) VALUES($1, $2)",
        [name, checksum],
      );
    }
  });
}

export function connectPglite(url: string): { database: Database } {
  const dataDir = url.slice("pglite://".length) || undefined;
  let readyPromise: Promise<any> | undefined;

  async function getClient() {
    if (!readyPromise) {
      readyPromise = (async () => {
        const { PGlite } = await import("@electric-sql/pglite");
        const pg = new PGlite(dataDir, { parsers: { 20: safeInteger } });
        await pg.exec(`
          DO $$ BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
              CREATE ROLE anon;
            END IF;
            IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
              CREATE ROLE authenticated;
            END IF;
          END $$;
        `);
        await runMigrations(pg);
        return pg;
      })();
    }
    return readyPromise;
  }

  function executor(getConn: () => Promise<any>): QueryExecutor {
    return {
      async query(query, args) {
        const conn = await getConn();
        const result = await conn.query(query, args);
        return { rows: result.rows, changes: result.affectedRows || 0 };
      },
      async transaction(callback) {
        const conn = await getConn();
        return conn.transaction((tx: any) => callback(executor(async () => tx)));
      },
    };
  }

  return {
    database: databaseAdapter(executor(getClient)),
  };
}
