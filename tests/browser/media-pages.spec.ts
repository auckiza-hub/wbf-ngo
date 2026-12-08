import { expect, test } from "@playwright/test";
import { mediaPages } from "../../lib/media-pages";
import type { Entry } from "../../lib/content";
import { build } from "esbuild";

for (const width of [1440, 390, 768, 320]) {
  test(`media pages show distinct banners and content at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const topic of mediaPages) {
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
      const poster = page.locator(".media-poster > img");
      await expect(poster).toHaveAttribute(
        "src",
        `/images/media/${topic.id}.webp`,
      );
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
      const nav = page.getByRole("navigation", { name: "Explore media" });
      await expect(nav.getByRole("link")).toHaveCount(5);
      await expect(
        nav.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".media-topic-guide article")).toHaveCount(3);
      await expect(
        page.getByRole("region", {
          name: `${topic.title} ${["news", "blog"].includes(topic.id) ? "listings" : "collection"}`,
        }),
      ).toContainText(topic.introduction);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);
      if ([1440, 390].includes(width))
        await page.screenshot({
          path: `/private/tmp/wbf-media-${topic.id}-${width}.png`,
        });
    }
    expect(errors).toEqual([]);
  });
}

test("media menu, article search, categories and detail links work", async ({
  page,
  request,
}) => {
  const { content } = await (await request.get("/api/public")).json();
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/news/");
    if (width === 390)
      await page
        .getByRole("button", { name: "Open menu", exact: true })
        .click();
    await page
      .getByRole("button", { name: "Media submenu", exact: true })
      .click();
    const menu = page.locator(".masthead-mega");
    for (const topic of mediaPages)
      await expect(
        menu.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("href", `/${topic.id}/`);
    await menu.getByRole("link", { name: "Blogs", exact: true }).click();
    await expect(page).toHaveURL(/\/blog\/?$/);
  }
  for (const id of ["news", "blog"]) {
    const expected: Entry[] = content.filter(
      (entry: Entry) =>
        entry.kind === "post" &&
        !/\b(rfps?|announcements?)\b/i.test(entry.category) &&
        (id === "news"
          ? /^news$/i.test(entry.category.trim())
          : !/^news$|^testimonials?$/i.test(entry.category.trim())),
    );
    await page.goto(`/${id}/`);
    const cards = page.locator(".story-card h3 a");
    await expect(cards).toHaveCount(Math.min(6, expected.length));
    await expect(cards).toHaveText(
      expected.slice(0, 6).map((entry) => entry.title),
    );
    const search = page.getByRole("textbox", { name: "Search listings" });
    await search.fill("no-media-result-82fe");
    await expect(cards).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "No matches yet" }),
    ).toBeVisible();
    await search.fill("");
    if (expected.length) {
      const category = expected.find((entry) => entry.category)?.category;
      if (category) {
        await page
          .locator(".filter-tabs")
          .getByRole("button", { name: category, exact: true })
          .click();
        await expect(cards).toHaveCount(
          Math.min(
            6,
            expected.filter((entry) => entry.category === category).length,
          ),
        );
        await page
          .locator(".filter-tabs")
          .getByRole("button", { name: "All", exact: true })
          .click();
      }
      await cards.first().click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        expected[0].title,
      );
    }
  }
  await page.goto("/photos/");
  const images = page.locator(".gallery-grid > button");
  if (await images.count()) {
    await images.first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Close image" }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const topic of mediaPages) expect(sitemap).toContain(`/${topic.id}/`);
});

test("gallery previews keep films separate and retain video source links", async ({
  page,
}) => {
  const entries = [
    {
      id: "photo",
      kind: "gallery",
      title: "Community photograph",
      summary: "Photograph caption",
      category: "Community",
      image: "/images/community.jpg",
      data: {},
    },
    {
      id: "video",
      kind: "video",
      title: "Skills video",
      summary: "Video description",
      category: "Learning",
      image: "/images/community.jpg",
      data: { url: "https://example.org/watch/video" },
    },
    {
      id: "film",
      kind: "video",
      title: "Community film",
      summary: "Film description",
      category: "Films",
      image: "/images/community.jpg",
      data: { url: "https://example.org/watch/film" },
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
      import { Gallery } from "./components/site/pages";
      const root = createRoot(document.getElementById("test-root"));
      window.showCollection = (topic) => root.render(<SiteProvider data={{ organization: {}, content: ${JSON.stringify(entries)}, paymentsEnabled: false, emailEnabled: false }}><Gallery key={topic} video={topic !== "photos"} films={topic === "films"} /></SiteProvider>);
      window.showCollection("photos");`,
    },
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  await page.route("**/__media-test/", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<html><body><div id="test-root"></div></body></html>',
    }),
  );
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ json: { user: null } }),
  );
  await page.goto("/__media-test/");
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  for (const [topic, title, source] of [
    ["photos", "Community photograph", ""],
    ["videos", "Skills video", "https://example.org/watch/video"],
    ["films", "Community film", "https://example.org/watch/film"],
  ]) {
    await page.evaluate(
      (topic) => (window as any).showCollection(topic),
      topic,
    );
    await expect(page.locator(".gallery-grid > button")).toHaveCount(1);
    await page
      .locator(".gallery-grid")
      .getByRole("button", { name: title })
      .click();
    const dialog = page.getByRole("dialog", { name: title });
    await expect(dialog).toBeVisible();
    if (source) {
      await expect(
        dialog.getByRole("link", { name: "Watch at source" }),
      ).toHaveAttribute("href", source);
      await expect(
        dialog.getByRole("link", { name: "Watch at source" }),
      ).toHaveAttribute("target", "_blank");
    } else await expect(dialog.getByRole("link")).toHaveCount(0);
    await dialog.getByRole("button", { name: "Close image" }).click();
    await expect(dialog).toHaveCount(0);
  }
});
