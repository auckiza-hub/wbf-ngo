import type { Database } from "../../db/types";
import { all, bucket, first, json, rate, requireUser, run } from "./core";
import { assert, body, digest, randomToken, uid } from "./security";
import { partnerFileLimit, partnerFileTypes } from "../partnerships";

export async function createUploadTickets(db: Database, req: Request) {
  const input = await body(req);
  assert(
    input && ["media", "partnerships"].includes(input.purpose),
    "Invalid upload purpose.",
  );
  const purpose = input.purpose as "media" | "partnerships";
  let owner: string | null = null;
  let mediaPermission = false;
  if (purpose === "media") {
    const user = await requireUser(db, req);
    mediaPermission = user.permissions.includes("media");
    assert(
      mediaPermission || user.permissions.includes("products"),
      "Image upload access is required.",
      403,
    );
    owner = user.id;
  }
  await rate(db, req, "upload:" + purpose, purpose === "media" ? 60 : 5);
  assert(
    Array.isArray(input.files) &&
      input.files.length > 0 &&
      input.files.length <= (purpose === "media" ? 1 : 3),
    "Choose a valid number of files.",
  );
  const allowed =
    purpose === "media"
      ? [
          "image/jpeg",
          "image/png",
          "image/webp",
          ...(mediaPermission ? ["application/pdf"] : []),
        ]
      : Object.keys(partnerFileTypes);
  let total = 0;
  // Validate the whole batch before issuing any signed capability.
  for (const file of input.files) {
    assert(
      file && file.field === (purpose === "media" ? "file" : "documents"),
      "Invalid file field.",
    );
    assert(
      typeof file.name === "string" &&
        file.name.length > 0 &&
        file.name.length <= 150,
      "Use a filename of 150 characters or less.",
    );
    assert(allowed.includes(file.type), "This file format is not supported.");
    assert(
      Number.isSafeInteger(file.size) && file.size > 0,
      "Choose a non-empty file.",
    );
    total += file.size;
  }
  assert(
    total <= (purpose === "media" ? 8_000_000 : partnerFileLimit),
    "Files exceed the upload limit.",
    413,
  );
  const storage = bucket();
  const tickets = [];
  for (const file of input.files) {
    const id = uid(),
      token = randomToken();
    // The signed URL may remain valid for two hours. Retain the cleanup record
    // beyond that window, even after consumption, to remove late staging writes.
    await run(
      db,
      "INSERT INTO wbf_internal.upload_tickets(id,token_hash,purpose,owner_id,field,name,mime,size,expires_at,cleanup_after) VALUES(?,?,?,?,?,?,?,?,?,?)",
      id,
      await digest(token),
      purpose,
      owner,
      file.field,
      file.name,
      file.type,
      file.size,
      Date.now() + 15 * 60_000,
      Date.now() + 3 * 60 * 60_000,
    );
    const uploadUrl = await storage.signUpload("staging/" + id);
    tickets.push({ id, token, uploadUrl });
  }
  return json({ tickets }, 201);
}

// JSON completion requests contain only text fields and opaque capabilities.
// Downloaded bytes still pass through the original MIME/signature validators.
export async function uploadedForm(
  db: Database,
  req: Request,
  purpose: "media" | "partnerships",
  owner: string | null = null,
) {
  const input = await body(req);
  assert(
    input &&
      Array.isArray(input.fields) &&
      input.fields.length <= 30 &&
      Array.isArray(input.uploads) &&
      input.uploads.length <= (purpose === "media" ? 1 : 3),
    "Invalid upload submission.",
  );
  const form = new FormData();
  const fileField = purpose === "media" ? "file" : "documents";
  for (const field of input.fields) {
    assert(
      Array.isArray(field) &&
        field.length === 2 &&
        typeof field[0] === "string" &&
        typeof field[1] === "string" &&
        field[0].length <= 100 &&
        field[1].length <= 10_000 &&
        field[0] !== fileField,
      "Invalid form field.",
    );
    form.append(field[0], field[1]);
  }
  const ids = new Set<string>();
  const rows = [];
  let total = 0;
  for (const upload of input.uploads) {
    assert(
      upload &&
        typeof upload.id === "string" &&
        typeof upload.token === "string" &&
        upload.token.length === 64 &&
        !ids.has(upload.id),
      "Invalid upload ticket.",
    );
    ids.add(upload.id);
    const row = await first(
      db,
      "SELECT * FROM wbf_internal.upload_tickets WHERE id=? AND token_hash=? AND purpose=? AND status='pending' AND expires_at>?",
      upload.id,
      await digest(upload.token),
      purpose,
      Date.now(),
    );
    assert(
      row && row.owner_id === owner,
      "Upload expired or belongs to a different account. Choose the file again.",
      403,
    );
    total += row.size;
    rows.push(row);
  }
  assert(
    total <= (purpose === "media" ? 8_000_000 : partnerFileLimit),
    "Files exceed the upload limit.",
    413,
  );
  for (const row of rows) {
    const claimed = await first(
      db,
      "UPDATE wbf_internal.upload_tickets SET status='consumed' WHERE id=? AND status='pending' RETURNING id",
      row.id,
    );
    assert(claimed, "This upload has already been submitted.", 409);
    const storage = bucket();
    try {
      const object = await storage.get("staging/" + row.id, row.size);
      assert(
        object && object.body.byteLength === row.size,
        "The upload is incomplete. Choose the file again.",
      );
      form.append(
        row.field,
        new File([object.body], row.name, { type: row.mime }),
      );
    } finally {
      // Failed cleanup is retried by storage:cleanup after the signed URL expires.
      await storage.delete("staging/" + row.id).catch(() => {});
    }
  }
  return form;
}

export async function cleanupUploads(db: Database) {
  const rows = await all(
    db,
    "SELECT id FROM wbf_internal.upload_tickets WHERE cleanup_after < ? ORDER BY cleanup_after LIMIT 1000",
    Date.now(),
  );
  if (rows.length) {
    await bucket().deleteMany(rows.map((row) => "staging/" + row.id));
    await run(
      db,
      `DELETE FROM wbf_internal.upload_tickets WHERE id IN (${rows.map(() => "?").join(",")})`,
      ...rows.map((row) => row.id),
    );
  }
  return rows.length;
}
