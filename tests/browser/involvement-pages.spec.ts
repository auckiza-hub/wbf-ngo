import { expect, test } from "@playwright/test";
import { involvementPages } from "../../lib/involvement-pages";
import type { Entry } from "../../lib/content";

for (const width of [1440, 390, 768, 320]) {
  test(`Get Involved pages show readable posters and topic content at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    for (const topic of involvementPages) {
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
      const poster = page.locator(".involvement-poster > img");
      await expect(poster).toHaveAttribute(
        "src",
        `/images/involvement/${topic.id}.webp`,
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
      const nav = page.getByRole("navigation", {
        name: "Explore ways to get involved",
      });
      await expect(nav.getByRole("link")).toHaveCount(5);
      await expect(
        nav.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("aria-current", "page");
      await expect(
        page.locator(".involvement-topic-guide article"),
      ).toHaveCount(3);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBe(true);
      if ([1440, 390].includes(width))
        await page.screenshot({
          path: `/private/tmp/wbf-involvement-${topic.id}-${width}.png`,
        });
    }
    expect(errors).toEqual([]);
  });
}

test("Get Involved menu and guest application routes remain connected", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/get-involved/");
    if (width === 390)
      await page
        .getByRole("button", { name: "Open menu", exact: true })
        .click();
    await page
      .getByRole("button", { name: "Get Involved submenu", exact: true })
      .click();
    const menu = page.locator(".masthead-mega");
    for (const topic of involvementPages)
      await expect(
        menu.getByRole("link", { name: topic.title, exact: true }),
      ).toHaveAttribute("href", `/${topic.id}/`);
    await menu.getByRole("link", { name: "Internship", exact: true }).click();
    await page
      .getByRole("link", { name: "Apply for an internship", exact: true })
      .click();
    await expect(page).toHaveURL(/\/internships\/apply\/?$/);
    await expect(
      page
        .getByRole("region", { name: "Internship application" })
        .getByRole("link", { name: "Sign in to apply" }),
    ).toHaveAttribute("href", /next=%2Finternships%2Fapply/);
    await page
      .getByRole("navigation", { name: "Explore ways to get involved" })
      .getByRole("link", { name: "Volunteer", exact: true })
      .click();
    await expect(
      page
        .getByRole("region", { name: "Volunteer application" })
        .getByRole("link", { name: "Sign in to apply" }),
    ).toHaveAttribute("href", /next=%2Fbecome-a-volunteer/);
    await page.goto("/apprenticeship/");
    await expect(
      page.getByRole("link", {
        name: "Register for Apprenticeship",
        exact: true,
      }),
    ).toHaveAttribute("href", "/register/?as=apprenticeship");
  }
});

test("careers and announcements retain filtering, search and detail links", async ({
  page,
  request,
}) => {
  const { content } = await (await request.get("/api/public")).json();
  for (const id of ["careers", "rfps-and-announcements"]) {
    const expected: Entry[] = content.filter((entry: Entry) =>
      id === "careers"
        ? entry.kind === "job"
        : entry.kind === "post" &&
          /\b(rfps?|announcements?)\b/i.test(entry.category),
    );
    await page.goto(`/${id}/`);
    const cards = page.locator(
      id === "careers" ? ".event-card h3 a" : ".story-card h3 a",
    );
    await expect(cards).toHaveCount(Math.min(6, expected.length));
    await expect(cards).toHaveText(
      expected.slice(0, 6).map((entry) => entry.title),
    );
    if (!expected.length)
      await expect(
        page.getByRole("heading", {
          name: involvementPages.find((topic) => topic.id === id)!.emptyTitle,
        }),
      ).toBeVisible();
    await page
      .getByRole("textbox", { name: "Search listings" })
      .fill("no-matching-opportunity-2c13");
    await expect(cards).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "No matches yet" }),
    ).toBeVisible();
    await page.getByRole("textbox", { name: "Search listings" }).fill("");
    if (expected.length) {
      await cards.first().click();
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        expected[0].title,
      );
    }
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const topic of involvementPages)
    expect(sitemap).toContain(`/${topic.id}/`);
});

test("verified applicants can continue volunteer and internship forms without submitting", async ({
  page,
}) => {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      json: {
        user: {
          id: "preview-applicant",
          name: "Test Applicant",
          email: "applicant@example.org",
          phone: "9876543210",
          verified: true,
          account_type: "student",
          roles: ["student"],
        },
      },
    }),
  );
  const submissions: string[] = [];
  await page.route("**/api/applications", (route) => {
    submissions.push(route.request().method());
    return route.abort();
  });
  for (const href of ["/become-a-volunteer/", "/internships/apply/"]) {
    await page.goto(href);
    await expect(
      page.locator('.application-layout input[name="email"]'),
    ).toHaveValue("applicant@example.org");
    await page.locator('.application-layout input[name="city"]').fill("Noida");
    await page
      .locator(".application-layout")
      .getByRole("button", { name: "Continue", exact: true })
      .click();
    await expect(page.locator(".application-layout h3")).toHaveText(
      "Interests & skills",
    );
    await page
      .locator(".application-layout")
      .getByRole("button", { name: "Back", exact: true })
      .click();
    await expect(
      page.locator('.application-layout input[name="city"]'),
    ).toHaveValue("Noida");
  }
  await page.goto("/apprenticeship/");
  await expect(
    page.getByRole("heading", { name: "Continue with your existing account." }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", {
      name: "Register for Apprenticeship",
      exact: true,
    }),
  ).toHaveCount(0);
  expect(submissions).toEqual([]);
});
