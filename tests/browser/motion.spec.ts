import { expect, test } from "@playwright/test";

test("restored motion supports tilt, drag, keyboard navigation and card links", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".glass-site")).toHaveClass(/motion-enabled/);
  await expect(page.locator(".portal-hero-photo")).toBeVisible();
  await expect(page.locator(".ecosystem-story")).toHaveCount(0);
  const intro = page.locator(".portal-intro-card").first();
  await intro.evaluate((el) => window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 320, behavior: "instant" }));
  await expect(intro).toHaveAttribute("data-motion-reveal", "visible");
  await intro.evaluate(async (el) => { await Promise.all(el.getAnimations().map((animation) => animation.finished.catch(() => {}))); });
  await intro.hover({ position: { x: 65, y: 65 } });
  await expect(intro).toHaveAttribute("data-motion-active", "true");
  expect(await intro.evaluate((el) => el.style.getPropertyValue("--tilt-x"))).not.toBe("");
  await page.mouse.move(0, 0);
  await expect(intro).not.toHaveAttribute("data-motion-active", "true");
  const track = page.getByRole("region", { name: "Explore all focus areas" });
  await track.scrollIntoViewIfNeeded();
  const box = (await track.boundingBox())!;
  await page.mouse.move(box.x + 260, box.y + 90);
  await page.mouse.down();
  await page.mouse.move(box.x + 40, box.y + 90, { steps: 16 });
  await page.mouse.up();
  await expect(page).toHaveURL((url) => url.pathname === "/");
  await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
  await track.focus();
  const before = await track.evaluate((el) => el.scrollLeft);
  await page.keyboard.press("ArrowRight");
  await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(before + 100);
  const link = track.locator("[data-program-card]").nth(3);
  const href = await link.getAttribute("href");
  await link.click();
  await expect(page).toHaveURL((url) => url.pathname.replace(/\/$/, "") === href!.replace(/\/$/, ""));
  expect(errors).toEqual([]);
});

test("reduced motion and mobile preserve content and carousel controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  await expect(page.locator(".glass-site")).not.toHaveClass(/motion-enabled/);
  await expect(page.locator(".growth-sculpture")).toHaveCount(0);
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    const track = page.locator(".focus-carousel-track");
    await track.scrollIntoViewIfNeeded();
    await track.evaluate((el) => { el.scrollLeft = 0; });
    await page.getByRole("button", { name: "Next focus area" }).click();
    await expect.poll(() => track.evaluate((el) => el.scrollLeft)).toBeGreaterThan(100);
  }
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator(".glass-site")).toHaveClass(/motion-enabled/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("[data-motion-card]")).toHaveCount(0);
});
