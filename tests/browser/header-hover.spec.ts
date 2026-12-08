import { expect, test } from "@playwright/test";

test("desktop menus open on hover and stay reachable across the full-width panel", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  const nav = page.getByRole("navigation", { name: "Main navigation", exact: true });
  for (const label of ["Foundation", "Governance", "Thematic Area", "Impact", "Initiatives", "Events", "Media", "Resources", "Get Involved"]) {
    await nav.getByRole("link", { name: label, exact: true }).hover();
    const panel = page.locator(".masthead-mega");
    await expect(panel).toHaveAttribute("aria-label", `${label} links`);
    await expect(nav.getByRole("button", { name: `${label} submenu`, exact: true })).toHaveAttribute("aria-expanded", "true");
    const box = (await panel.boundingBox())!;
    expect(box.x).toBeCloseTo(0, 0);
    expect(box.width).toBeCloseTo(1440, 0);
    await panel.locator("a").last().hover();
    await page.waitForTimeout(300);
    await expect(panel).toBeVisible();
  }
  await page.screenshot({ path: "/private/tmp/wbf-header-hover.png" });
  await page.mouse.move(700, 900);
  await expect(page.locator(".masthead-mega")).toHaveCount(0);
  await page.getByRole("button", { name: "Partner", exact: true }).hover();
  const partnerMenu = page.getByRole("navigation", { name: "Partner options" });
  await expect(partnerMenu).toBeVisible();
  await partnerMenu.getByRole("link", { name: "Partner Login" }).hover();
  await page.waitForTimeout(300);
  await expect(partnerMenu).toBeVisible();
  await page.mouse.move(700, 900);
  await expect(partnerMenu).toHaveCount(0);

  const trigger = nav.getByRole("button", { name: "Foundation submenu", exact: true });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".masthead-mega")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: "Close navigation dropdown" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.locator(".masthead-mega")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("touch menus still open with a tap", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:5173/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  await page.getByRole("button", { name: "Open menu", exact: true }).tap();
  const trigger = page.getByRole("button", { name: "Foundation submenu", exact: true });
  await trigger.tap();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator(".masthead-mega")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Close navigation dropdown" }).tap();
  await expect(page.locator(".masthead-mega")).toHaveCount(0);
  await context.close();
});
