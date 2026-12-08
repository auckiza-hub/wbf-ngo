import { expect, test, type Locator } from "@playwright/test";
import fs from "node:fs";

const inventory = JSON.parse(
  fs.readFileSync("docs/reference-routes.json", "utf8"),
);
const routes = [
  ...new Set<string>([
    ...inventory.map((item: { path: string }) => item.path),
    "/governance/",
    "/membership/",
    "/downloads/",
    "/partner-login/",
    "/internships/",
    "/search/?q=education",
    "/privacy-policy/",
    "/donation-policy/",
  ]),
].filter((path) => !["/admin/", "/user/"].includes(path));

async function overlaid(photo: Locator, copy: Locator) {
  const image = (await photo.boundingBox())!;
  const text = (await copy.boundingBox())!;
  expect(image.width).toBeGreaterThan(0);
  expect(text.x).toBeGreaterThanOrEqual(image.x - 1);
  expect(text.y).toBeGreaterThanOrEqual(image.y - 1);
  expect(text.x + text.width).toBeLessThanOrEqual(image.x + image.width + 1);
  expect(text.y + text.height).toBeLessThanOrEqual(image.y + image.height + 1);
  const style = await copy.evaluate((element) => {
    const css = getComputedStyle(element);
    return {
      background: css.backgroundColor,
      image: css.backgroundImage,
      blur: css.backdropFilter,
      border: css.borderTopWidth,
    };
  });
  expect(style).toEqual({
    background: "rgba(0, 0, 0, 0)",
    image: "none",
    blur: "none",
    border: "0px",
  });
}

for (const width of [1440, 390]) {
  test(`full-width banners keep unboxed text over the image across public pages at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    let sharedBanners = 0;
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.locator("html")).toHaveAttribute(
        "data-hydrated",
        "true",
      );
      const banner = page.locator(".page-hero:not(.image-first)");
      if (await banner.count()) {
        sharedBanners++;
        const photo = banner.locator(".page-hero-photo");
        await expect
          .poll(
            () =>
              photo.evaluate(
                (image: HTMLImageElement) =>
                  image.complete && image.naturalWidth > 0,
              ),
            { message: route },
          )
          .toBe(true);
        await overlaid(photo, banner.locator(".page-hero-copy"));
        expect((await photo.boundingBox())!.width).toBeGreaterThanOrEqual(
          width - 1,
        );
        await expect(banner.locator("h1")).toBeVisible();
        expect(
          await photo.evaluate((image) => getComputedStyle(image).objectFit),
        ).toBe("cover");
        const header = (await page.locator(".wbf-masthead").boundingBox())!;
        expect((await photo.boundingBox())!.y, route).toBeGreaterThanOrEqual(
          header.y + header.height - 1,
        );
      }
      if (route === "/") {
        await overlaid(page.locator(".portal-hero-photo"), page.locator(".portal-hero-copy"));
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        route,
      ).toBe(true);
      if (
        [
          "/",
          "/our-work/",
          "/about/",
          "/donate/",
          "/store/",
          "/focus-areas/women-empowerment/",
        ].includes(route)
      ) {
        await page.screenshot({
          path: `/tmp/wbf-banner-${route.replaceAll("/", "-")}-${width}.png`,
          fullPage: false,
        });
      }
    }
    expect(sharedBanners).toBeGreaterThan(25);
    expect(errors).toEqual([]);
  });
}

test("banner actions and narrow tablet layout remain usable", async ({
  page,
}) => {
  for (const width of [320, 768, 1024]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/our-work/");
    await overlaid(
      page.locator(".page-hero-photo"),
      page.locator(".page-hero-copy"),
    );
    await page
      .getByRole("link", { name: "Explore Our Work", exact: true })
      .click();
    await expect(page).toHaveURL(/#work-focus-areas$/);
    await expect(page.locator("#work-focus-areas")).toBeInViewport();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
  }
});
