import test from "node:test";
import assert from "node:assert/strict";
import {
  createStorage,
  boundedBytes,
  allowedMimeTypes,
  storageFileLimit,
} from "../storage/supabase.mjs";
const environment = {
  SUPABASE_URL: "https://example.supabase.co",
  SUPABASE_SECRET_KEY: "sb_secret_test_only",
  SUPABASE_STORAGE_BUCKET: "wbf-files",
};

test("storage uses server credentials and immutable private writes", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, options });
    return Response.json({});
  });
  const storage = createStorage(environment);
  await storage.put("documents/file name.pdf", new Uint8Array([1, 2]), {
    httpMetadata: { contentType: "application/pdf" },
  });
  assert.equal(
    calls[0].url,
    "https://example.supabase.co/storage/v1/object/wbf-files/documents/file%20name.pdf",
  );
  assert.equal(
    calls[0].options.headers.apikey,
    environment.SUPABASE_SECRET_KEY,
  );
  assert.equal(calls[0].options.headers["x-upsert"], "false");
  assert.equal(calls[0].options.headers["Content-Type"], "application/pdf");
  assert.equal(calls[0].options.cache, "no-store");
  await assert.rejects(storage.get("../private"), /Invalid storage path/);
});

test("signed uploads and downloads use separate API paths and a 60-second read expiry", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, options });
    return Response.json(
      url.includes("upload/sign")
        ? { url: "/object/upload/sign/wbf-files/staging/123?token=upload" }
        : { signedURL: "/object/sign/wbf-files/final.pdf?token=read" },
    );
  });
  const storage = createStorage(environment);
  const upload = await storage.signUpload("staging/123");
  assert.equal(new URL(upload).searchParams.get("token"), "upload");
  assert.equal(upload.includes(environment.SUPABASE_SECRET_KEY), false);
  const download = await storage.signDownload("final.pdf", "proposal.pdf");
  assert.equal(JSON.parse(calls[1].options.body).expiresIn, 60);
  assert.equal(new URL(download).searchParams.get("download"), "proposal.pdf");
  assert.equal(calls[0].options.headers["x-upsert"], undefined);
});

test("missing objects normalize native and wrapped Supabase 404 responses", async (t) => {
  let wrapped = false;
  t.mock.method(globalThis, "fetch", async () =>
    wrapped
      ? Response.json(
          { statusCode: "404", error: "not_found" },
          { status: 400 },
        )
      : new Response(null, { status: 404 }),
  );
  const storage = createStorage(environment);
  assert.equal(await storage.get("missing"), null);
  wrapped = true;
  assert.equal(await storage.get("missing"), null);
  assert.equal(await storage.signDownload("missing"), null);
});

test("storage limits streamed reads even without Content-Length", async () => {
  let cancelled = false;
  const stream = new ReadableStream({
    pull(c) {
      c.enqueue(new Uint8Array(5));
    },
    cancel() {
      cancelled = true;
    },
  });
  await assert.rejects(
    boundedBytes(new Response(stream), 8),
    /exceeds its declared size/,
  );
  assert.equal(cancelled, true);
  await assert.rejects(
    boundedBytes(
      new Response("small", { headers: { "content-length": "1000" } }),
      8,
    ),
    /exceeds/,
  );
  assert.deepEqual(
    await boundedBytes(new Response(new Uint8Array([1, 2, 3])), 3),
    new Uint8Array([1, 2, 3]),
  );
});

test("bucket setup creates a private format-limited bucket and validates it", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, options });
    if (calls.length === 1) return new Response(null, { status: 404 });
    return Response.json({
      public: false,
      file_size_limit: storageFileLimit,
      allowed_mime_types: allowedMimeTypes,
    });
  });
  const storage = createStorage(environment);
  await storage.setup();
  const setup = JSON.parse(calls[1].options.body);
  assert.equal(setup.public, false);
  assert.equal(setup.file_size_limit, 10 * 1024 * 1024);
  assert.equal(setup.allowed_mime_types.includes("image/svg+xml"), false);
  assert.equal(setup.name, "wbf-files");
  await storage.check();
});

test("public buckets and unsafe endpoints fail closed without logging secret responses", async (t) => {
  assert.throws(
    () =>
      createStorage({ ...environment, SUPABASE_URL: "https://attacker.test" }),
    /Configure/,
  );
  assert.throws(
    () =>
      createStorage({ ...environment, SUPABASE_STORAGE_BUCKET: "../other" }),
    /Configure/,
  );
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ public: true }),
  );
  await assert.rejects(
    createStorage(environment).check(),
    /bucket settings differ/,
  );
  t.mock.restoreAll();
  t.mock.method(
    globalThis,
    "fetch",
    async () => new Response("private-data-and-key", { status: 403 }),
  );
  await assert.rejects(
    createStorage(environment).get("file"),
    (error) =>
      error.message === "Supabase Storage request failed (403)." &&
      !error.message.includes("private-data"),
  );
});

test("browser sends large file bytes only to Storage and completes with small JSON", async (t) => {
  const { build } = await import("esbuild");
  await build({
    entryPoints: ["lib/client.ts"],
    outfile: "outputs/test-upload-client.mjs",
    bundle: true,
    platform: "node",
    format: "esm",
  });
  const { api } = await import("../outputs/test-upload-client.mjs");
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ url, options });
    if (url === "/api/uploads")
      return Response.json({
        tickets: [
          {
            id: "ticket",
            token: "opaque",
            uploadUrl:
              "https://test.supabase.co/storage/v1/object/upload/sign/staging/file?token=signed",
          },
        ],
      });
    return Response.json({ ok: true });
  });
  const form = new FormData();
  form.set("alt", "Large image");
  form.set("visibility", "private");
  form.set(
    "file",
    new File([new Uint8Array(8_000_000)], "large.png", { type: "image/png" }),
  );
  await api("media", "POST", form);
  assert.equal(calls.length, 3);
  assert.equal(calls[0].url, "/api/uploads");
  assert.equal(JSON.parse(calls[0].options.body).files[0].size, 8_000_000);
  assert.match(calls[1].url, /^https:\/\/test.supabase.co\//);
  assert.equal(calls[1].options.body.size, 8_000_000);
  assert.equal(calls[1].options.credentials, "omit");
  assert.equal(calls[1].options.method, "PUT");
  assert.equal(calls[1].options.headers.Authorization, undefined);
  assert.equal(calls[2].url, "/api/media");
  assert.ok(calls[2].options.body.length < 1000);
  assert.deepEqual(JSON.parse(calls[2].options.body).uploads, [
    { id: "ticket", token: "opaque" },
  ]);
});

test("failed direct upload does not submit metadata", async (t) => {
  const { api } = await import("../outputs/test-upload-client.mjs");
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url) => {
    calls.push(url);
    if (url === "/api/uploads")
      return Response.json({
        tickets: [
          {
            id: "ticket",
            token: "opaque",
            uploadUrl: "https://test.supabase.co/upload",
          },
        ],
      });
    return new Response(null, { status: 413 });
  });
  const form = new FormData();
  form.set("file", new File(["bytes"], "small.png", { type: "image/png" }));
  await assert.rejects(api("media", "POST", form), /could not be uploaded/);
  assert.equal(calls.includes("/api/media"), false);
});
