// Preserve quoted text/comments; convert only the application's SQL idioms.
// Values are bound separately and are never substituted into SQL text.
export function postgresQuery(source: string) {
  const ignore = /^\s*INSERT OR IGNORE\b/i.test(source);
  const sql = source
    .replace(/^\s*INSERT OR IGNORE\b/i, "INSERT")
    .trim()
    .replace(/;$/, "");
  let index = 0;
  const converted = sql.replace(
    /'(?:''|[^'])*'|"(?:""|[^"])*"|--[^\n]*|\/\*[\s\S]*?\*\/|\?|\bLIKE\b/gi,
    (token) =>
      token === "?" ? `$${++index}` : /^LIKE$/i.test(token) ? "ILIKE" : token,
  );
  return {
    sql: converted + (ignore ? " ON CONFLICT DO NOTHING" : ""),
    parameters: index,
  };
}
