import { readFile } from "node:fs/promises";
import { parseEnv } from "node:util";
import postgres from "postgres";
import { postgresOptions } from "../db/postgres-options.mjs";

export async function loadDatabaseEnvironment() {
  // Shell values win. Local overrides win over the shared example/environment.
  for (const file of [".env.local", ".env"]) {
    let text;
    try {
      text = await readFile(file, "utf8");
    } catch (error) {
      if (error.code === "ENOENT") continue;
      throw error;
    }
    for (const [key, value] of Object.entries(parseEnv(text)))
      process.env[key] ??= value;
  }
}

export async function supabaseClient({ migration = false } = {}) {
  await loadDatabaseEnvironment();
  const value =
    (migration && process.env.DATABASE_MIGRATION_URL) ||
    process.env.DATABASE_URL;
  if (!value)
    throw new Error(
      "Set DATABASE_URL in .env.local to the Supabase PostgreSQL connection string.",
    );
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("DATABASE_URL is not a valid PostgreSQL URL.");
  }
  if (
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    !url.password ||
    /\[.*\]/.test(value)
  ) {
    throw new Error(
      "Use a complete PostgreSQL URL, replace the password placeholder, and URL-encode special characters.",
    );
  }
  return postgres(value, postgresOptions());
}

export function reportDatabaseError(error) {
  // Driver errors can contain credentials, SQL parameters or private records.
  const known = [
    "Set DATABASE_URL",
    "DATABASE_URL is not",
    "Use a complete",
    "Migration changed:",
    "Destination is not empty:",
    "Source database",
    "Source schema",
    "Source contains",
    "Copy verification failed:",
    "Supabase schema",
    "Supabase RLS",
  ];
  console.error(
    known.some((prefix) => error.message?.startsWith(prefix))
      ? error.message
      : `Database operation failed (${String(error.code || "unknown").replace(/[^A-Z0-9_]/gi, "")}). Check credentials, network access and the setup guide. Secrets and row data were not logged.`,
  );
  process.exitCode = 1;
}
