export async function api(
  path: string,
  method = "GET",
  data?: unknown,
): Promise<any> {
  if (
    method === "POST" &&
    data instanceof FormData &&
    ["media", "partnerships"].includes(path)
  ) {
    const fields: [string, string][] = [];
    const files: { field: string; file: File }[] = [];
    for (const [field, value] of data.entries()) {
      if (typeof value === "string") fields.push([field, value]);
      else files.push({ field, file: value });
    }
    const uploads = [];
    if (files.length) {
      const { tickets } = await api("uploads", "POST", {
        purpose: path,
        files: files.map(({ field, file }) => ({
          field,
          name: file.name,
          type: file.type,
          size: file.size,
        })),
      });
      for (let index = 0; index < files.length; index++) {
        const ticket = tickets[index],
          file = files[index].file;
        const result = await fetch(ticket.uploadUrl, {
          method: "PUT",
          credentials: "omit",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!result.ok)
          throw new Error(
            "The file could not be uploaded. Please choose it again and retry.",
          );
        uploads.push({ id: ticket.id, token: ticket.token });
      }
    }
    data = { fields, uploads };
  }
  const r = await fetch("/api/" + path, {
    method,
    credentials: "same-origin",
    headers:
      data instanceof FormData ? {} : { "Content-Type": "application/json" },
    ...(data
      ? { body: data instanceof FormData ? data : JSON.stringify(data) }
      : {}),
  });
  const text = await r.text();
  let result: any;
  try {
    result = text ? JSON.parse(text) : null;
  } catch {
    // Proxies and the framework can reject a request before our JSON API runs.
    // Never show a JSON parser error or an HTML error page to the user.
  }
  if (!r.ok) {
    const fallback =
      r.status === 413
        ? "The upload is too large. Please choose a smaller file and try again."
        : `The request could not be completed (${r.status}). Please try again.`;
    throw new Error(
      typeof result?.error === "string" ? result.error : fallback,
    );
  }
  if (text && result === undefined)
    throw new Error(
      "The server returned an unexpected response. Please try again.",
    );
  return result;
}
