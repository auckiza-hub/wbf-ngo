import { expect, test } from "@playwright/test";
import { profileTeam } from "../../lib/profile-2025";

test("core team cards fit desktop and mobile without social links or leaf artwork", async ({
  page,
}) => {
  test.setTimeout(90000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const width of [1555, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1100 });
    await page.goto("/our-team/");
    await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
    await expect(page.locator("h1")).toHaveText("Built on Teamwork");
    await expect(page.locator(".core-team-hero-photo")).toHaveAttribute(
      "src",
      "/images/profile-2025/foundation-history.webp",
    );
    await page
      .getByRole("button", { name: "All members", exact: true })
      .click();
    const cards = page.locator(".core-team-card");
    expect(await cards.count()).toBeGreaterThanOrEqual(24);
    for (const name of profileTeam)
      await expect(
        cards.getByRole("heading", { name, exact: true }),
      ).toHaveCount(1);
    await expect(cards.locator("a, button")).toHaveCount(0);
    await expect(
      page.locator(
        '.core-team-page .lucide-leaf, .core-team-page .lucide-sprout, .core-team-page a[href*="linkedin"]',
      ),
    ).toHaveCount(0);
    const first = cards.first().locator("img");
    await first.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        first.evaluate(
          (image: HTMLImageElement) => image.complete && image.naturalWidth > 0,
        ),
      )
      .toBe(true);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: `/private/tmp/wbf-core-team-${width}.png` });
    await page
      .locator(".core-team-directory")
      .screenshot({
        path: `/private/tmp/wbf-core-team-directory-${width}.png`,
      });
  }
  expect(errors).toEqual([]);
});

test("team search, current/all filters and join link work", async ({
  page,
  request,
}) => {
  const { content } = await (await request.get("/api/public")).json();
  const current = content.filter(
    (item: { kind: string }) => item.kind === "team",
  );
  await page.goto("/our-team/");
  const cards = page.locator(".core-team-card");
  const search = page.getByRole("searchbox", { name: "Search team members" });
  await expect(page.getByRole("button", { name: "2025 profile", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "All members", exact: true }).click();
  await search.fill("  fAiSaL  ");
  await expect(cards).toHaveCount(1);
  await expect(cards).toContainText("Faisal Parvez");
  await search.fill("no-such-member-791");
  await expect(
    page.getByRole("heading", { name: "No matching members" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(search).toHaveValue("");
  await page.getByRole("button", { name: "Current team", exact: true }).click();
  await expect(cards).toHaveCount(current.length);
  for (const person of current)
    await expect(
      cards.filter({
        has: page.getByRole("heading", { name: person.title, exact: true }),
      }),
    ).toContainText(person.summary);
  await expect(page.locator(".core-team-page .profile-inline-page")).toHaveCount(0);
  await page.getByRole("link", { name: "Join our team", exact: true }).click();
  await expect(page).toHaveURL(/\/get-involved\/?$/);
});

test("portrait carousel supports arrows, dots, keyboard, dragging and filtered results", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/our-team/");
  const carousel = page.getByRole("region", { name: "Team portraits" });
  const active = page.locator('.core-team-card[data-active="true"]');
  const cards = page.locator(".core-team-card");
  const names = await cards.locator("h3").allTextContents();
  expect(names.length).toBeGreaterThan(2);
  await carousel.scrollIntoViewIfNeeded();
  await expect(active).toContainText(names[1]);
  await page
    .getByRole("button", { name: "Next team member", exact: true })
    .click();
  await expect(active).toContainText(names[2]);
  await page
    .getByRole("button", { name: "Previous team member", exact: true })
    .click();
  await expect(active).toContainText(names[1]);
  await page
    .getByRole("button", { name: `Show ${names[0]}`, exact: true })
    .click();
  await expect(active).toContainText(names[0]);
  await expect(
    page.getByRole("button", { name: "Previous team member", exact: true }),
  ).toBeDisabled();
  const track = page.locator(".core-team-cards");
  await track.focus();
  await page.keyboard.press("End");
  await expect(active).toContainText(names.at(-1)!);
  await expect(
    page.getByRole("button", { name: "Next team member", exact: true }),
  ).toBeDisabled();
  await page.keyboard.press("Home");
  await expect(active).toContainText(names[0]);
  const box = await active.boundingBox();
  await page.mouse.move(box!.x + box!.width * 0.8, box!.y + 150);
  await page.mouse.down();
  await page.mouse.move(box!.x - 100, box!.y + 150, { steps: 15 });
  await page.mouse.up();
  await expect(active).toContainText(names[1]);
  for (const width of [1440, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await expect
      .poll(() =>
        active.evaluate((e) => {
          const track = e.parentElement!.getBoundingClientRect();
          const box = e.getBoundingClientRect();
          return Math.abs(
            (box.left + box.right) / 2 - (track.left + track.right) / 2,
          );
        }),
      )
      .toBeLessThan(3);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    await page
      .locator(".core-team-directory")
      .screenshot({ path: `/private/tmp/wbf-team-carousel-${width}.png` });
  }
  await page
    .getByRole("searchbox", { name: "Search team members" })
    .fill(names[0]);
  await expect(cards).toHaveCount(1);
  await expect(active).toContainText(names[0]);
  await expect(
    page.getByRole("button", { name: "Next team member", exact: true }),
  ).toBeDisabled();
});
