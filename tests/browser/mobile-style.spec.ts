import { expect, test } from "@playwright/test";

test("floating mobile shortcuts navigate, indicate the active page and stay clear of menus and fields", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const dock = page.getByRole("navigation", { name: "Mobile shortcuts" });
  await expect(dock).toBeVisible();
  await expect(dock.getByRole("link")).toHaveCount(5);
  await expect(dock.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(dock.getByRole("link", { name: "Contribute", exact: true })).toHaveAttribute("href", "/donate/");
  await expect(dock.getByRole("link", { name: "Account", exact: true })).toHaveAttribute("href", "/login/");
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  await expect(dock).toBeHidden();
  await page.getByRole("button", { name: "Close menu", exact: true }).click();
  await expect(dock).toBeVisible();
  await page.getByRole("button", { name: "Choose location", exact: true }).click();
  await expect(dock).toBeHidden();
  await page.getByRole("button", { name: "Close location picker" }).click();
  await expect(dock).toBeVisible();
  await dock.getByRole("link", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/\/search\/?$/);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  const field = page.getByRole("textbox", { name: "Search all website content" });
  await field.focus();
  await expect(dock).toBeHidden();
  await field.evaluate((el: HTMLInputElement) => el.blur());
  await expect(dock).toBeVisible();
  await expect(dock.getByRole("link", { name: "Search", exact: true })).toHaveAttribute("aria-current", "page");
  await dock.getByRole("link", { name: "Events", exact: true }).click();
  await expect(page).toHaveURL(/\/upcoming-events\/?$/);
  await expect(dock.getByRole("link", { name: "Events", exact: true })).toHaveAttribute("aria-current", "page");
});

test("mobile cards and shortcuts fit small screens while the desktop layout stays separate", async ({ page }) => {
  for (const width of [320, 390, 430, 700]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const dock = page.locator(".mobile-dock");
    const box = (await dock.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(12);
    expect(box.x + box.width).toBeLessThanOrEqual(width - 11);
    expect(box.y + box.height).toBeLessThan(844);
    for (const link of await dock.locator("a").all()) {
      const target = (await link.boundingBox())!;
      expect(target.width).toBeGreaterThanOrEqual(44);
      expect(target.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.locator(".portal-hero-stage").evaluate(el => parseFloat(getComputedStyle(el).borderRadius))).toBeGreaterThanOrEqual(28);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    const footer = (await page.locator(".site-footer").boundingBox())!;
    expect(footer.y + footer.height).toBeLessThanOrEqual(box.y);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".mobile-dock")).toBeHidden();
  await expect(page.getByRole("button", { name: "Open menu", exact: true })).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
});
