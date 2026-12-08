import { mkdir, readFile, writeFile } from "node:fs/promises";

// Keep the original scans intact. The SVG viewport excludes only the footer
// strips (starting around y=1440), including when opened at full size.
const root = new URL("../public/images/profile-2025/", import.meta.url);
await mkdir(new URL("previews/", root), { recursive: true });
for (const page of [...Array.from({ length: 15 }, (_, i) => i + 2), 18, 19]) {
  const original = await readFile(new URL(`page-${page}.webp`, root));
  await writeFile(
    new URL(`previews/page-${page}.svg`, root),
    `<svg xmlns="http://www.w3.org/2000/svg" width="2200" height="1428" viewBox="0 0 2200 1428" overflow="hidden"><image width="2200" height="1556" href="data:image/webp;base64,${original.toString("base64")}"/></svg>\n`,
  );
}
