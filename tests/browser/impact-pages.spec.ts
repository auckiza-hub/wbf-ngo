import { expect, test } from "@playwright/test";
import { impactPages } from "../../lib/impact-pages";

for (const width of [1440, 390, 768, 320]) {
  test(`impact pages preserve readable full-width posters at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const topic of impactPages) {
      expect((await page.goto(topic.href))?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute(
        "data-hydrated",
        "true",
      );
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        topic.headline,
      );
      await expect(page).toHaveTitle(new RegExp(topic.title));
      const poster = page.locator(".impact-poster > img");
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
      const nav = page.getByRole("navigation", { name: "Explore impact" });
      await expect(nav.getByRole("link")).toHaveCount(2);
      await expect(
        nav.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".impact-topic-context article")).toHaveCount(
        3,
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);
      if ([1440, 390].includes(width))
        await page.screenshot({
          path: `/private/tmp/wbf-impact-${topic.id}-${width}.png`,
        });
    }
    expect(errors).toEqual([]);
  });
}

test("impact menu, report collection, metrics and resource links remain connected", async ({
  page,
  request,
}) => {
  const data = await (await request.get("/api/public")).json();
  const reports = data.content.filter((entry: any) => entry.kind === "report");
  const metrics = data.content.filter((entry: any) => entry.kind === "metric");
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/our-impact/");
    if (metrics.length)
      await expect(page.locator(".metric-grid > div")).toHaveCount(
        metrics.length,
      );
    else
      await expect(
        page.getByText("Impact measures will appear here", { exact: false }),
      ).toBeVisible();
    if (width === 390)
      await page
        .getByRole("button", { name: "Open menu", exact: true })
        .click();
    await page
      .getByRole("button", { name: "Impact submenu", exact: true })
      .click();
    const menu = page.locator(".masthead-mega");
    for (const topic of impactPages)
      await expect(
        menu.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("href", topic.href);
    await menu
      .getByRole("link", { name: "Impact Reports", exact: true })
      .click();
    await expect(page).toHaveURL(/\/impact-reports\/?$/);
    if (reports.length) {
      await expect(
        page.locator(".impact-publications .document-card"),
      ).toHaveCount(reports.length);
      for (const report of reports) {
        const card = page
          .locator(".impact-publications .document-card")
          .filter({
            has: page.getByRole("heading", { name: report.title, exact: true }),
          });
        await expect(card).toHaveAttribute(
          "href",
          report.data.url || report.source,
        );
        await expect(card).toHaveAttribute("target", "_blank");
      }
    } else
      await expect(
        page.getByRole("heading", { name: "No reports published yet" }),
      ).toBeVisible();
    for (const href of await page
      .locator(".impact-topic-resources a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")!)))
      expect((await request.get(href)).status()).toBe(200);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const topic of impactPages) expect(sitemap).toContain(topic.href);
  expect((await request.get("/reports/")).status()).toBe(200);
});
