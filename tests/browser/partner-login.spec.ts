import { test, expect } from "@playwright/test";

test("partner entry has its own page, accessible form and recovery flow", async ({
  page,
}) => {
  page.setDefaultTimeout(12000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ json: { user: null } }),
  );
  await page.route("**/api/auth/login", (route) =>
    route.fulfill({
      status: 401,
      json: { error: "Sign-in details are incorrect for this account type." },
    }),
  );
  await page.route("**/api/auth/forgot", (route) =>
    route.fulfill({
      json: { message: "If an account matches, a reset email will be queued." },
    }),
  );
  await page.goto("/login/");
  await page.getByRole("button", { name: "Partner", exact: true }).click();
  await page.getByRole("link", { name: "Partner Login", exact: true }).click();
  await expect(page).toHaveURL(/\/partner-login\/?$/);

  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1050 });
    await page.goto("/partner-login/", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("heading", { name: "Partner Login", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("group", { name: "Account type" })).toHaveCount(
      0,
    );
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page
      .getByRole("textbox", { name: "Email address", exact: true })
      .fill("partner@example.test");
    await page.getByLabel(/^Password/).fill("Incorrect password");
    await page
      .getByRole("button", { name: "Show password", exact: true })
      .click();
    await expect(page.getByLabel(/^Password/)).toHaveAttribute("type", "text");
    await page
      .getByRole("button", { name: "Hide password", exact: true })
      .click();
    await page
      .getByRole("button", { name: "Partner sign in", exact: true })
      .click();
    await expect(page.getByRole("alert")).toContainText(
      "Sign-in details are incorrect",
    );
    await expect(page).toHaveURL(/\/partner-login\/?$/);
    await page.screenshot({
      path: `/tmp/wbf-partner-login-${width}.png`,
      fullPage: true,
    });
  }

  await page.getByRole("link", { name: "Forgot your password?" }).click();
  await expect(page.locator(".partner-portal")).toBeVisible();
  await page
    .getByRole("textbox", { name: "Email address", exact: true })
    .fill("partner@example.test");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByRole("status")).toContainText("If an account matches");
  await page.getByRole("link", { name: "Back to partner login" }).click();
  await page.getByRole("link", { name: "Go to regular login" }).click();
  await expect(page.getByRole("group", { name: "Account type" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("legacy partner links redirect and existing authentication keeps safe destinations", async ({
  page,
}) => {
  page.setDefaultTimeout(12000);
  let signedIn = false;
  const user = {
    id: "partner-preview",
    name: "Partner Preview",
    email: "partner@example.test",
    account_type: "student",
    roles: ["student"],
    access: [],
    permissions: [],
    verified: 1,
    active: 1,
  };
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ json: { user: signedIn ? user : null } }),
  );
  await page.route("**/api/auth/login", (route) => {
    expect(route.request().postDataJSON()).toMatchObject({
      email: user.email,
      loginType: "student",
    });
    signedIn = true;
    return route.fulfill({ json: { ok: true } });
  });
  await page.route("**/api/profile", (route) =>
    route.fulfill({
      json: {
        user,
        applications: [],
        donations: [],
        orders: [],
        notifications: [],
      },
    }),
  );
  await page.goto("/login/?context=partner&next=%2F%2Fexample.test");
  await expect(page).toHaveURL(/\/partner-login\/?\?next=/);
  await page
    .getByRole("textbox", { name: "Email address", exact: true })
    .fill(user.email);
  await page.getByLabel(/^Password/).fill("Test-only password");
  await page
    .getByRole("button", { name: "Partner sign in", exact: true })
    .click();
  await expect(page).toHaveURL(/\/user\/?$/);
});
