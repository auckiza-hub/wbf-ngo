import {
  loadDatabaseEnvironment,
  supabaseClient,
  reportDatabaseError,
} from "./supabase-env.mjs";
import { checkSupabase, checkMigrations } from "./supabase-migrations.mjs";
import { createStorage } from "../storage/supabase.mjs";
await loadDatabaseEnvironment();
let sql;
try {
  const missing = ["DATABASE_URL", "SUPABASE_URL", "CRON_SECRET"].filter(
    (key) => !process.env[key],
  );
  if (
    !process.env.SUPABASE_SECRET_KEY &&
    !process.env.SUPABASE_SERVICE_ROLE_KEY
  )
    missing.push("SUPABASE_SECRET_KEY");
  if (missing.length)
    throw new Error("Missing deployment variables: " + missing.join(", "));
  if (process.env.CRON_SECRET.length < 32)
    throw new Error("CRON_SECRET needs at least 32 characters.");
  sql = await supabaseClient();
  await checkSupabase(sql);
  await checkMigrations(sql);
  await createStorage(process.env).check();
  console.log(
    "Vercel environment, Supabase schema and private bucket verified. Run storage:check to verify existing file bytes, then npm run build.",
  );
} catch (error) {
  if (
    error.message?.startsWith("Missing deployment") ||
    error.message?.startsWith("CRON_SECRET")
  ) {
    console.error(error.message);
    process.exitCode = 1;
  } else reportDatabaseError(error);
} finally {
  if (sql) await sql.end({ timeout: 5 });
}
