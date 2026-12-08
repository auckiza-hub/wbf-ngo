import { expect, test } from "@playwright/test";
import { build } from "esbuild";
import { readFile } from "node:fs/promises";

// Full Chromium includes the native PDF viewer; headless-shell does not.
test.use({ channel: "chromium" });

test("PDF cards open in the browser viewer and retain a separate download link", async ({ page, context }) => {
  const media = "/api/media/12345678-1234-1234-1234-123456789abc";
  const entries = [
    { id: "preview-report", kind: "document", status: "published", title: "Annual report", summary: "Our annual report", category: "Reports", data: { adminDownload: true, fileType: "PDF", url: media } },
    { id: "preview-image", kind: "document", status: "published", title: "Community photo", summary: "Community gathering", category: "Other", data: { adminDownload: true, fileType: "PNG", url: "/images/hero.png" } },
  ];
  const bundle = await build({
    stdin: { resolveDir: process.cwd(), loader: "tsx", contents: `
      import React from "react";
      import { createRoot } from "react-dom/client";
      import { SiteProvider } from "./components/site/context";
      import { Downloads } from "./components/site/downloads";
      createRoot(document.getElementById("test-root")).render(
        <SiteProvider data={{ organization: {}, content: ${JSON.stringify(entries)}, paymentsEnabled: false, emailEnabled: false }}>
          <div className="glass-site"><Downloads /></div>
        </SiteProvider>
      );` },
    bundle: true, write: false, format: "iife", platform: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  await page.route("**/__downloads-test/", route => route.fulfill({ contentType: "text/html", body: '<!doctype html><html><body><div id="test-root"></div></body></html>' }));
  await page.route("**/api/auth/me", route => route.fulfill({ json: { user: null } }));
  // A valid single-page PDF fixture, with offsets calculated for its cross-reference table.
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 300 300] /Contents 4 0 R >>",
    "<< /Length 0 >>\nstream\n\nendstream",
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => { offsets.push(pdf.length); pdf += `${index + 1} 0 obj\n${object}\nendobj\n`; });
  const xref = pdf.length;
  pdf += `xref\n0 5\n0000000000 65535 f \n${offsets.slice(1).map(offset => `${String(offset).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  await context.route(`**${media}*`, route => route.fulfill({
    contentType: "application/pdf", body: pdf,
    headers: {
      "Content-Disposition": `${new URL(route.request().url()).searchParams.get("preview") === "1" ? "inline" : "attachment"}; filename="report.pdf"`,
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'self'",
      "X-Content-Type-Options": "nosniff",
    },
  }));
  await page.goto("/__downloads-test/");
  await page.addStyleTag({ content: await readFile("app/globals.css", "utf8") + await readFile("app/downloads.css", "utf8") });
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const preview = page.getByRole("link", { name: "Preview Annual report (opens in a new tab)", exact: true });
  await expect(preview).toHaveAttribute("href", media + "?preview=1");
  await expect(preview).not.toHaveAttribute("download");
  await expect(page.getByRole("link", { name: /Preview Community photo/ })).toHaveCount(0);
  const popupPromise = page.waitForEvent("popup");
  await preview.click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL(new RegExp("preview=1$"));
  await expect.poll(async () => (await Promise.all(popup.frames().map(frame => frame.locator("pdf-viewer").count()))).some(count => count > 0)).toBe(true);
  await popup.close();
  const download = page.getByRole("link", { name: "Download Annual report", exact: true });
  await expect(download).toHaveAttribute("href", media);
  await expect(download).toHaveAttribute("download", "");
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 950 });
    await expect(preview).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});

test("Downloads shows admin-published files and keeps uploads in the admin workspace", async ({ page }) => {
  const data = await (await page.request.get("/api/public")).json();
  const documents = data.content.filter((entry: any) => ["document", "report"].includes(entry.kind) && entry.status === "published" && entry.data.adminDownload === true);
  await page.goto("/downloads/");
  await expect(page.locator(".download-card")).toHaveCount(documents.length);
  if (!documents.length) await expect(page.getByRole("heading", { name: "No documents published here yet" })).toBeVisible();
  await expect(page.locator('input[type="file"]')).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("administrator uploads, publishes, hides and removes a download", async ({ page }) => {
  const admin = { id: "admin-preview", name: "Admin", account_type: "admin", roles: ["admin"], permissions: ["content", "media"] };
  let records: any[] = [];
  await page.route("**/api/auth/me", route => route.fulfill({ json: { user: admin } }));
  await page.route("**/api/media", route => {
    expect(route.request().postDataBuffer()!.toString()).toContain("report.pdf");
    return route.fulfill({ status: 201, json: { url: "/api/media/12345678-1234-1234-1234-123456789abc" } });
  });
  await page.route("**/api/admin/content**", route => {
    const request = route.request();
    if (request.method() === "POST") {
      const record = request.postDataJSON();
      expect(record.data.adminDownload).toBe(true);
      records.push({ ...record, id: "download-test" });
      return route.fulfill({ status: 201, json: { id: "download-test" } });
    }
    if (request.method() === "PATCH") { records[0] = request.postDataJSON(); return route.fulfill({ json: { ok: true } }); }
    if (request.method() === "DELETE") { records = []; return route.fulfill({ json: { ok: true } }); }
    return route.fulfill({ json: { items: records } });
  });
  await page.goto("/admin/downloads/");
  await expect(page.getByRole("heading", { name: "No downloads uploaded yet" })).toBeVisible();
  await page.getByRole("textbox", { name: "Title", exact: true }).fill("Annual report");
  await page.getByLabel(/^File \(PDF/).setInputFiles({ name: "report.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\nTest") });
  await page.getByLabel("Visibility", { exact: true }).selectOption("draft");
  await page.getByRole("button", { name: "Upload file", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Annual report" })).toBeVisible();
  await expect(page.locator(".admin-download-list")).toContainText("draft");
  await page.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(page.locator(".admin-download-list")).toContainText("published");
  await page.getByRole("button", { name: "Hide", exact: true }).click();
  await expect(page.locator(".admin-download-list")).toContainText("draft");
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: `/tmp/wbf-admin-downloads-${width}.png`, fullPage: true });
  }
  await page.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(page.getByRole("heading", { name: "No downloads uploaded yet" })).toBeVisible();
});

test("employees cannot access Downloads management", async ({ page }) => {
  await page.route("**/api/auth/me", route => route.fulfill({ json: { user: { id: "editor", name: "Editor", account_type: "employee", roles: ["editor"], permissions: ["content", "media"] } } }));
  await page.goto("/admin/downloads/");
  await expect(page.getByRole("heading", { name: "Administrator access required" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Upload file" })).toHaveCount(0);
  await expect(page.getByRole("navigation", { name: "Administration" }).getByRole("link", { name: "Downloads", exact: true })).toHaveCount(0);
});
