import { expect, test } from "@playwright/test";
import { build } from "esbuild";
import { resourcePages } from "../../lib/resource-pages";

for (const width of [1440, 390, 768, 320]) {
  test(`resource pages show topic posters and readable content at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const topic of resourcePages) {
      expect((await page.goto(`/${topic.id}/`))?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute(
        "data-hydrated",
        "true",
      );
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        topic.headline,
      );
      await expect(page).toHaveTitle(new RegExp(topic.title));
      const poster = page.locator(".foundation-poster > img");
      await expect(poster).toHaveAttribute("src", topic.image);
      await expect
        .poll(() =>
          poster.evaluate(
            (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
          ),
        )
        .toBe(true);
      expect((await poster.boundingBox())!.width).toBeGreaterThanOrEqual(
        width - 1,
      );
      const nav = page.getByRole("navigation", { name: "Explore resources" });
      await expect(nav.getByRole("link")).toHaveCount(5);
      await expect(
        nav.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("aria-current", "page");
      if (topic.id !== "policies") {
        await expect(page.locator(".resource-topic-guide article")).toHaveCount(
          3,
        );
        await expect(
          page.getByRole("region", { name: `${topic.title} collection` }),
        ).toContainText(topic.introduction);
      } else
        await expect(page.locator(".foundation-policy-grid a")).toHaveCount(4);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);
      if ([1440, 390].includes(width))
        await page.screenshot({
          path: `/private/tmp/wbf-resource-${topic.id}-${width}.png`,
        });
    }
    expect(errors).toEqual([]);
  });
}

test("resource menu, published collections and existing policy links remain connected", async ({
  page,
  request,
}) => {
  const { content } = await (await request.get("/api/public")).json();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/resources/");
    if (width === 390)
      await page
        .getByRole("button", { name: "Open menu", exact: true })
        .click();
    await page
      .getByRole("button", { name: "Resources submenu", exact: true })
      .click();
    const menu = page.locator(".masthead-mega");
    for (const topic of resourcePages)
      await expect(
        menu.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("href", `/${topic.id}/`);
    await menu.getByRole("link", { name: "Certificate", exact: true }).click();
    await expect(page).toHaveURL(/\/certificates\/?$/);
    await page
      .getByRole("navigation", { name: "Explore resources" })
      .getByRole("link", { name: "Policies", exact: true })
      .click();
    for (const href of ["/privacy/", "/terms/", "/refund/", "/cookies/"]) {
      await expect(
        page.locator(`.foundation-policy-grid a[href="${href}"]`),
      ).toBeVisible();
      expect((await request.get(href)).status()).toBe(200);
    }
  }
  for (const topic of resourcePages.filter(
    (topic) => topic.id !== "policies",
  )) {
    const entries = content.filter((entry: any) =>
      topic.id === "testimonials"
        ? entry.kind === "post" && /^testimonials?$/i.test(entry.category)
        : ["document", "report"].includes(entry.kind) &&
          (topic.id === "license"
            ? entry.category === "Registration"
            : topic.id === "certificates"
              ? /\bcertificates?\b/i.test(`${entry.title} ${entry.category}`)
              : /\bannual\b/i.test(`${entry.title} ${entry.category}`)),
    );
    await page.goto(`/${topic.id}/`);
    const collection = page.getByRole("region", {
      name: `${topic.title} collection`,
    });
    if (!entries.length)
      await expect(
        collection.getByRole("heading", { name: topic.emptyTitle }),
      ).toBeVisible();
    else
      await expect(
        collection.locator(
          topic.id === "testimonials" ? ".story-card" : ".document-card",
        ),
      ).toHaveCount(entries.length);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const topic of resourcePages) expect(sitemap).toContain(`/${topic.id}/`);
});

test("resource collections retain source documents and published testimonial story links", async ({
  page,
}) => {
  const entries = [
    {
      id: "annual",
      kind: "report",
      title: "Annual report 2025",
      category: "Annual",
      data: { url: "https://example.org/annual.pdf", fileType: "PDF" },
    },
    {
      id: "certificate",
      kind: "document",
      title: "Published certificate",
      category: "Certificate",
      source: "https://example.org/certificate.pdf",
      data: {},
    },
    {
      id: "registration",
      kind: "document",
      title: "Registration record",
      category: "Registration",
      data: { url: "https://example.org/registration.pdf" },
    },
    {
      id: "testimonial",
      kind: "post",
      title: "A published experience",
      slug: "published-experience",
      summary: "A supplied account",
      image: "/images/community.jpg",
      category: "Testimonials",
      data: {},
    },
    {
      id: "unrelated",
      kind: "post",
      title: "Unrelated news",
      category: "News",
      data: {},
    },
  ];
  const bundle = await build({
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
    import React from "react";
    import { createRoot } from "react-dom/client";
    import { SiteProvider } from "./components/site/context";
    import { Resources } from "./components/site/pages";
    const root = createRoot(document.getElementById("test-root"));
    window.showResource = (topic) => root.render(<SiteProvider data={{ organization: {}, content: ${JSON.stringify(entries)}, paymentsEnabled: false, emailEnabled: false }}><Resources key={topic} page={topic} /></SiteProvider>);
    window.showResource("annual-report");`,
    },
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  await page.route("**/__resource-test/", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<html><body><div id="test-root"></div></body></html>',
    }),
  );
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ json: { user: null } }),
  );
  await page.goto("/__resource-test/");
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  for (const [topic, href] of [
    ["annual-report", "https://example.org/annual.pdf"],
    ["certificates", "https://example.org/certificate.pdf"],
    ["license", "https://example.org/registration.pdf"],
  ]) {
    await page.evaluate((topic) => (window as any).showResource(topic), topic);
    await expect(page.locator(".document-card")).toHaveCount(1);
    await expect(page.locator(".document-card")).toHaveAttribute("href", href);
    await expect(page.locator(".document-card")).toHaveAttribute(
      "target",
      "_blank",
    );
  }
  await page.evaluate(() => (window as any).showResource("testimonials"));
  await expect(page.locator(".story-card")).toHaveCount(1);
  await expect(page.locator(".story-card h3 a")).toHaveText(
    "A published experience",
  );
  await expect(page.locator(".story-card h3 a")).toHaveAttribute(
    "href",
    "/blog/published-experience/",
  );
});
