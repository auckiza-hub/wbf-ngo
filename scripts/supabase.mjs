import { supabaseClient, reportDatabaseError } from "./supabase-env.mjs";
import { migrateSupabase, checkSupabase } from "./supabase-migrations.mjs";

let sql;
try {
  const command = process.argv[2] || "check";
  if (!["setup", "migrate", "check"].includes(command))
    throw new Error("Unknown Supabase command.");
  sql = await supabaseClient({ migration: command !== "check" });
  if (command === "setup" || command === "migrate") await migrateSupabase(sql);
  await checkSupabase(sql);
  if (
    command !== "check" &&
    process.env.DATABASE_MIGRATION_URL &&
    process.env.DATABASE_URL !== process.env.DATABASE_MIGRATION_URL
  ) {
    const runtime = await supabaseClient();
    try {
      await checkSupabase(runtime);
    } finally {
      await runtime.end({ timeout: 5 });
    }
  }
} catch (error) {
  reportDatabaseError(error);
} finally {
  if (sql) await sql.end({ timeout: 5 });
}
