import { test, expect } from "@playwright/test";

for (const route of ["csr-partnerships", "partners"]) {
test(`${route} application is responsive and submits selected details and documents`, async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ json: { user: null } }),
  );
  await page.goto(`/${route}/`);
  for (const width of [1536, 1024, 768, 390]) {
    await page.setViewportSize({ width, height: 1120 });
    await expect(
      page.getByRole("heading", { name: route === "partners" ? "Start a CSR Partnership" : "Become a Partner", exact: true }),
    ).toBeVisible();
    await expect(page.locator(".wbf-masthead")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `/tmp/wbf-${route}-application-${width}.png`,
      fullPage: true,
    });
  }
  await page
    .getByRole("radio", { name: "Corporate / CSR Partner", exact: true })
    .check();
  await page
    .getByLabel("Organization / Company Name")
    .fill("Community Partners");
  await page
    .getByLabel("Website (Optional)", { exact: true })
    .fill("https://example.org");
  await page.getByLabel("Contact Person Name").fill("Partner Contact");
  await page.getByLabel("City / State / Country").fill("Patna, Bihar, India");
  await page.getByLabel("Email Address").fill("partner@example.test");
  await page.getByLabel("Phone Number").fill("+91 98765 43210");
  await page
    .getByRole("radio", { name: "Education & Digital Literacy", exact: true })
    .check();
  await page
    .getByRole("radio", { name: "Funding / CSR Support", exact: true })
    .check();
  await page
    .getByLabel("Proposal / Message")
    .fill("We would like to support community education.");
  await page
    .locator("#pa-documents")
    .setInputFiles({
      name: "proposal.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF-1.4\nTest proposal"),
    });
  await expect(page.locator(".pa-file-list")).toContainText("proposal.pdf");
  await page.getByRole("checkbox").check();
  let submitted = false;
  await page.route("**/api/partnerships", async (route) => {
    const body = route.request().postDataBuffer()!.toString();
    for (const value of [
      "Community Partners",
      "Corporate / CSR Partner",
      "Education & Digital Literacy",
      "Funding / CSR Support",
      "proposal.pdf",
      "partner@example.test",
    ])
      expect(body).toContain(value);
    submitted = true;
    await route.fulfill({
      status: 201,
      json: { ok: true, reference: "PART1234" },
    });
  });
  await page
    .getByRole("button", { name: "Submit Partner Application" })
    .click();
  await expect(page.getByRole("status")).toContainText("PART1234");
  expect(submitted).toBe(true);
  expect(errors).toEqual([]);
});

}

test("partner form rejects unsupported files, resets and preserves input after submission errors", async ({
  page,
}) => {
  await page.goto("/csr-partnerships/#partner-form");
  await page
    .locator("#pa-documents")
    .setInputFiles({
      name: "script.html",
      mimeType: "text/html",
      buffer: Buffer.from("test"),
    });
  await expect(page.getByRole("alert")).toContainText("PDF, DOC, JPG or PNG");
  await page
    .getByRole("radio", { name: "Individual Partner", exact: true })
    .check();
  await page
    .getByLabel("Organization / Company Name")
    .fill("Test Organization");
  await page.getByLabel("Contact Person Name").fill("Test Contact");
  await page.getByLabel("City / State / Country").fill("Delhi, India");
  await page.getByLabel("Email Address").fill("test@example.test");
  await page.getByLabel("Phone Number").fill("9876543210");
  await page
    .getByRole("radio", { name: "Multiple Areas", exact: true })
    .check();
  await page.getByRole("radio", { name: "Other", exact: true }).check();
  await page
    .getByLabel("Proposal / Message")
    .fill("We would like to discuss a partnership.");
  await page.getByRole("checkbox").check();
  await page.route("**/api/partnerships", (route) =>
    route.fulfill({
      status: 503,
      json: { error: "Please try again shortly." },
    }),
  );
  await page
    .getByRole("button", { name: "Submit Partner Application" })
    .click();
  await expect(
    page.getByText("Please try again shortly.", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Organization / Company Name")).toHaveValue(
    "Test Organization",
  );
  await page.getByRole("button", { name: "Reset Form" }).click();
  await expect(page.getByLabel("Organization / Company Name")).toHaveValue("");
  await expect(page.getByLabel("Proposal / Message")).toHaveValue("");
  await expect(
    page.getByRole("radio", { name: "Individual Partner", exact: true }),
  ).not.toBeChecked();
  await expect(page.getByRole("checkbox")).not.toBeChecked();
  await expect(page.getByRole("alert")).toHaveCount(0);
});
