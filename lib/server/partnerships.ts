import { uploadedForm } from "./uploads";
import type { Database } from "../../db/types";
import {
  partnerTypes,
  collaborationAreas,
  partnershipModels,
  partnerFileLimit,
  partnerFileTypes,
} from "../partnerships";
import {
  bucket,
  config,
  first,
  json,
  notify,
  rate,
  requireUser,
  run,
} from "./core";
import { assert, clean, email, now, uid } from "./security";

// Bound streamed bodies too: Content-Length is not guaranteed on uploads.
async function readForm(req: Request) {
  const limit = partnerFileLimit + 100_000;
  assert(
    Number(req.headers.get("content-length") || 0) <= limit,
    "Documents must total 10 MB or less.",
    413,
  );
  assert(
    req.headers.get("content-type")?.startsWith("multipart/form-data"),
    "Submit the application as a form.",
  );
  assert(req.body, "The application is empty.");
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      assert(false, "Documents must total 10 MB or less.", 413);
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return new Response(bytes, {
    headers: { "Content-Type": req.headers.get("content-type")! },
  }).formData();
}

export async function submitPartnership(db: Database, req: Request) {
  await rate(db, req, "contact", 5);
  const form = req.headers.get("content-type")?.includes("application/json")
    ? await uploadedForm(db, req, "partnerships")
    : await readForm(req);
  assert(!form.get("website"), "Please leave the spam protection field empty.");
  assert(
    form.get("consent") === "yes",
    "Please agree to the privacy policy and terms.",
  );
  const name = clean(form.get("name"), 100);
  const address = email(form.get("email"));
  const organization = clean(form.get("organization"), 200);
  const location = clean(form.get("location"), 200);
  const phone = clean(form.get("phone"), 30);
  assert(
    /^[+\d\s().-]{7,30}$/.test(phone) && phone.replace(/\D/g, "").length >= 7,
    "Enter a valid phone number.",
  );
  const partnerType = clean(form.get("partnerType"), 100);
  const focus = clean(form.get("focus"), 100);
  const model = clean(form.get("model"), 100);
  assert(partnerTypes.includes(partnerType), "Choose a partner type.");
  assert(collaborationAreas.includes(focus), "Choose a collaboration area.");
  assert(partnershipModels.includes(model), "Choose a partnership model.");
  const proposal = clean(form.get("message"), 1000);
  const website = String(form.get("organizationWebsite") || "").trim();
  if (website) {
    assert(
      website.length <= 500 &&
        /^https?:\/\/[^\s]+$/i.test(website) &&
        URL.canParse(website),
      "Enter a valid website URL.",
    );
  }
  const documents = form.getAll("documents");
  assert(documents.length <= 3, "Choose up to 3 documents.");
  const uploads: {
    bytes: Uint8Array;
    name: string;
    type: string;
    extension: string;
  }[] = [];
  let total = 0;
  for (const document of documents) {
    assert(
      document instanceof File && document.size > 0,
      "Choose a non-empty document.",
    );
    total += document.size;
    assert(
      total <= partnerFileLimit,
      "Documents must total 10 MB or less.",
      413,
    );
    const extension = partnerFileTypes[document.type];
    assert(extension, "Use PDF, DOC, JPG or PNG documents.");
    const bytes = new Uint8Array(await document.arrayBuffer());
    const signature =
      extension === "pdf"
        ? [37, 80, 68, 70, 45]
        : extension === "png"
          ? [137, 80, 78, 71, 13, 10, 26, 10]
          : extension === "jpg"
            ? [255, 216, 255]
            : [208, 207, 17, 224, 161, 177, 26, 225];
    assert(
      signature.every((value, index) => bytes[index] === value),
      "File content does not match its format.",
    );
    uploads.push({
      bytes,
      type: document.type,
      extension,
      name: document.name.replace(/[\r\n\x00-\x1f]/g, " ").slice(0, 150),
    });
  }
  const id = uid();
  const stored: string[] = [];
  const links: string[] = [];
  try {
    for (const [index, upload] of uploads.entries()) {
      const filename = `${index}.${upload.extension}`;
      const key = `partner-documents/${id}/${filename}`;
      await bucket().put(key, upload.bytes, {
        httpMetadata: { contentType: upload.type },
      });
      stored.push(key);
      links.push(`${upload.name}\n/api/partner-documents/${id}/${filename}`);
    }
    const message = [
      proposal,
      `Organization: ${organization}`,
      `Partner type: ${partnerType}`,
      `Website: ${website || "Not provided"}`,
      `Location: ${location}`,
      `Phone: ${phone}`,
      `Focus: ${focus}`,
      `Partnership model: ${model}`,
      "Privacy policy and terms: Accepted",
      ...(links.length
        ? ["Supporting documents (staff access):\n" + links.join("\n")]
        : []),
    ].join("\n\n");
    await run(
      db,
      "INSERT INTO contacts(id,name,email,subject,message,created_at) VALUES(?,?,?,?,?,?)",
      id,
      name,
      address,
      "Partnership application",
      message,
      now(),
    );
  } catch (error) {
    await Promise.allSettled(stored.map((key) => bucket().delete(key)));
    throw error;
  }
  if (config.CONTACT_NOTIFICATION_EMAIL) {
    await notify(
      db,
      null,
      config.CONTACT_NOTIFICATION_EMAIL,
      "New WBF partnership application",
      "A new partnership application is available in the admin inbox. Reference: " +
        id,
    );
  }
  return json({ ok: true, reference: id.slice(0, 8).toUpperCase() }, 201);
}

export async function downloadPartnerDocument(
  db: Database,
  req: Request,
  path: string,
) {
  await requireUser(db, req, "inbox");
  const match =
    /^partner-documents\/([a-f0-9-]{36})\/([0-2])\.(pdf|doc|jpg|png)$/.exec(
      path,
    );
  assert(match, "Document not found.", 404);
  const contact = await first(
    db,
    "SELECT id FROM contacts WHERE id=?",
    match[1],
  );
  assert(contact, "Document not found.", 404);
  const location = await bucket().signDownload(path, `partner-document-${match[2]}.${match[3]}`);
  assert(location, "File not found.", 404);
  return new Response(null, { status: 302, headers: {
    Location: location, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer",
  }});
}
