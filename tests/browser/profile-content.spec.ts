import { expect, test } from "@playwright/test";
import { profileSections, profileSourcePages } from "../../lib/profile-2025";
import { profilePagePreview } from "../../lib/profile-page-preview";

test("profile material appears on its relevant routes with embedded source pages and honest context", async ({ page }) => {
  test.setTimeout(180000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const routes = [...new Set(profileSections.flatMap((section) => section.routes))];
  for (const route of routes) {
    expect((await page.goto(`/${route}/`))?.status(), route).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
    await expect(page.locator("h1")).toHaveCount(1);
    const expected = ["our-team", "partners"].includes(route) ? [] : profileSections.filter((section) => section.routes.includes(route));
    await expect(page.locator(".profile-story")).toHaveCount(expected.length);
    for (const section of expected) {
      const story = page.locator(`#profile-${section.id}`);
      await expect(story.getByRole("heading", { name: section.title, exact: true })).toBeVisible();
      const sourcePages = route === "our-team" ? [] : section.pages.filter((number) => ![2, 3, 4].includes(number));
      for (const number of sourcePages) {
        const preview = story.getByRole("link", { name: `Open profile page ${number} at full size`, exact: true });
        await expect(preview).toHaveAttribute("href", profilePagePreview(number).src);
        await expect(preview.locator("img")).toHaveAttribute("src", profilePagePreview(number).src);
      }
      await expect(story.locator(".profile-inline-page")).toHaveCount(sourcePages.length);
      if (section.note) await expect(story.locator(".profile-context-note")).toHaveText(section.note);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), route).toBe(true);
  }
  expect(errors).toEqual([]);
});

for (const width of [1440, 390, 320]) {
  test(`profile articles, people, directories and source reader fit ${width}px`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 1000 });
    for (const route of ["our-team", "partners", "our-impact", "community-programmes", "programmes", "photos", "profile/?sourcePage=18#profile-source"]) {
      await page.goto(`/${route}${route.includes("?") ? "" : "/"}`);
      await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), route).toBe(true);
      if (route === "our-team") {
        await expect(page.locator(".profile-content")).toHaveCount(0);
        await expect(page.locator(".core-team-directory")).toBeVisible();
      }
      if (route === "partners") await expect(page.locator(".profile-content")).toHaveCount(0);
      if (route === "our-impact") {
        await expect(page.locator("#profile-roadmap")).toContainText("target to reach 50,000");
        await expect(page.locator("#profile-reported-reach .profile-facts > div")).toHaveCount(8);
      }
      const screenshotTarget = route.startsWith("profile/") ? page.locator("#profile-source") : page.locator(".core-team-directory, .supplied-partners, .profile-content, .profile-programmes, .profile-photo-collection").first();
      await screenshotTarget.evaluate((element) => element.scrollIntoView({ block: "start" }));
      const firstPhoto = screenshotTarget.locator("img").first();
      if (await firstPhoto.count()) {
        await firstPhoto.scrollIntoViewIfNeeded();
        await expect.poll(() => firstPhoto.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
      }
      await page.screenshot({ path: `/private/tmp/wbf-profile-${route.split("/")[0]}-${width}.png` });
    }
  });
}

test("all twenty source pages can be previewed with accessible text and navigation", async ({ page, request }) => {
  test.setTimeout(90000);
  await page.goto("/profile/?sourcePage=7#profile-source");
  const select = page.getByLabel("Choose a page");
  await expect(select).toHaveValue("7");
  await expect(page.locator(".profile-readable-page")).toContainText("Open Pathshala");
  for (const source of profileSourcePages) {
    await select.selectOption(String(source.number));
    await expect(page.locator(".profile-preview-status")).toContainText(`Page ${source.number} of 20`);
    const image = page.locator(".profile-source-figure img");
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth === 2200)).toBe(true);
    const footerRemoved = (source.number >= 2 && source.number <= 16) || [18, 19].includes(source.number);
    expect(await image.evaluate((element: HTMLImageElement) => element.naturalHeight)).toBe(footerRemoved ? 1428 : 1556);
    await expect(page.locator(".profile-source-figure a")).toHaveAttribute("href", (await image.getAttribute("src"))!);
    await expect(page.locator(".profile-readable-page")).toContainText(`Page ${source.number}: readable content`);
    await expect(page.getByRole("link", { name: "Explore the related page", exact: true })).toHaveAttribute("href", `/${source.route}/`);
    expect((await request.get(`/${source.route}/`)).status()).toBe(200);
  }
  await expect(page.getByRole("button", { name: "Next page", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Previous page", exact: true }).click();
  await expect(select).toHaveValue("19");
  await select.selectOption("1");
  await expect(page.getByRole("button", { name: "Previous page", exact: true })).toBeDisabled();
  await page.goto("/profile/?sourcePage=999#profile-source");
  await expect(select).toHaveValue("1");
});

test("programme and photo links resolve to the documented activity and source assets", async ({ page, request }) => {
  for (const route of ["programmes", "photos"]) {
    await page.goto(`/${route}/`);
    const cards = page.locator(route === "programmes" ? ".profile-programmes .profile-programme-card" : ".profile-photo-collection .profile-programme-card");
    await expect(cards).toHaveCount(route === "programmes" ? 13 : 12);
    const href = await cards.first().getAttribute("href");
    await cards.first().click();
    const destination = new URL(href!, "http://127.0.0.1:5173");
    await expect(page).toHaveURL((url) => url.pathname.replace(/\/$/, "") === destination.pathname.replace(/\/$/, "") && url.hash === destination.hash);
    await expect(page.locator(href!.slice(href!.indexOf("#")))).toBeVisible();
  }
  for (const section of profileSections.filter((section) => section.image)) {
    const response = await request.get(`/images/profile-2025/${section.image}.webp`);
    expect(response.status(), section.image).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/webp");
  }
  for (const route of ["credentials", "legal-regulatory-compliance"]) {
    await page.goto(`/${route}/`);
    await expect(page.locator('.profile-inline-page img[src="/images/profile-2025/page-2.webp"]')).toHaveCount(0);
  }
  await page.goto("/become-a-volunteer/");
  await expect(page.getByRole("region", { name: "Volunteer application" }).getByRole("link", { name: "Sign in to apply" })).toBeVisible();
});
