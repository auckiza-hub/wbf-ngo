import { expect, test } from "@playwright/test";
import { thematicPages } from "../../lib/thematic-pages";

for (const width of [1440, 390, 768, 320]) {
  test(`thematic pages show distinct posters and topic content at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const images = new Set<string>();
    for (const topic of thematicPages) {
      expect((await page.goto(topic.href))?.status(), topic.href).toBe(200);
      await expect(page.locator("html")).toHaveAttribute(
        "data-hydrated",
        "true",
      );
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        topic.headline,
      );
      await expect(page).toHaveTitle(
        new RegExp(topic.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
      );
      const poster = page.locator(".thematic-poster > img");
      await expect
        .poll(() =>
          poster.evaluate(
            (image: HTMLImageElement) =>
              image.complete && image.naturalWidth > 0,
          ),
        )
        .toBe(true);
      images.add((await poster.getAttribute("src"))!);
      expect((await poster.boundingBox())!.width).toBeGreaterThanOrEqual(
        width - 1,
      );
      const navigation = page.getByRole("navigation", {
        name: "Explore thematic areas",
      });
      await expect(navigation.getByRole("link")).toHaveCount(4);
      await expect(
        navigation.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".thematic-topic-intro")).toContainText(
        topic.introduction.text,
      );
      await expect(page.locator(".thematic-topic-intro article")).toHaveCount(
        3,
      );
      await expect(page.locator(".thematic-topic-resources a")).toHaveCount(3);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        topic.href,
      ).toBe(true);
      if ([1440, 390].includes(width))
        await page.screenshot({
          path: `/private/tmp/wbf-thematic-${topic.id}-${width}.png`,
        });
    }
    expect(images.size).toBe(4);
    expect(errors).toEqual([]);
  });
}

test("thematic menu, programme links and resources open dedicated pages", async ({
  page,
  request,
}) => {
  test.setTimeout(90000);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/our-work/");
    if (width === 390)
      await page
        .getByRole("button", { name: "Open menu", exact: true })
        .click();
    await page
      .getByRole("button", { name: "Thematic Area submenu", exact: true })
      .click();
    const menu = page.locator(".masthead-mega");
    for (const topic of thematicPages) {
      await expect(
        menu.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("href", topic.href);
    }
    await menu.getByRole("link", { name: "Programmes", exact: true }).click();
    await expect(page).toHaveURL(/\/programmes\/?$/);
    const cards = page.locator(".thematic-programmes [data-program-card]");
    expect(await cards.count()).toBeGreaterThan(0);
    const href = (await cards.first().getAttribute("href"))!;
    await cards.first().click();
    expect(new URL(page.url()).pathname.replace(/\/$/, "")).toBe(href.replace(/\/$/, ""));
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  const destinations = new Set(
    thematicPages.flatMap((topic) =>
      topic.resources.map((resource) => resource.href),
    ),
  );
  for (const href of destinations)
    expect((await request.get(href)).status(), href).toBe(200);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const topic of thematicPages) expect(sitemap).toContain(topic.href);
});
