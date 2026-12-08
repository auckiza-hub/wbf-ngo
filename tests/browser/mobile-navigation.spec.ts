import { expect, test } from "@playwright/test";

test("mobile menu stays inside the screen and every submenu opens and closes", async ({ page }) => {
  test.setTimeout(90000);
  for (const width of [320, 390, 768, 1024]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/partners/");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
    const header = page.locator(".wbf-masthead");
    expect((await header.boundingBox())!.height).toBeLessThan(140);
    await expect(page.locator(".masthead-panel")).toBeHidden();
    await page.getByRole("button", { name: "Open menu", exact: true }).click();
    await expect(page.locator("#main-content")).toHaveAttribute("inert", "");
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    const panel = page.locator(".masthead-panel");
    const box = (await panel.boundingBox())!;
    expect(box.y + box.height).toBeLessThanOrEqual(741);
    for (const button of await panel.getByRole("button", { name: / submenu$/ }).all()) {
      await button.click();
      await expect(button).toHaveAttribute("aria-expanded", "true");
      await expect(panel.locator(".masthead-mega")).toHaveCount(1);
      const last = panel.locator(".masthead-mega-links a").last();
      await last.scrollIntoViewIfNeeded();
      const lastBox = (await last.boundingBox())!;
      expect(lastBox.y).toBeGreaterThanOrEqual(box.y - 1);
      expect(lastBox.y + lastBox.height).toBeLessThanOrEqual(741);
      await panel.getByRole("button", { name: "Close navigation dropdown" }).click();
      await expect(button).toBeFocused();
    }
    await panel.getByRole("button", { name: "Partner", exact: true }).click();
    await expect(panel.getByRole("navigation", { name: "Partner options" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel.getByRole("navigation", { name: "Partner options" })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(page.getByRole("button", { name: "Open menu", exact: true })).toBeFocused();
    await expect(page.locator("#main-content")).not.toHaveAttribute("inert", "");
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});

test("mobile location, search and account options remain usable with nested menus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.route("**/api/auth/me", r => r.fulfill({ json: { user: {
    id: "mobile-member", name: "A member with a particularly long display name", email: "member@example.test", roles: ["student"], permissions: [], account_type: "student",
  } } }));
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  await page.getByRole("button", { name: "A member with a particularly long display name", exact: true }).click();
  await expect(page.getByRole("navigation", { name: "My account" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  await page.getByRole("button", { name: "Choose location", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator(".masthead-panel")).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await page.getByRole("button", { name: "Close menu", exact: true }).click();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  const search = page.getByRole("search", { name: "Site search", exact: true });
  await search.getByRole("textbox").fill("education");
  await search.getByRole("button", { name: "Search website" }).click();
  await expect(page).toHaveURL(/\/search\/?\?q=education/);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  await expect(page.locator(".masthead-panel")).toBeHidden();
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
});

test("mobile menu focus and scrolling recover after screen rotation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu", exact: true }).click();
  await page.locator("#wbf-navigation a").last().focus();
  await page.keyboard.press("Tab");
  expect(await page.locator(".wbf-masthead").evaluate(el => el.contains(document.activeElement))).toBe(true);
  await page.getByRole("button", { name: "Choose location", exact: true }).click();
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await page.getByRole("button", { name: "Close location picker" }).click();
  await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
  await expect(page.locator("#main-content")).not.toHaveAttribute("inert", "");
  await expect(page.getByRole("button", { name: "Foundation submenu", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Foundation submenu", exact: true }).click();
  await expect(page.locator(".masthead-mega")).toBeVisible();
});

test("account and admin drawers support close, backdrop, Escape and keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 740 });
  await page.route("**/api/auth/me", r => r.fulfill({ json: { user: {
    id: "mobile-admin", name: "Mobile Admin", email: "admin@example.test", roles: ["admin"], permissions: ["content", "media"], account_type: "admin", verified: 1, active: 1,
  } } }));
  await page.route("**/api/profile", r => r.fulfill({ json: { applications: [], donations: [], orders: [], notifications: [], history: [] } }));
  await page.route("**/api/admin/content**", r => r.fulfill({ json: { items: [], total: 0, pages: 1 } }));
  for (const [route, trigger, close, backdrop, panel] of [
    ["/user/", "Open account menu", "Close account navigation", "Dismiss account menu", ".member-sidebar"],
    ["/admin/gallery/", "Toggle administration menu", "Close administration menu", "Dismiss administration menu", ".admin-sidebar"],
  ]) {
    await page.goto(route);
    await page.getByRole("button", { name: trigger, exact: true }).click();
    await expect(page.getByRole("button", { name: close, exact: true })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    expect(await page.locator(panel).evaluate(el => el.contains(document.activeElement))).toBe(true);
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: trigger, exact: true })).toBeFocused();
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    await page.getByRole("button", { name: trigger, exact: true }).click();
    await page.getByRole("button", { name: backdrop, exact: true }).click({ position: { x: 380, y: 200 } });
    await expect(page.getByRole("button", { name: close, exact: true })).toBeHidden();
    await page.getByRole("button", { name: trigger, exact: true }).click();
    await page.getByRole("button", { name: close, exact: true }).click();
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});

test("store navigation and shopping bag fit narrow phones and release page scrolling", async ({ page }) => {
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 740 });
    await page.goto("/store/");
    const bag = page.getByRole("button", { name: /^Shopping bag,/ });
    await bag.click();
    await expect(page.getByRole("dialog", { name: "Shopping bag" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).toBe("hidden");
    const close = page.getByRole("button", { name: "Close shopping bag" });
    const box = (await close.boundingBox())!;
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.y + box.height).toBeLessThan(740);
    await close.click();
    await expect(bag).toBeFocused();
    await expect.poll(() => page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
  }
});
