import { expect, test } from "@playwright/test";

// This goes through the real dev HTTP/framework stack, without writing files.
test("multipart images up to 8 MB reach API authentication instead of the framework 1 MB limit", async ({
  request,
  baseURL,
}) => {
  for (const size of [1_500_000, 8_000_000]) {
    const response = await request.post("/api/media", {
      headers: { Origin: new URL(baseURL!).origin },
      multipart: {
        file: {
          name: "limit-check.png",
          mimeType: "image/png",
          buffer: Buffer.alloc(size),
        },
      },
    });
    expect(response.status()).toBe(401);
    expect(await response.json()).toEqual({
      error: "Please sign in to continue.",
    });
  }
});

test("product uploads validate files, explain proxy failures, allow same-file retry and save the new image", async ({
  page,
}) => {
  const product = {
    id: "upload-product",
    kind: "product",
    slug: "crystal-beaded-bag",
    title: "Crystal Beaded Bag",
    summary: "Handcrafted bag",
    body: "",
    category: "Handcrafted",
    status: "published",
    image: "/images/community.jpg",
    data: { price: 499900 },
  };
  let uploads = 0;
  let saved: any;
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({
      json: {
        user: {
          id: "upload-admin",
          name: "Admin",
          account_type: "admin",
          roles: ["admin"],
          permissions: ["products", "media"],
        },
      },
    }),
  );
  await page.route("**/api/admin/products**", (route) => {
    if (route.request().method() === "PATCH") {
      saved = route.request().postDataJSON();
      return route.fulfill({ json: { ok: true } });
    }
    return route.fulfill({ json: { items: [saved || product] } });
  });
  await page.route("**/api/media", (route) => {
    uploads++;
    if (uploads === 1)
      return route.fulfill({
        status: 413,
        contentType: "text/plain",
        body: "Payload Too Large",
      });
    if (uploads === 2)
      return route.fulfill({
        status: 503,
        contentType: "text/html",
        body: "<h1>Unavailable</h1>",
      });
    return route.fulfill({
      status: 201,
      json: { url: "/images/education.jpg" },
    });
  });
  await page.goto("/admin/products/");
  await page.getByRole("button", { name: "Edit product", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Product editor" });
  const input = page.getByLabel("Upload product image", { exact: true });
  await input.setInputFiles({
    name: "large.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(8_000_001),
  });
  await expect(dialog).toContainText(
    "Choose a non-empty product image up to 8 MB.",
  );
  await input.setInputFiles({
    name: "document.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF"),
  });
  await expect(dialog).toContainText(
    "Choose a JPG, PNG or WebP product image.",
  );
  expect(uploads).toBe(0);
  const file = {
    name: "Crystal Beaded bag.png",
    mimeType: "image/png",
    buffer: Buffer.alloc(1_500_000),
  };
  await input.setInputFiles(file);
  await expect(dialog).toContainText(
    "The upload is too large. Please choose a smaller file and try again.",
  );
  await expect(dialog).not.toContainText("Unexpected token");
  await expect(
    dialog.getByRole("textbox", { name: "Product name", exact: true }),
  ).toHaveValue("Crystal Beaded Bag");
  await expect(
    dialog.getByRole("img", { name: "Product preview" }),
  ).toHaveAttribute("src", product.image);
  await input.setInputFiles(file);
  await expect(dialog).toContainText(
    "The request could not be completed (503). Please try again.",
  );
  await input.setInputFiles(file);
  await expect(
    dialog.getByRole("img", { name: "Product preview" }),
  ).toHaveAttribute("src", "/images/education.jpg");
  expect(uploads).toBe(3);
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  expect(saved.image).toBe("/images/education.jpg");
  expect(saved.data.price).toBe(499900);
});
