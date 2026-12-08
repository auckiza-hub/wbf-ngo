import { expect, test } from "@playwright/test";
import { eventPages, eventMatchesView } from "../../lib/event-pages";
import type { Entry } from "../../lib/content";

for (const width of [1440, 390, 768, 320]) {
  test(`event pages show distinct banners and content at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const topic of eventPages) {
      expect((await page.goto(`/${topic.id}/`))?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute(
        "data-hydrated",
        "true",
      );
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        topic.headline,
      );
      await expect(page).toHaveTitle(new RegExp(topic.title));
      const poster = page.locator(".event-poster > img");
      await expect(poster).toHaveAttribute(
        "src",
        `/images/events/${topic.id}.webp`,
      );
      await expect
        .poll(() =>
          poster.evaluate(
            (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
          ),
        )
        .toBe(true);
      expect((await poster.boundingBox())!.width).toBeGreaterThanOrEqual(
        width - 1,
      );
      const nav = page.getByRole("navigation", { name: "Explore events" });
      await expect(nav.getByRole("link")).toHaveCount(3);
      await expect(
        nav.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".event-topic-guide article")).toHaveCount(3);
      await expect(
        page.getByRole("region", { name: `${topic.title} listings` }),
      ).toContainText(topic.introduction);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);
      if ([1440, 390].includes(width))
        await page.screenshot({
          path: `/private/tmp/wbf-event-${topic.id}-${width}.png`,
        });
    }
    expect(errors).toEqual([]);
  });
}

test("dedicated event pages filter published records, search and paginate without changing category", async ({
  page,
  request,
}) => {
  const { content } = await (await request.get("/api/public")).json();
  const now = Date.now();
  await page.clock.install({ time: now });
  for (const topic of eventPages) {
    const expected: Entry[] = content
      .filter((entry: Entry) => {
        if (entry.kind !== "event") return false;
        if (topic.view === "workshops")
          return /\bworkshops?\b/i.test(`${entry.title} ${entry.category}`);
        const end = Date.parse(entry.data.end || entry.data.start);
        return topic.view === "past" ? end < now : end >= now;
      })
      .sort(
        (a: Entry, b: Entry) =>
          (topic.view === "past" ? -1 : 1) *
          (Date.parse(a.data.start) - Date.parse(b.data.start)),
      );
    await page.goto(`/${topic.id}/`);
    const cards = page.locator(".event-card h3 a");
    await expect(cards).toHaveCount(Math.min(6, expected.length));
    if (!expected.length)
      await expect(
        page.getByRole("heading", { name: topic.emptyTitle }),
      ).toBeVisible();
    for (let start = 0; start < expected.length; start += 6) {
      const batch = expected.slice(start, start + 6);
      await expect(cards).toHaveText(batch.map((entry) => entry.title));
      for (let i = 0; i < batch.length; i++)
        await expect(cards.nth(i)).toHaveAttribute(
          "href",
          `/events/${batch[i].slug}/`,
        );
      if (start + 6 < expected.length)
        await page.getByRole("button", { name: "Next", exact: true }).click();
    }
    const search = page.getByRole("textbox", { name: "Search listings" });
    await search.fill("no-matching-event-9f32");
    await expect(cards).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "No matches yet" }),
    ).toBeVisible();
    await search.fill("");
    await expect(cards).toHaveCount(Math.min(6, expected.length));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      topic.headline,
    );
    if (expected.length) {
      await cards.first().click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        expected[0].title,
      );
    }
  }
});

test("events menu and legacy routes stay connected", async ({
  page,
  request,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/events/");
    if (width === 390)
      await page
        .getByRole("button", { name: "Open menu", exact: true })
        .click();
    await page
      .getByRole("button", { name: "Events submenu", exact: true })
      .click();
    const menu = page.locator(".masthead-mega");
    for (const topic of eventPages)
      await expect(
        menu.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("href", `/${topic.id}/`);
    await menu.getByRole("link", { name: "Workshops", exact: true }).click();
    await expect(page).toHaveURL(/\/workshops\/?$/);
    await page
      .getByRole("navigation", { name: "Explore events" })
      .getByRole("link", { name: "Past Events" })
      .click();
    await expect(page).toHaveURL(/\/past-events\/?$/);
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const topic of eventPages) {
    expect(sitemap).toContain(`/${topic.id}/`);
    expect((await request.get(`/events/?view=${topic.view}`)).status()).toBe(
      200,
    );
  }
});

test("event date boundaries include ongoing events and handle missing end dates", () => {
  const now = Date.parse("2026-10-30T12:00:00Z");
  const entry = (start: string, end?: string): Entry =>
    ({
      id: "date-fixture", slug: "date-fixture", summary: "", body: "", image: "",
      status: "published", sort: 0, source: "",
      kind: "event",
      title: "Community workshop",
      category: "Learning",
      data: { start, end },
    });
  const ongoing = entry("2026-10-30T10:00:00Z", "2026-10-30T13:00:00Z");
  expect(eventMatchesView(ongoing, "Upcoming Events", now)).toBe(true);
  expect(eventMatchesView(ongoing, "Past Events", now)).toBe(false);
  expect(
    eventMatchesView(entry("2026-10-30T12:00:00Z"), "Upcoming Events", now),
  ).toBe(true);
  expect(
    eventMatchesView(entry("2026-10-29T12:00:00Z"), "Past Events", now),
  ).toBe(true);
  expect(eventMatchesView(entry("invalid"), "Upcoming Events", now)).toBe(
    false,
  );
  expect(eventMatchesView(entry("invalid"), "Past Events", now)).toBe(false);
  expect(eventMatchesView(ongoing, "Workshops", now)).toBe(true);
});
