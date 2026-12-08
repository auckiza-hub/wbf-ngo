import { supabaseCa } from "./supabase-ca.mjs";

export function safeInteger(value) {
  const number = Number(value);
  if (!Number.isSafeInteger(number))
    throw new Error("Database integer exceeds JavaScript's safe range.");
  return number;
}
export function postgresOptions() {
  return {
    max: 1,
    // Avoid concurrent unprepared protocol exchanges on the transaction pooler.
    // Parallel HTTP requests are queued; each query completes before the next.
    max_pipeline: 1,
    query_timeout: 20,
    queue_timeout: 20,
    prepare: false,
    ssl: { rejectUnauthorized: true, ca: supabaseCa },
    connect_timeout: 15,
    idle_timeout: 20,
    fetch_types: false,
    onnotice: () => {},
    types: {
      safeBigint: { to: 20, from: [20], serialize: String, parse: safeInteger },
    },
  };
}
