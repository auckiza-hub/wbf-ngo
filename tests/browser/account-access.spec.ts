import { test, expect } from "@playwright/test";
test("Student, Employee and Admin access flow preserves identity and assigned permissions", async ({
  page,
}) => {
  page.setDefaultTimeout(12000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const student = {
    id: "student-preview",
    name: "Student Preview",
    email: "student@example.test",
    account_type: "student",
    roles: ["student", "volunteer"],
    access: ["volunteer"],
    permissions: [],
    verified: 1,
    active: 1,
    created_at: new Date().toISOString(),
  };
  const employee = {
    id: "employee-preview",
    name: "Product Employee",
    email: "employee@example.test",
    employee_id: "WBF-123ABC",
    account_type: "employee",
    roles: ["store_employee"],
    permissions: ["products"],
    verified: 1,
    active: 1,
  };
  const admin = {
    id: "admin-preview",
    name: "Admin Preview",
    email: "admin@example.test",
    account_type: "admin",
    roles: ["admin"],
    permissions: ["users", "settings", "products"],
    verified: 1,
    active: 1,
  };
  let user: any = null;
  let reject = true;
  let lastPayload: any;
  let lastAccess: any;
  await page.route("**/api/auth/me", (r) => r.fulfill({ json: { user } }));
  await page.route("**/api/auth/login", (r) => {
    lastPayload = r.request().postDataJSON();
    if (reject)
      return r.fulfill({
        status: 401,
        json: { error: "Sign-in details are incorrect for this account type." },
      });
    user =
      lastPayload.loginType === "employee"
        ? employee
        : lastPayload.loginType === "admin"
          ? admin
          : student;
    return r.fulfill({ json: { ok: true } });
  });
  await page.route("**/api/auth/register", (r) => {
    lastPayload = r.request().postDataJSON();
    return r.fulfill({
      status: 201,
      json: {
        ok: true,
        message: "Registration submitted. Admin will review it.",
      },
    });
  });
  await page.route("**/api/profile", (r) =>
    r.fulfill({
      json: {
        user,
        applications: [],
        donations: [],
        orders: [],
        notifications: [],
      },
    }),
  );
  await page.route("**/api/admin/products**", (r) =>
    r.fulfill({ json: { items: [], total: 0, page: 1, pages: 1 } }),
  );
  await page.route("**/api/admin/users**", (r) => {
    if (r.request().method() === "PATCH") {
      lastAccess = r.request().postDataJSON();
      student.roles = ["student", ...lastAccess.access];
      return r.fulfill({ json: { ok: true } });
    }
    return r.fulfill({
      json: { items: [student], total: 1, page: 1, pages: 1 },
    });
  });
  for (const width of [1440, 390]) {
    user = null;
    reject = true;
    await page.setViewportSize({ width, height: 1050 });
    await page.goto("/login/", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("link", { name: "Create Account", exact: true }),
    ).toBeVisible();
    for (const type of ["Student", "Employee", "Admin"]) {
      await page.getByRole("button", { name: type, exact: true }).click();
      const field = page.locator(
        type === "Employee"
          ? 'input[name="employeeId"]'
          : 'input[name="email"]',
      );
      await field.fill(
        type === "Employee" ? "WBF-123ABC" : "student@example.test",
      );
      await page
        .locator('input[name="password"]')
        .fill("Incorrect pass for UI");
      await page.getByRole("button", { name: "Sign in", exact: true }).click();
      await expect(
        page.getByText("Sign-in details are incorrect for this account type."),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Create Account", exact: true }),
      ).toBeVisible();
      if (!page.url().includes("/login"))
        throw Error("Invalid login left login page");
      if (lastPayload.loginType !== type.toLowerCase())
        throw Error("Wrong login mode");
    }
    await page.getByRole("button", { name: "Employee", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "Employee", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    if (
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      )
    )
      throw Error("Login overflow");
    reject = false;
    await page.locator('input[name="employeeId"]').fill("WBF-123ABC");
    await page.locator('input[name="password"]').fill("Valid UI password");
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(
      (url) => url.pathname.replace(/\/$/, "") === "/admin/products",
    );
    user = student;
    await page.goto("/user/", { waitUntil: "networkidle" });
    await expect(
      page.getByRole("heading", { name: "Student account", exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Student · Permanent", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText("Volunteer · Enabled", { exact: true }),
    ).toBeVisible();
    if (
      await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      )
    )
      throw Error("Account overflow");
    await page.screenshot({ path: `/tmp/student-account-${width}.png` });
  }
  user = null;
  await page.goto("/register/", { waitUntil: "networkidle" });
  await page.locator('input[name="name"]').fill("Student Preview");
  await page.locator('input[name="email"]').fill("student@example.test");
  await page.getByRole("radio", { name: /Internship/ }).check();
  await page.locator('input[name="consent"]').check();
  await page
    .getByRole("button", { name: "Submit registration", exact: true })
    .click();
  await expect(
    page.getByRole("link", { name: "Already received credentials? Log in" }),
  ).toHaveAttribute("href", "/login/");
  user = admin;
  await page.setViewportSize({ width: 1440, height: 1050 });
  await page.goto("/admin/users/", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Manage", exact: true }).click();
  await expect(
    page.getByText("Permanent base role: Student", { exact: true }),
  ).toBeVisible();
  const dialog = page.getByRole("dialog");
  await expect(dialog.locator('select[name="role"]')).toHaveCount(0);
  await dialog
    .getByRole("checkbox", { name: "Volunteer", exact: true })
    .uncheck();
  await dialog.getByRole("checkbox", { name: "Member", exact: true }).check();
  await page.screenshot({ path: "/tmp/admin-student-access.png" });
  await dialog.getByRole("button", { name: /Save/ }).click();
  await expect(dialog).toHaveCount(0);
  if (
    JSON.stringify(lastAccess.access) !== '["member"]' ||
    lastAccess.role !== "student"
  )
    throw Error("Student access payload wrong");
  if (errors.length) throw Error(errors.join("\n"));
  console.log(
    "Login modes, rejected-login retry, Employee ID redirect, signup-to-login, Student identity and admin access controls passed at desktop and mobile sizes.",
  );
});
