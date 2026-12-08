import { expect, test } from "@playwright/test";

test("homepage reel carousel selects stories and opens the selected Instagram player", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  const section = page.locator(".stories-motion");
  await section.scrollIntoViewIfNeeded();
  await expect(section.getByRole("heading", { name: "Stories in motion.", exact: true })).toBeVisible();
  await expect(section.locator("iframe")).toHaveCount(0);
  await expect(section.locator(".stories-reel")).toHaveCount(3);
  for (const image of await section.locator(".stories-reel img").all()) {
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  }
  await section.getByRole("button", { name: "Next story", exact: true }).click();
  await expect(section.locator(".stories-status")).toContainText("2 / 53");
  await section.getByRole("button", { name: "Previous story", exact: true }).click();
  const play = section.getByRole("button", { name: "Play Entrepreneurship development", exact: true });
  await play.focus();
  await page.keyboard.press("ArrowRight");
  await expect(section.locator(".stories-status")).toContainText("2 / 53");
  await section.getByRole("combobox", { name: "Choose a reel" }).selectOption("2");
  await expect(section.locator(".stories-status")).toContainText("3 / 53");
  await page.screenshot({ path: "/private/tmp/wbf-stories-desktop.png" });
  await section.getByRole("button", { name: "Play Every weave tells a story", exact: true }).click();
  const player = section.locator(".stories-player");
  await expect(player).toBeVisible();
  await expect(player.locator("iframe")).toHaveAttribute("src", "https://www.instagram.com/reel/DbvlO4XSBPS/embed/");
  await expect(player.getByRole("link", { name: "Watch on Instagram" })).toHaveAttribute("href", "https://www.instagram.com/reel/DbvlO4XSBPS/");
  expect(await page.evaluate(() => document.body.style.overflow)).toBe("hidden");
  await page.keyboard.press("Escape");
  await expect(player).not.toBeVisible();
  await expect(player.locator("iframe")).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe("hidden");
  await expect(section.getByRole("button", { name: "Play Every weave tells a story", exact: true })).toBeFocused();
  await section.getByRole("combobox", { name: "Choose a reel" }).selectOption("52");
  await expect(section.locator(".stories-status")).toContainText("53 / 53");
  await expect(section.locator(".stories-reel")).toHaveCount(3);
  await section.getByRole("button", { name: "Play Bag of Bliss", exact: true }).click();
  await expect(player.locator("iframe")).toHaveAttribute("src", "https://www.instagram.com/reel/BkAj5pwDX0c/embed/");
  await page.keyboard.press("Escape");
  await section.getByRole("button", { name: "Next story", exact: true }).click();
  await expect(section.locator(".stories-status")).toContainText("1 / 53");
  await section.getByRole("button", { name: "Previous story", exact: true }).click();
  await expect(section.locator(".stories-status")).toContainText("53 / 53");
});

test("reel deck fits small screens, supports swipes and respects reduced motion", async ({ page }) => {
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
    const section = page.locator(".stories-motion");
    await section.scrollIntoViewIfNeeded();
    const card = section.locator('.stories-reel[data-active="true"]');
    await card.dispatchEvent("pointerdown", { pointerType: "touch", clientX: 240, clientY: 300 });
    await card.dispatchEvent("pointerup", { pointerType: "touch", clientX: 120, clientY: 300 });
    await expect(section.locator(".stories-status")).toContainText("2 / 53");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    if (width === 390) await page.screenshot({ path: "/private/tmp/wbf-stories-mobile.png" });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await page.locator(".stories-reel").first().evaluate(el => getComputedStyle(el).transitionDuration)).toBe("0s");
});
