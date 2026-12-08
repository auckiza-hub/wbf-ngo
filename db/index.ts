import { connectPostgres } from "./postgres";
import { connectPglite } from "./pglite";
import { config } from "../lib/server/env";
import type { Database } from "./types";
// Each warm Vercel Node instance keeps one connection to Supabase's pooler.
// Lazy initialization keeps database access out of the build step.
let connection: { database: Database } | undefined;
export function getDb(): Database {
  if (!config.DATABASE_URL) throw new Error("DATABASE_URL is required.");
  if (!connection) {
    connection = config.DATABASE_URL.startsWith("pglite://")
      ? connectPglite(config.DATABASE_URL)
      : connectPostgres(config.DATABASE_URL);
  }
  return connection.database;
}
