import { expect, test } from "@playwright/test";
import { governancePages } from "../../lib/governance-pages";

for (const width of [1440, 390, 768, 320]) {
  test(`governance pages show distinct posters and topic content at ${width}px`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    const images = new Set<string>();
    for (const topic of governancePages) {
      expect((await page.goto(topic.href))?.status(), topic.href).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(topic.headline);
      await expect(page).toHaveTitle(new RegExp(topic.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
      const poster = page.locator(".governance-poster > img");
      await expect.poll(() => poster.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
      images.add((await poster.getAttribute("src"))!);
      expect((await poster.boundingBox())!.width).toBeGreaterThanOrEqual(width - 1);
      const navigation = page.getByRole("navigation", { name: "Explore governance" });
      await expect(navigation.getByRole("link")).toHaveCount(6);
      await expect(navigation.getByRole("link", { name: topic.title, exact: true })).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".governance-topic-intro")).toContainText(topic.introduction.text);
      await expect(page.locator(".governance-topic-intro article")).toHaveCount(3);
      await expect(page.locator(".governance-topic-resources a")).toHaveCount(3);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), topic.href).toBe(true);
      if ([1440, 390].includes(width)) await page.screenshot({ path: `/private/tmp/wbf-governance-${topic.id}-${width}.png` });
    }
    expect(images.size).toBe(6);
    expect(errors).toEqual([]);
  });
}

test("Governance menu and overview cards open dedicated pages", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/governance/");
    if (width === 390) await page.getByRole("button", { name: "Open menu", exact: true }).click();
    await page.getByRole("button", { name: "Governance submenu", exact: true }).click();
    const menu = page.locator(".masthead-mega");
    for (const topic of governancePages) {
      await expect(menu.getByRole("link", { name: topic.title, exact: true })).toHaveAttribute("href", topic.href);
      expect(topic.href).not.toContain("#");
    }
    await menu.getByRole("link", { name: "Board Governance", exact: true }).click();
    await expect(page).toHaveURL(/\/board-governance\/?$/);
    await page.getByRole("navigation", { name: "Explore governance" }).getByRole("link", { name: "Financial Governance", exact: true }).click();
    await expect(page).toHaveURL(/\/financial-governance\/?$/);
    await page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", { name: "Governance", exact: true }).click();
    await expect(page).toHaveURL(/\/governance\/?$/);
    await page.getByRole("link", { name: "Explore Programme Monitoring & Impact", exact: true }).click();
    await expect(page).toHaveURL(/\/programme-monitoring-impact\/?$/);
  }
});

test("governance resources and sitemap include valid destinations", async ({ request }) => {
  const destinations = new Set(governancePages.flatMap(topic => topic.resources.map(resource => resource.href)));
  for (const href of destinations) expect((await request.get(href)).status(), href).toBe(200);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const topic of governancePages) expect(sitemap).toContain(topic.href);
});
