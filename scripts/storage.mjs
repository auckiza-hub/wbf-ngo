import { readFile } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { createHash } from "node:crypto";
import { createStorage } from "../storage/supabase.mjs";
import { loadDatabaseEnvironment, supabaseClient } from "./supabase-env.mjs";
await loadDatabaseEnvironment();
const digest = (bytes) => createHash("sha256").update(bytes).digest("hex");
let sql;
try {
  const storage = createStorage(process.env);
  const command = process.argv[2] || "check";
  if (command === "setup") {
    await storage.setup();
    await storage.check();
    console.log(
      "Private Supabase bucket configured; file types and 10 MiB limit verified.",
    );
  } else if (command === "import") {
    await storage.check();
    const manifestPath = resolve(
      process.argv[3] || "outputs/storage-backup/manifest.json",
    );
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    if (
      manifest.format !== "wbf-storage-backup-v1" ||
      !Array.isArray(manifest.objects)
    )
      throw new Error("Invalid backup manifest.");
    let copied = 0,
      existing = 0;
    for (const object of manifest.objects) {
      if (!/^[a-f0-9]{64}$/.test(object.file) || object.file !== object.sha256)
        throw new Error("Invalid backup file identifier.");
      const bytes = await readFile(resolve(dirname(manifestPath), object.file));
      if (bytes.length !== object.size || digest(bytes) !== object.sha256)
        throw new Error("Backup checksum mismatch; no overwrite performed.");
      const present = await storage.get(object.key);
      if (present) {
        if (digest(present.body) !== object.sha256)
          throw new Error(
            "Destination differs from backup; refusing to overwrite.",
          );
        existing++;
      } else {
        await storage.put(object.key, bytes, {
          httpMetadata: { contentType: object.mime },
        });
        const uploaded = await storage.get(object.key);
        if (!uploaded || digest(uploaded.body) !== object.sha256)
          throw new Error(
            "Uploaded object verification failed. Backup retained.",
          );
        copied++;
      }
    }
    console.log(
      `Verified ${copied + existing} objects (${copied} copied, ${existing} already matching). Local backup retained.`,
    );
  } else if (command === "check") {
    await storage.check();
    sql = await supabaseClient();
    const media = await sql`SELECT key,size FROM media`;
    const contacts =
      await sql`SELECT message FROM contacts WHERE subject='Partnership application'`;
    const keys = new Map(media.map((row) => [row.key, Number(row.size)]));
    for (const row of contacts)
      for (const match of row.message.matchAll(
        /\/api\/(partner-documents\/[a-f0-9-]{36}\/[0-2]\.(?:pdf|doc|jpg|png))/g,
      ))
        keys.set(match[1], null);
    for (const [key, size] of keys) {
      const object = await storage.get(key);
      if (!object || (size !== null && object.body.length !== size))
        throw new Error(
          "A referenced file is missing or has the wrong size. Run storage:import with the verified backup.",
        );
    }
    console.log(`Private bucket and ${keys.size} referenced files verified.`);
  } else if (command === "cleanup") {
    sql = await supabaseClient();
    const rows =
      await sql`SELECT id FROM wbf_internal.upload_tickets WHERE cleanup_after < ${Date.now()} ORDER BY cleanup_after LIMIT 1000`;
    if (rows.length) {
      await storage.deleteMany(rows.map((row) => "staging/" + row.id));
      await sql`DELETE FROM wbf_internal.upload_tickets WHERE id IN ${sql(rows.map((row) => row.id))}`;
    }
    console.log(`Removed ${rows.length} expired staging uploads.`);
  } else throw new Error("Use setup, import, check or cleanup.");
} catch (error) {
  console.error(
    error.code
      ? "Storage operation failed. Check the server configuration and network access."
      : error.message,
  );
  process.exitCode = 1;
} finally {
  if (sql) await sql.end({ timeout: 5 });
}
