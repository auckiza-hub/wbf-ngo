import { expect, test } from "@playwright/test";

const admin = {
  id: "gallery-admin",
  name: "Admin",
  account_type: "admin",
  roles: ["admin"],
  permissions: ["content", "media"],
};
const photo = {
  name: "community.png",
  mimeType: "image/png",
  buffer: Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
    "base64",
  ),
};

test("admin uploads gallery images, retries saving without reuploading, and manages publication", async ({
  page,
}) => {
  let items: any[] = [];
  let uploads = 0;
  let failSave = true;
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ json: { user: admin } }),
  );
  await page.route("**/api/media", (route) => {
    uploads++;
    expect(route.request().postDataBuffer()!.toString()).toContain(
      "community.png",
    );
    return route.fulfill({
      status: 201,
      json: { url: "/images/community.jpg" },
    });
  });
  await page.route("**/api/admin/content**", (route) => {
    const req = route.request();
    if (req.method() === "POST") {
      if (failSave) {
        failSave = false;
        return route.fulfill({
          status: 500,
          json: { error: "Temporary save error" },
        });
      }
      const item = req.postDataJSON();
      expect(item.kind).toBe("gallery");
      expect(item.image).toBe("/images/community.jpg");
      items.push({ ...item, id: "photo-1" });
      return route.fulfill({ status: 201, json: { id: "photo-1" } });
    }
    if (req.method() === "PATCH") {
      items[0] = req.postDataJSON();
      return route.fulfill({ json: { ok: true } });
    }
    if (req.method() === "DELETE") {
      items = [];
      return route.fulfill({ json: { ok: true } });
    }
    return route.fulfill({ json: { items } });
  });
  await page.goto("/admin/gallery/");
  await expect(
    page
      .getByRole("navigation", { name: "Administration" })
      .getByRole("link", { name: "Gallery", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Community learning day");
  await page
    .getByLabel("Description (optional)")
    .fill("A local learning activity.");
  await page
    .getByLabel("Image description / alt text (optional)")
    .fill("Students learning together");
  await page
    .getByLabel(/^Photo \(/)
    .setInputFiles({
      name: "bad.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("%PDF"),
    });
  await expect(
    page.getByText("Choose a JPG, PNG or WebP image up to 8 MB."),
  ).toBeVisible();
  expect(uploads).toBe(0);
  await page.getByLabel(/^Photo \(/).setInputFiles(photo);
  await expect(
    page.getByRole("img", { name: "Selected gallery image preview" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Add gallery item", exact: true })
    .click();
  await expect(page.getByText("Temporary save error")).toBeVisible();
  await expect(
    page.getByRole("textbox", { name: "Title", exact: true }),
  ).toHaveValue("Community learning day");
  await page
    .getByRole("button", { name: "Add gallery item", exact: true })
    .click();
  const card = page.locator(".admin-gallery-item");
  await expect(card).toContainText("Community learning day");
  expect(uploads).toBe(1);
  await expect(card).toContainText("draft");
  expect(items[0].data.alt).toBe("Students learning together");
  await card.getByRole("button", { name: "Publish", exact: true }).click();
  await expect(card).toContainText("published");
  await card.getByRole("button", { name: "Edit", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Updated community day");
  await page.getByRole("button", { name: "Save changes", exact: true }).click();
  await expect(card).toContainText("Updated community day");
  expect(uploads).toBe(1);
  await card.getByRole("button", { name: "Hide", exact: true }).click();
  await expect(card).toContainText("draft");
  await page.getByLabel("Search gallery").fill("no-match");
  await expect(
    page.getByRole("heading", { name: "No matching gallery items" }),
  ).toBeVisible();
  await page.getByLabel("Search gallery").clear();
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `/private/tmp/wbf-admin-gallery-${width}.png`,
      fullPage: true,
    });
  }
  page.on("dialog", (dialog) => dialog.accept());
  await card.getByRole("button", { name: "Remove", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "No gallery items yet" }),
  ).toBeVisible();
});

test("video and film links map to the correct public galleries", async ({
  page,
}) => {
  const saved: any[] = [];
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ json: { user: admin } }),
  );
  await page.route("**/api/admin/content**", (route) => {
    if (route.request().method() === "POST") {
      saved.push({
        ...route.request().postDataJSON(),
        id: String(saved.length),
      });
      return route.fulfill({ status: 201, json: { id: String(saved.length) } });
    }
    return route.fulfill({ json: { items: saved } });
  });
  await page.goto("/admin/gallery/");
  await page.getByLabel("Gallery type").selectOption("video");
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Workshop recording");
  await page
    .getByRole("textbox", { name: "Video link", exact: true })
    .fill("http://example.org/video");
  await page.getByRole("button", { name: "Add gallery item" }).click();
  await expect(page.getByText(/Enter a valid HTTPS video link/)).toBeVisible();
  await page
    .getByRole("textbox", { name: "Video link", exact: true })
    .fill("https://www.youtube.com/watch?v=example");
  await page
    .getByLabel("Visibility", { exact: true })
    .selectOption("published");
  await page.getByRole("button", { name: "Add gallery item" }).click();
  await expect(page.locator(".admin-gallery-item")).toContainText(
    "Workshop recording",
  );
  expect(saved[0]).toMatchObject({
    kind: "video",
    category: "Videos",
    status: "published",
    data: { url: "https://www.youtube.com/watch?v=example" },
  });
  await page.getByLabel("Gallery type").selectOption("film");
  await expect(
    page.getByRole("link", { name: "View public gallery" }),
  ).toHaveAttribute("href", "/films/");
  await page
    .getByRole("textbox", { name: "Title", exact: true })
    .fill("Foundation film");
  await page
    .getByRole("textbox", { name: "Video link", exact: true })
    .fill("https://vimeo.com/123456");
  await page.getByRole("button", { name: "Add gallery item" }).click();
  await expect(page.locator(".admin-gallery-item")).toHaveCount(2);
  expect(saved[1]).toMatchObject({ kind: "video", category: "Films" });
});

test("gallery admin requires staff content access", async ({ page }) => {
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ json: { user: null } }),
  );
  await page.goto("/admin/gallery/");
  await expect(
    page.getByRole("link", { name: "Admin login", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Add gallery item" }),
  ).toHaveCount(0);
  await page.route("**/api/auth/me", (route) =>
    route.fulfill({ json: { user: { ...admin, permissions: ["products"] } } }),
  );
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "This section is not available for your account",
    }),
  ).toBeVisible();
});
