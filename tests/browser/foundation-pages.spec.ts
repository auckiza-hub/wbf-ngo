import { expect, test } from "@playwright/test";
import { foundationPages } from "../../lib/foundation-pages";
import { foundationMission, foundationVision } from "../../lib/about-content";

for (const width of [1440, 390, 768, 320]) {
  test(`foundation topics have separate pages, posters and readable content at ${width}px`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    const images = new Set<string>();
    for (const [key, topic] of Object.entries(foundationPages)) {
      const response = await page.goto(topic.href);
      expect(response?.status(), topic.href).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(topic.title);
      if (key === "people") {
        await expect(page.locator(".core-team-hero")).toBeVisible();
        await expect(page.locator(".core-team-hero-photo")).toHaveAttribute("src", "/images/profile-2025/foundation-history.webp");
      } else {
        const poster = page.locator(".foundation-poster > img");
        await expect.poll(() => poster.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0)).toBe(true);
        images.add((await poster.getAttribute("src"))!);
        expect((await poster.boundingBox())!.width).toBeGreaterThanOrEqual(width - 1);
      }
      const navigation = page.locator('.foundation-topic-nav[aria-label="Explore the foundation"]');
      await expect(navigation.getByRole("link")).toHaveCount(6);
      await expect(navigation.getByRole("link", { name: topic.label, exact: true })).toHaveAttribute("aria-current", "page");
      expect(await page.locator("#main-content").innerText()).toContain(topic.description);
      expect(await page.locator("#main-content h2").count()).toBeGreaterThan(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), topic.href).toBe(true);
      if (width === 1440 || width === 390) await page.screenshot({ path: `/private/tmp/wbf-foundation-${key}-${width}.png` });
    }
    expect(images.size).toBe(5);
    expect(errors).toEqual([]);
  });
}

test("Foundation menu links to distinct topics and preserves application and document paths", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/about/");
  await page.getByRole("button", { name: "Foundation submenu", exact: true }).click();
  const menu = page.locator(".masthead-mega");
  for (const topic of Object.values(foundationPages)) {
    await expect(menu.getByRole("link", { name: topic.label, exact: true })).toHaveAttribute("href", topic.href);
    expect(topic.href).not.toContain("#");
  }
  await menu.getByRole("link", { name: "Mission | Vision", exact: true }).click();
  await expect(page).toHaveURL(/\/mission-vision\/?$/);
  await expect(page.locator(".foundation-purpose-grid")).toContainText(foundationMission);
  await expect(page.locator(".foundation-purpose-grid")).toContainText(foundationVision);
  await page.locator(".foundation-topic-nav").getByRole("link", { name: "Partner", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Our CSR & Government Partners" })).toBeVisible();
  await expect(page.getByText("PARTNERSHIP WITH PURPOSE", { exact: true })).toHaveCount(0);
  await page.goto("/csr-partnerships/");
  await expect(page).toHaveURL(/\/csr-partnerships\/?$/);
  await expect(page.locator('input[name="organization"]')).toBeVisible();
  await page.goto("/credentials/");
  await expect(page.locator(".about-registration-grid")).toContainText("CSR00016503");
  for (const href of ["/license/", "/certificates/", "/downloads/"]) expect((await page.request.get(href)).status()).toBe(200);
  await page.goto("/policies/");
  for (const link of await page.locator(".foundation-policy-grid a").all()) expect((await page.request.get((await link.getAttribute("href"))!)).status()).toBe(200);
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  for (const href of ["/mission-vision/", "/partners/", "/credentials/"]) expect(sitemap).toContain(href);
});
