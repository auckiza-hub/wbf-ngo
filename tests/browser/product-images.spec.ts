import { expect, test } from "@playwright/test";
import { build } from "esbuild";
import { readFile } from "node:fs/promises";
const images = [
  "/images/community.jpg",
  "/images/education.jpg",
  "/images/women.jpg",
  "/images/environment.jpg",
];
const product = {
  id: "multi-photo-product",
  kind: "product",
  slug: "handcrafted-bag",
  title: "Handcrafted Bag",
  summary: "A handcrafted bag",
  body: "",
  category: "Bags",
  status: "published",
  image: images[0],
  data: { price: 499900, images: [images[0]] },
};

test("four product photo slots upload, promote, remove and persist when editing again", async ({
  page,
}) => {
  let current: any = product;
  let uploads = 0;
  await page.route("**/api/auth/me", (r) =>
    r.fulfill({
      json: {
        user: {
          id: "image-admin",
          name: "Admin",
          account_type: "admin",
          roles: ["admin"],
          permissions: ["products", "media"],
        },
      },
    }),
  );
  await page.route("**/api/admin/products**", (r) => {
    if (r.request().method() === "PATCH") {
      current = r.request().postDataJSON();
      return r.fulfill({ json: { ok: true } });
    }
    return r.fulfill({ json: { items: [current] } });
  });
  await page.route("**/api/media", (r) => {
    uploads++;
    return r.fulfill({
      status: 201,
      json: { url: images[Math.min(uploads, 3)] },
    });
  });
  await page.goto("/admin/products/");
  await page.getByRole("button", { name: "Edit product", exact: true }).click();
  await expect(page.locator(".product-image-slot")).toHaveCount(4);
  for (const index of [2, 3, 4]) {
    await page
      .getByLabel(`Upload product image ${index}`, { exact: true })
      .setInputFiles({
        name: `angle-${index}.png`,
        mimeType: "image/png",
        buffer: Buffer.from([137, 80, 78, 71]),
      });
    await expect(
      page.getByRole("img", {
        name: `Product photo ${index} preview`,
        exact: true,
      }),
    ).toHaveAttribute("src", images[index - 1]);
  }
  await page.getByRole("button", { name: "Make photo 3 main" }).click();
  await expect(
    page.getByRole("img", { name: "Product preview", exact: true }),
  ).toHaveAttribute("src", images[2]);
  await page.getByRole("button", { name: "Remove photo 4" }).click();
  await expect(
    page.getByRole("img", { name: "Product photo 4 preview" }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "Product editor" }),
  ).toHaveCount(0);
  expect(current.image).toBe(images[2]);
  expect(current.data.images).toEqual([images[2], images[1], images[0]]);
  await page.getByRole("button", { name: "Edit product", exact: true }).click();
  await expect(
    page.getByRole("img", { name: "Product preview", exact: true }),
  ).toHaveAttribute("src", images[2]);
  await page
    .getByLabel("Upload product image 4", { exact: true })
    .setInputFiles({
      name: "angle-4.png",
      mimeType: "image/png",
      buffer: Buffer.from([137, 80, 78, 71]),
    });
  await expect(
    page.getByRole("img", { name: "Product photo 4 preview" }),
  ).toHaveAttribute("src", images[3]);
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.locator(".product-image-editor").scrollIntoViewIfNeeded();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `/private/tmp/wbf-product-images-admin-${width}.png`,
    });
  }
  await page.getByRole("button", { name: "Save product", exact: true }).click();
  await expect(
    page.getByRole("dialog", { name: "Product editor" }),
  ).toHaveCount(0);
  expect(current.data.images).toHaveLength(4);
  expect(current).not.toHaveProperty("photos");
});

test("customers switch between four product images without changing the cart", async ({
  page,
}) => {
  const bundle = await build({
    stdin: {
      resolveDir: process.cwd(),
      loader: "tsx",
      contents: `
    import React from "react";
    import { createRoot } from "react-dom/client";
    import { SiteProvider } from "./components/site/context";
    import { Store } from "./components/site/store";
    createRoot(document.getElementById("root")).render(<SiteProvider data={{organization:{},content:${JSON.stringify([{ ...product, data: { ...product.data, images } }])},paymentsEnabled:false,emailEnabled:false}}><div className="glass-site is-store"><main id="main-content"><Store slug="handcrafted-bag" /></main></div></SiteProvider>);
  `,
    },
    bundle: true,
    write: false,
    format: "iife",
    platform: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
  });
  await page.route("**/__product-images/", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body><div id="root"></div></body></html>',
    }),
  );
  await page.route("**/api/auth/me", (r) =>
    r.fulfill({ json: { user: null } }),
  );
  await page.goto("/__product-images/");
  await page.addStyleTag({
    content:
      (await readFile("app/globals.css", "utf8")) +
      (await readFile("app/store.css", "utf8")),
  });
  await page.addScriptTag({ content: bundle.outputFiles[0].text });
  const main = page.locator(".shop-product-gallery .product-placeholder img");
  const thumbs = page
    .getByRole("group", { name: "Choose a product photo" })
    .getByRole("button");
  await expect(thumbs).toHaveCount(4);
  for (let index = 0; index < images.length; index++) {
    await thumbs.nth(index).click();
    await expect(main).toHaveAttribute("src", images[index]);
    await expect(thumbs.nth(index)).toHaveAttribute("aria-pressed", "true");
  }
  await thumbs.first().focus();
  await page.keyboard.press("Enter");
  await expect(main).toHaveAttribute("src", images[0]);
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem("wbf-cart") || "{}"),
    ),
  ).toEqual({});
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    await page
      .locator(".product-detail")
      .screenshot({
        path: `/private/tmp/wbf-product-images-store-${width}.png`,
      });
  }
});
