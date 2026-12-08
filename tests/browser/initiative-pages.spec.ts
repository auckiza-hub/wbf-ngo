import { expect, test } from "@playwright/test";
import { initiativePages } from "../../lib/initiative-pages";

for (const width of [1440, 390, 768, 320]) {
  test(`initiative pages show distinct posters and topic content at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const images = new Set<string>();
    for (const topic of initiativePages) {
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
      const poster = page.locator(".initiative-poster > img");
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
        name: "Explore initiatives",
      });
      await expect(navigation.getByRole("link")).toHaveCount(3);
      await expect(
        navigation.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("aria-current", "page");
      await expect(page.locator(".initiative-topic-intro")).toContainText(
        topic.introduction.text,
      );
      await expect(page.locator(".initiative-topic-intro article")).toHaveCount(
        3,
      );
      await expect(page.locator(".initiative-topic-resources a")).toHaveCount(
        3,
      );
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        topic.href,
      ).toBe(true);
      if ([1440, 390].includes(width))
        await page.screenshot({
          path: `/private/tmp/wbf-initiative-${topic.id}-${width}.png`,
        });
    }
    expect(images.size).toBe(3);
    expect(errors).toEqual([]);
  });
}

test("initiative menu keeps dedicated pages and existing programme and workshop details connected", async ({
  page,
  request,
}) => {
  test.setTimeout(90000);
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/project-her/");
    if (width === 390)
      await page
        .getByRole("button", { name: "Open menu", exact: true })
        .click();
    await page
      .getByRole("button", { name: "Initiatives submenu", exact: true })
      .click();
    const menu = page.locator(".masthead-mega");
    for (const topic of initiativePages)
      await expect(
        menu.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("href", topic.href);
    await menu
      .getByRole("link", { name: "Skill Development", exact: true })
      .click();
    await expect(page).toHaveURL(/\/skill-development\/?$/);
    const programmeLink = page.locator(
      '.initiative-topic-resources a[href="/focus-areas/skills-upskilling/"]',
    );
    await programmeLink.click();
    await expect(page).toHaveURL(/\/focus-areas\/skills-upskilling\/?$/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto("/project-her/");
    const workshop = page.locator(".initiative-workshop-card");
    await expect(workshop).toHaveAttribute(
      "href",
      "/events/project-her-livelihood-generation-workshop/",
    );
    await workshop.click();
    await expect(page).toHaveURL(
      /\/events\/project-her-livelihood-generation-workshop\/?$/,
    );
    await expect(page.getByRole("heading", { level: 1 })).toContainText("HER");
  }
  const destinations = new Set(
    initiativePages.flatMap((topic) =>
      topic.resources.map((resource) => resource.href),
    ),
  );
  for (const href of destinations)
    expect((await request.get(href)).status(), href).toBe(200);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const topic of initiativePages) expect(sitemap).toContain(topic.href);
});
