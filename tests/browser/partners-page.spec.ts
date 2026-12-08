import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
const logos = JSON.parse(readFileSync(new URL("../../lib/partner-logos.json", import.meta.url), "utf8"));

test("partners page holds all static logos, partnership sections and the embedded form", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/csr-government-partners/");
  await expect(page).toHaveURL(/\/partners\/?#partner-logos$/);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator(".partner-directory-grid li")).toHaveCount(logos.length);
  await expect(page.locator(".portal-partner-track")).toHaveCount(0);
  for (const heading of ["Our CSR & Government Partners", "Why Partner With WBF NGO?", "How It Works", "Start a CSR Partnership"]) {
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
  }
  for (const image of await page.locator(".partner-directory-grid img").all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(() => document.fonts.ready);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${width}px`).toBe(true);
    await page.locator(".pa-embedded").scrollIntoViewIfNeeded();
    await page.screenshot({ path: `/private/tmp/wbf-partners-form-${width}.png` });
  }
  for (const route of ["/", "/about/"]) {
    await page.goto(route);
    await expect(page.locator(".portal-partner-track, .partner-directory-grid")).toHaveCount(0);
  }
});
