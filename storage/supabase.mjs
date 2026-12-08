export const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
  "application/msword",
];
export const storageFileLimit = 10 * 1024 * 1024;
export async function boundedBytes(response, limit) {
  if (Number(response.headers.get("content-length") || 0) > limit) {
    await response.body?.cancel();
    throw new Error("Stored file exceeds its declared size.");
  }
  if (!response.body) throw new Error("Stored file is empty.");
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit)
        throw new Error("Stored file exceeds its declared size.");
      chunks.push(value);
    }
  } catch (error) {
    await reader.cancel();
    throw error;
  } finally {
    reader.releaseLock();
  }
  const result = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    result.set(chunk, offset);
    offset += chunk.length;
  }
  return result;
}
export function createStorage(env) {
  const project = new URL(env.SUPABASE_URL || "https://invalid.supabase.co");
  const secret = env.SUPABASE_SECRET_KEY || env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = env.SUPABASE_STORAGE_BUCKET || "wbf-files";
  if (
    !secret ||
    project.protocol !== "https:" ||
    !project.hostname.endsWith(".supabase.co") ||
    !/^[a-z0-9][a-z0-9-]{0,62}$/.test(bucket)
  )
    throw new Error(
      "Configure SUPABASE_URL, SUPABASE_SECRET_KEY and SUPABASE_STORAGE_BUCKET.",
    );
  const base = project.origin + "/storage/v1";
  const headers = {
    apikey: secret,
    ...(!secret.startsWith("sb_secret_")
      ? { Authorization: `Bearer ${secret}` }
      : {}),
  };
  const objectPath = (key) => {
    if (
      !key ||
      key.split("/").some((part) => !part || part === "." || part === "..")
    )
      throw new Error("Invalid storage path.");
    return bucket + "/" + key.split("/").map(encodeURIComponent).join("/");
  };
  async function request(path, options = {}, missing = false) {
    const response = await fetch(base + path, {
      ...options,
      headers: { ...headers, ...options.headers },
      cache: "no-store",
      signal: AbortSignal.timeout(30_000),
    });
    if (missing && response.status === 404) return null;
    if (missing && response.status === 400) {
      const detail = await response
        .clone()
        .json()
        .catch(() => null);
      if (String(detail?.statusCode) === "404" || detail?.error === "not_found")
        return null;
    }
    if (!response.ok) {
      // Never log raw responses, credentials, object paths or document data.
      const error = new Error(
        `Supabase Storage request failed (${response.status}).`,
      );
      error.status = response.status;
      throw error;
    }
    return response;
  }
  const jsonRequest = (path, method, data) =>
    request(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  function signedLocation(path) {
    const url = new URL(base + path);
    if (
      url.origin !== project.origin ||
      !url.pathname.startsWith("/storage/v1/object/")
    )
      throw new Error("Invalid signed storage URL.");
    return url;
  }
  return {
    async put(key, bytes, options) {
      await request("/object/" + objectPath(key), {
        method: "POST",
        body: bytes,
        headers: {
          "Content-Type": options.httpMetadata.contentType,
          "Cache-Control": "max-age=0",
          "x-upsert": "false",
        },
      });
    },
    async get(key, limit = storageFileLimit) {
      const response = await request(
        "/object/authenticated/" + objectPath(key),
        {},
        true,
      );
      return response ? { body: await boundedBytes(response, limit) } : null;
    },
    async deleteMany(keys) {
      await jsonRequest("/object/" + bucket, "DELETE", { prefixes: keys });
    },
    async delete(key) {
      await jsonRequest("/object/" + bucket, "DELETE", { prefixes: [key] });
    },
    async signUpload(key) {
      const data = await (
        await jsonRequest("/object/upload/sign/" + objectPath(key), "POST", {})
      ).json();
      return signedLocation(data.url).toString();
    },
    async signDownload(key, filename) {
      const response = await request(
        "/object/sign/" + objectPath(key),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ expiresIn: 60 }),
        },
        true,
      );
      if (!response) return null;
      const data = await response.json();
      const url = signedLocation(data.signedURL);
      if (filename) url.searchParams.set("download", filename);
      return url.toString();
    },
    async check() {
      const info = await (await request("/bucket/" + bucket)).json();
      if (
        info.public ||
        Number(info.file_size_limit) !== storageFileLimit ||
        JSON.stringify([...(info.allowed_mime_types || [])].sort()) !==
          JSON.stringify([...allowedMimeTypes].sort())
      )
        throw new Error(
          "Storage bucket settings differ. Run npm run storage:setup.",
        );
      return info;
    },
    async setup() {
      const options = {
        public: false,
        file_size_limit: storageFileLimit,
        allowed_mime_types: allowedMimeTypes,
      };
      const existing = await request("/bucket/" + bucket, {}, true);
      if (existing) await jsonRequest("/bucket/" + bucket, "PUT", options);
      else
        await jsonRequest("/bucket", "POST", {
          id: bucket,
          name: bucket,
          ...options,
        });
    },
  };
}
