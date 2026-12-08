import { test, expect } from "@playwright/test";
test("registration types submit pending requests and Admin reviews and copies generated credentials", async ({
  page,
}) => {
  let user: any = null,
    submitted: any,
    decision: any;
  const records: any[] = [];
  const admin = {
    id: "review-admin",
    name: "Admin Preview",
    email: "admin@example.test",
    account_type: "admin",
    roles: ["admin"],
    permissions: ["users"],
    verified: 1,
    active: 1,
  };
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          (window as any).__copiedCredentials = text;
        },
      },
    });
  });
  await page.route("**/api/auth/me", (r) => r.fulfill({ json: { user } }));
  await page.route("**/api/auth/register", (r) => {
    submitted = r.request().postDataJSON();
    records.push({
      id: submitted.registrationType,
      reference: "REG-" + submitted.registrationType,
      user_id: "student-" + submitted.registrationType,
      name: submitted.name,
      email: submitted.email,
      phone: submitted.phone,
      kind: submitted.registrationType,
      status: "pending",
      note: "",
      created_at: new Date().toISOString(),
      active: 0,
      verified: 0,
    });
    return r.fulfill({
      status: 201,
      json: {
        ok: true,
        reference: "REG-" + submitted.registrationType,
        status: "pending",
        message:
          "Your registration request has been submitted. Admin will review it and provide your login credentials after approval.",
      },
    });
  });
  await page.route("**/api/admin/registrations**", (r) => {
    const url = new URL(r.request().url());
    if (r.request().method() === "POST") {
      decision = r.request().postDataJSON();
      const record = records.find((item) =>
        url.pathname.endsWith("/" + item.id),
      );
      if (decision.action === "reject" && !decision.note)
        return r.fulfill({
          status: 400,
          json: { error: "Add a reason for rejection." },
        });
      record.status = decision.action === "reject" ? "rejected" : "approved";
      record.note = decision.note;
      record.active = record.status === "approved" ? 1 : 0;
      return r.fulfill({
        json: {
          ok: true,
          status: record.status,
          ...(record.status === "approved"
            ? {
                credentials: {
                  name: record.name,
                  email: record.email,
                  password: "UI-only.Generated.Password.123",
                  loginPath: "/login/?type=student",
                  registrationType: record.kind,
                },
              }
            : {}),
        },
      });
    }
    const filtered = records.filter(
      (item) =>
        (!url.searchParams.get("status") ||
          item.status === url.searchParams.get("status")) &&
        (!url.searchParams.get("kind") ||
          item.kind === url.searchParams.get("kind")),
    );
    return r.fulfill({
      json: { items: filtered, total: filtered.length, page: 1, pages: 1 },
    });
  });
  for (const [kind, label, width] of [
    ["volunteer", "Volunteer", 1440],
    ["internship", "Internship", 390],
    ["apprenticeship", "Apprenticeship", 320],
  ] as const) {
    await page.setViewportSize({ width, height: 1100 });
    await page.goto("/register/", { waitUntil: "networkidle" });
    await expect(page.getByRole("radio")).toHaveCount(3);
    await expect(page.locator('input[name="password"]')).toHaveCount(0);
    await page.getByRole("radio", { name: new RegExp(label) }).check();
    await page
      .getByRole("textbox", { name: "Full name", exact: true })
      .fill("Applicant " + label);
    await page
      .getByRole("textbox", { name: "Email address", exact: true })
      .fill(kind + "@example.test");
    await page
      .getByLabel("Phone number (optional)", { exact: true })
      .fill("+91 9000000000");
    await page.locator('input[name="consent"]').check();
    await page.evaluate(() => {
      (document.activeElement as HTMLElement)?.blur();
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    await page.screenshot({
      path: `/tmp/register-category-${width}.png`,
      fullPage: true,
    });
    await page
      .getByRole("button", { name: "Submit registration", exact: true })
      .click();
    await expect(page.getByText("REG-" + kind, { exact: true })).toBeVisible();
    expect(submitted.registrationType).toBe(kind);
    expect(submitted.password).toBeUndefined();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
    ).toBe(false);
  }
  user = admin;
  await page.setViewportSize({ width: 1440, height: 1100 });
  await page.goto("/admin/registrations/", { waitUntil: "networkidle" });
  await expect(
    page.getByRole("button", { name: "Review request", exact: true }),
  ).toHaveCount(3);
  await page
    .getByLabel("Registration type", { exact: true })
    .selectOption("volunteer");
  await expect(
    page.getByRole("button", { name: "Review request", exact: true }),
  ).toHaveCount(1);
  await page
    .getByRole("button", { name: "Review request", exact: true })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("Review note (required when rejecting)", { exact: true })
    .fill("Details reviewed");
  await dialog
    .getByRole("button", {
      name: "Approve & generate credentials",
      exact: true,
    })
    .click();
  await expect(dialog).toHaveCount(0);
  expect(decision.action).toBe("approve");
  await expect(
    page.getByRole("region", { name: "Generated login credentials" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Show generated password", exact: true })
    .click();
  await expect(
    page.getByText("UI-only.Generated.Password.123", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Copy login credentials", exact: true })
    .click();
  expect(
    await page.evaluate(() => (window as any).__copiedCredentials),
  ).toContain("volunteer@example.test");
  await page.screenshot({
    path: "/tmp/registration-admin-credentials.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Dismiss login credentials", exact: true })
    .click();
  await expect(
    page.getByRole("region", { name: "Generated login credentials" }),
  ).toHaveCount(0);
  await page
    .getByLabel("Registration type", { exact: true })
    .selectOption("internship");
  await page
    .getByRole("button", { name: "Review request", exact: true })
    .click();
  await dialog
    .getByRole("button", { name: "Reject request", exact: true })
    .click();
  await expect(
    page.getByText("Add a reason for rejection.", { exact: true }),
  ).toBeVisible();
  await dialog
    .getByLabel("Review note (required when rejecting)", { exact: true })
    .fill("Applicant withdrew");
  await dialog
    .getByRole("button", { name: "Reject request", exact: true })
    .click();
  await expect(dialog).toHaveCount(0);
  await page.getByLabel("Registration type", { exact: true }).selectOption("");
  await page
    .getByLabel("Registration status", { exact: true })
    .selectOption("");
  await expect(page.locator(".registration-manager tbody tr")).toHaveCount(3);
  await page.setViewportSize({ width: 390, height: 1000 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({
    path: "/tmp/registration-admin-mobile.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth,
    ),
  ).toBe(false);
});
