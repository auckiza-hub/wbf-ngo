import { test, expect } from "@playwright/test";
import { build } from "esbuild";

test("contribute reference layout fits desktop, tablet and mobile and preserves the payment gate", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/donate/");
  for (const width of [1536, 1024, 768, 390, 320]) {
    await page.setViewportSize({ width, height: 1100 });
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Your Support",
    );
    await expect(
      page.getByRole("heading", { name: "Make a Contribution" }),
    ).toBeVisible();
    await expect(page.locator(".wbf-masthead")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `/tmp/wbf-contribute-${width}.png`,
      fullPage: true,
    });
  }
  await page.getByRole("button", { name: /₹500\s*One-time/ }).click();
  await expect(
    page.getByRole("button", { name: /₹500\s*One-time/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByRole("button", { name: "Custom Amount", exact: true })
    .click();
  await page
    .getByRole("spinbutton", { name: "Other amount in rupees" })
    .fill("1750.50");
  await expect(page.getByRole("spinbutton")).toHaveValue("1750.50");
  await page.getByRole("radio", { name: /^Environment/ }).check();
  await expect(page.getByRole("radio", { name: /^Environment/ })).toBeChecked();
  await page.getByRole("button", { name: "One Time", exact: true }).click();
  await expect(
    page.getByRole("button", { name: /₹2,500\s*One-time/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("button", { name: "Test checkout not configured" }),
  ).toBeDisabled();
  expect(errors).toEqual([]);
});

test("contribution checkout handles cancellation, changed amounts and server verification", async ({
  page,
}) => {
  // Mount the production component with checkout enabled in an isolated test page;
  // the real site's payment configuration and all payment-provider requests stay untouched.
  const bundle = await build({
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
      import React from "react";
      import { createRoot } from "react-dom/client";
      import { SiteProvider } from "./components/site/context";
      import { DonateForm } from "./components/forms/donate";
      createRoot(document.getElementById("test-root")).render(
        <SiteProvider data={{ organization: {}, content: [], paymentsEnabled: true, emailEnabled: false }}>
          <DonateForm />
        </SiteProvider>
      );`,
    },
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  await page.route("**/__contribute-test/", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<!doctype html><html><body><div id="test-root"></div></body></html>',
    }),
  );
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      json: {
        user: {
          id: "donor-test",
          name: "Test Donor",
          email: "donor@example.test",
          phone: "9876543210",
        },
      },
    }),
  );
  const orders: any[] = [];
  await page.route("**/api/donations/order", (route) => {
    const data = route.request().postDataJSON();
    orders.push(data);
    return route.fulfill({
      json: {
        key: "rzp_test_mock",
        order: { provider_id: "order-test", amount: data.amount },
      },
    });
  });
  let verified = false;
  await page.route("**/api/donations/verify", (route) =>
    route.fulfill({
      status: verified ? 200 : 400,
      json: verified ? { ok: true } : { error: "Payment not verified." },
    }),
  );
  await page.goto("/__contribute-test/");
  await page.evaluate(() => {
    (window as any).Razorpay = class {
      constructor(options: any) {
        (window as any).__checkout = options;
        (window as any).__checkoutCount = ((window as any).__checkoutCount || 0) + 1;
      }
      on() {}
      open() {}
    };
  });
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  await expect(page.getByRole("textbox", { name: /^Full Name/ })).toHaveValue(
    "Test Donor",
  );
  await page.getByRole("radio", { name: /^Healthcare/ }).check();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: /^Contribute ₹/ }).click();
  await expect.poll(() => orders.length).toBe(1);
  await expect.poll(() => page.evaluate(() => (window as any).__checkoutCount)).toBe(1);
  expect(orders[0]).toMatchObject({
    amount: 250000,
    purpose: "Health & hygiene",
    anonymous: true,
    name: "Test Donor",
  });
  await expect(
    page.getByRole("button", { name: /₹500\s*One-time/ }),
  ).toBeDisabled();
  await page.evaluate(() => (window as any).__checkout.modal.ondismiss());
  await expect(page.getByRole("alert")).toContainText("Checkout was closed");
  await page.getByRole("button", { name: /^Contribute ₹/ }).click();
  await expect.poll(() => orders.length).toBe(2);
  await expect.poll(() => page.evaluate(() => (window as any).__checkoutCount)).toBe(2);
  expect(orders[1].idempotencyKey).toBe(orders[0].idempotencyKey);
  await page.evaluate(() => (window as any).__checkout.modal.ondismiss());
  await page.getByRole("button", { name: /₹500\s*One-time/ }).click();
  await page.getByRole("button", { name: /^Contribute ₹/ }).click();
  await expect.poll(() => orders.length).toBe(3);
  await expect.poll(() => page.evaluate(() => (window as any).__checkoutCount)).toBe(3);
  expect(orders[2].amount).toBe(50000);
  expect(orders[2].idempotencyKey).not.toBe(orders[0].idempotencyKey);
  await page.evaluate(() =>
    (window as any).__checkout.handler({ razorpay_payment_id: "test-payment" }),
  );
  await expect(page.getByRole("alert")).toContainText("Payment not verified");
  await expect(page.getByText("Your test payment is verified.")).toHaveCount(0);
  verified = true;
  await page.getByRole("button", { name: /^Contribute ₹/ }).click();
  await expect.poll(() => orders.length).toBe(4);
  await expect.poll(() => page.evaluate(() => (window as any).__checkoutCount)).toBe(4);
  await page.evaluate(() =>
    (window as any).__checkout.handler({ razorpay_payment_id: "test-payment" }),
  );
  await expect(page.getByRole("status")).toContainText(
    "Your test payment is verified.",
  );
});
