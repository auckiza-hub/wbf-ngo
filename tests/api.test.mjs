import { testEnvironment } from "./helpers/environment.mjs";
import test, { beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFile, readdir, mkdir } from "node:fs/promises";
import { build } from "esbuild";
import { createHmac } from "node:crypto";
import bcrypt from "bcryptjs";
await mkdir("outputs", { recursive: true });
await build({
  entryPoints: ["lib/server/api.ts"],
  outfile: "outputs/test-api.mjs",
  bundle: true,
  platform: "node",
  format: "esm",
  plugins: [testEnvironment("__WBF_TEST_ENV")],
});
const config = {
  VERCEL: "1",
  SETUP_TOKEN: "test-only-bootstrap-token-at-least-32-characters",
};
globalThis.__WBF_TEST_ENV = config;
const { handle } = await import("../outputs/test-api.mjs");
const migrations = (await readdir("tests/fixtures/sqlite"))
  .filter((x) => x.endsWith(".sql"))
  .sort();
const sql = (
  await Promise.all(migrations.map((x) => readFile("tests/fixtures/sqlite/" + x, "utf8")))
).join("\n");
let sqlite, objects;
class Statement {
  constructor(sql, args = []) {
    this.sql = sql;
    this.args = args;
  }
  bind(...args) {
    return new Statement(this.sql, args);
  }
  async first() {
    return sqlite.prepare(this.sql).get(...this.args) ?? null;
  }
  async all() {
    return { results: sqlite.prepare(this.sql).all(...this.args) };
  }
  async run() {
    const meta = sqlite.prepare(this.sql).run(...this.args);
    return { success: true, meta: { changes: Number(meta.changes) } };
  }
}
const db = {
  prepare(sql) {
    return new Statement(sql);
  },
  async batch(items) {
    sqlite.exec("BEGIN");
    try {
      const out = [];
      for (const s of items) out.push(await s.run());
      sqlite.exec("COMMIT");
      return out;
    } catch (e) {
      sqlite.exec("ROLLBACK");
      throw e;
    }
  },
};
beforeEach(() => {
  sqlite?.close();
  sqlite = new DatabaseSync(":memory:");
  sqlite.exec(sql);
  config.DB = db;
  config.RAZORPAY_TEST_ENABLED = "false";
  delete config.STORE_PAYMENTS_ENABLED;
  delete config.RESEND_API_KEY;
  objects = new Map();
  config.BUCKET = {
    put: async (k, b) => objects.set(k, b),
    get: async (k) => (objects.has(k) ? { body: objects.get(k) } : null),
    delete: async (k) => objects.delete(k),
    signDownload: async (k, filename) => objects.has(k)
      ? `https://test.supabase.co/storage/v1/object/sign/wbf-files/${k}?token=test${filename ? "&download=" + filename : ""}` : null,
  };
});
after(() => sqlite?.close());
const origin = "https://wbf.test";
async function request(
  path,
  { method = "GET", data, cookie, originValue = origin, headers = {} } = {},
) {
  const h = { origin: originValue, ...headers };
  if (cookie) h.cookie = cookie;
  if (data && !(data instanceof FormData))
    h["content-type"] = "application/json";
  const res = await handle(
    new Request(origin + "/api/" + path, {
      method,
      headers: h,
      ...(data
        ? { body: data instanceof FormData ? data : JSON.stringify(data) }
        : {}),
    }),
  );
  const type = res.headers.get("content-type") || "";
  return {
    status: res.status,
    data: type.includes("json") ? await res.json() : await res.text(),
    cookie: res.headers.get("set-cookie")?.split(";")[0],
    headers: res.headers,
  };
}
const pass = "A test password that is long!";
async function admin() {
  let r = await request("setup", {
    method: "POST",
    headers: { "x-setup-token": config.SETUP_TOKEN },
    data: { name: "Test Admin", email: "admin@example.test", password: pass },
  });
  assert.equal(r.status, 201);
  r = await request("auth/login", {
    method: "POST",
    data: { email: "admin@example.test", password: pass },
  });
  assert.equal(r.status, 200);
  return r.cookie;
}
async function member(email = "member@example.test", verified = true) {
  const r = await request("auth/register", {
    method: "POST",
    data: {
      name: "Test Member",
      registrationType: "internship",
      email,
      password: pass,
      consent: true,
      role: "admin",
    },
  });
  assert.equal(r.status, 201);
  // Provision an approved fixture for tests unrelated to registration review.
  // The real admin approval and credential generation are tested separately below.
  sqlite
    .prepare("UPDATE users SET active=1,verified=?,password=? WHERE email=?")
    .run(verified ? 1 : 0, await bcrypt.hash(pass, 12), email);
  sqlite
    .prepare(
      "UPDATE registration_requests SET status='approved' WHERE user_id=(SELECT id FROM users WHERE email=?)",
    )
    .run(email);
  assert.equal(r.cookie, undefined, "Signup must not create a login session");
  const login = await request("auth/login", {
    method: "POST",
    data: { email, password: pass, loginType: "student" },
  });
  assert.equal(login.status, 200);
  return login.cookie;
}
const application = {
  kind: "volunteer",
  name: "Test Applicant",
  email: "member@example.test",
  phone: "+91 9000000000",
  consent: true,
  data: {
    city: "Delhi",
    interests: ["Education & skills"],
    availability: "Weekends",
    skills: "Teaching",
  },
};

test("store photos populate fresh and existing products without overwriting staff edits", async () => {
  const initial = await request("public");
  const products = initial.data.content.filter((row) => row.kind === "product");
  assert.equal(products.length, 43);
  for (const product of products) {
    assert.match(product.image, /^\/images\/products\//);
    assert.equal(product.data.images[0], product.image);
    assert.ok(product.data.images.length >= 1 && product.data.images.length <= 4);
  }
  sqlite.prepare("DELETE FROM settings WHERE id='store-product-photos-v1'").run();
  sqlite.prepare("UPDATE content SET image='',data=json_remove(data,'$.images') WHERE kind='product'").run();
  sqlite.prepare("UPDATE content SET image='/media/staff-photo.png' WHERE id='product-69'").run();
  sqlite.prepare("UPDATE content SET data=json_set(data,'$.images',json(?)) WHERE id='product-68'")
    .run(JSON.stringify(["/media/staff-gallery.png"]));
  const before = sqlite.prepare("SELECT data FROM content WHERE id='product-67'").get();
  await request("public");
  assert.equal(sqlite.prepare("SELECT image FROM content WHERE id='product-69'").get().image, "/media/staff-photo.png");
  assert.deepEqual(JSON.parse(sqlite.prepare("SELECT data FROM content WHERE id='product-68'").get().data).images, ["/media/staff-gallery.png"]);
  const restored = sqlite.prepare("SELECT image,data FROM content WHERE id='product-67'").get();
  assert.match(restored.image, /crochet-sunglasses-mat-1/);
  const { images, ...rest } = JSON.parse(restored.data);
  assert.equal(images.length, 4);
  assert.deepEqual(rest, JSON.parse(before.data));
  sqlite.prepare("UPDATE content SET image='',data=json_remove(data,'$.images') WHERE id='product-67'").run();
  await request("public");
  assert.equal(sqlite.prepare("SELECT image FROM content WHERE id='product-67'").get().image, "");
});

test("public seed preserves the requested ten thematic areas in order and retains the SDG page", async () => {
  const r = await request("public");
  assert.equal(r.status, 200);
  assert.equal(r.data.content.filter((x) => x.kind === "program").length, 11);
  assert.equal(r.data.content.filter((x) => x.kind === "metric").length, 0);
  assert.equal(r.data.paymentsEnabled, false);
  assert.ok(r.data.content.some((x) => x.slug === "legal-aid-human-rights"));
  await request("public");
  assert.equal(
    sqlite.prepare("SELECT count(*) n FROM content WHERE kind='program'").get()
      .n,
    11,
  );
  const programs = r.data.content.filter((x) => x.kind === "program");
  assert.deepEqual(
    programs.slice(0, 10).map((x) => x.title),
    [
      "Educational Access & Advancement",
      "Skills & Upskilling",
      "Women Empowerment",
      "Entrepreneurship",
      "Healthcare",
      "Art, Culture & Heritage",
      "Environmental & Sustainability",
      "Disaster Response & Humanitarian Relief",
      "Legal Aid & Human Rights",
      "Sports",
    ],
  );
  assert.match(programs[2].body, /promoting self-help groups/);
  assert.match(programs[3].body, /business registration and formalisation/);
  assert.match(programs[4].body, /mental well-being/);
  assert.match(programs[5].body, /traditional knowledge/);
  assert.match(programs[6].body, /recycling and upcycling/);
  assert.match(programs[7].body, /coordination with relevant authorities/);
  assert.match(programs[8].body, /qualified legal professionals/);
  assert.match(programs[9].body, /persons with disabilities/);
  assert.equal(programs[10].slug, "sustainable-development-goals");
  const education = r.data.content.find((x) => x.slug === "education-skill");
  const skills = r.data.content.find((x) => x.slug === "skills-upskilling");
  assert.equal(education.title, "Educational Access & Advancement");
  assert.match(education.body, /promoting girls’ education/);
  assert.equal(skills.title, "Skills & Upskilling");
  assert.match(skills.body, /## Recognition of Prior Learning \(RPL\)/);
  assert.equal(
    skills.body.split("\n").filter((line) => line.startsWith("- ")).length,
    5,
  );
  sqlite
    .prepare("UPDATE content SET summary='Admin-edited summary' WHERE id=?")
    .run(skills.id);
  const again = await request("public");
  assert.equal(
    again.data.content.find((x) => x.id === skills.id).summary,
    "Admin-edited summary",
  );
});
test("bootstrap requires secret and is permanently single use", async () => {
  assert.equal(
    (await request("setup", { method: "POST", data: {} })).status,
    403,
  );
  await admin();
  assert.equal(
    (
      await request("setup", {
        method: "POST",
        headers: { "x-setup-token": config.SETUP_TOKEN },
        data: {},
      })
    ).status,
    409,
  );
});
test("registration hashes passwords and never accepts requested admin role", async () => {
  const cookie = await member();
  const row = sqlite
    .prepare("SELECT * FROM users WHERE email='member@example.test'")
    .get();
  assert.notEqual(row.password, pass);
  assert.equal(await bcrypt.compare(pass, row.password), true);
  const r = await request("auth/me", { cookie });
  assert.deepEqual(r.data.user.roles, ["student"]);
  assert.equal((await request("admin/users", { cookie })).status, 403);
  assert.equal(r.data.user.password, undefined);
});
test("admin user directory includes registered members and their latest successful sign-in", async () => {
  const staff = await admin();
  const memberCookie = await member("directory@example.test", false);
  let directory = await request("admin/users?q=directory%40example.test", {
    cookie: staff,
  });
  assert.equal(directory.status, 200);
  assert.equal(directory.data.total, 1);
  const registered = directory.data.items[0];
  assert.equal(registered.email, "directory@example.test");
  assert.equal(registered.verified, 0);
  assert.deepEqual(registered.roles, ["student"]);
  assert.ok(registered.created_at);
  assert.ok(registered.last_login_at);
  assert.equal(registered.password, undefined);
  // Make the previous login older so only successful sign-in replaces it.
  sqlite
    .prepare(
      "UPDATE audit_logs SET created_at='2020-01-01T00:00:00.000Z' WHERE user_id=? AND action='auth.login'",
    )
    .run(registered.id);
  const rejected = await request("auth/login", {
    method: "POST",
    data: { email: registered.email, password: "incorrect password" },
  });
  assert.equal(rejected.status, 401);
  directory = await request("admin/users/" + registered.id, { cookie: staff });
  assert.equal(
    directory.data.items[0].last_login_at,
    "2020-01-01T00:00:00.000Z",
  );
  const signedIn = await request("auth/login", {
    method: "POST",
    data: { email: registered.email, password: pass },
  });
  assert.equal(signedIn.status, 200);
  directory = await request("admin/users/" + registered.id, { cookie: staff });
  assert.ok(directory.data.items[0].last_login_at > "2020-01-01T00:00:00.000Z");
  assert.equal(directory.data.items[0].password, undefined);
  assert.equal(
    (await request("admin/users", { cookie: memberCookie })).status,
    403,
  );
  assert.equal((await request("admin/users")).status, 401);
});
test("rejects invalid registration types, invalid emails, missing consent and duplicate accounts", async () => {
  for (const data of [
    { name: "A", email: "bad", password: pass, consent: true },
    { name: "A", email: "a@b.test", registrationType: "admin", consent: true },
    { name: "A", email: "a@b.test", password: pass, consent: false },
  ])
    assert.equal(
      (await request("auth/register", { method: "POST", data })).status,
      400,
    );
  await member();
  assert.equal(
    (
      await request("auth/register", {
        method: "POST",
        data: {
          name: "A",
          email: "member@example.test",
          registrationType: "internship",
          password: pass,
          consent: true,
        },
      })
    ).status,
    409,
  );
});
test("sessions are HttpOnly, expire, and logout revokes access", async () => {
  const cookie = await member();
  const login = await request("auth/login", {
    method: "POST",
    data: { email: "member@example.test", password: pass },
  });
  assert.match(login.headers.get("set-cookie"), /HttpOnly/);
  assert.match(login.headers.get("set-cookie"), /Secure/);
  assert.equal((await request("profile", { cookie })).status, 200);
  await request("auth/logout", { method: "POST", data: {}, cookie });
  assert.equal((await request("profile", { cookie })).status, 401);
  sqlite.prepare("UPDATE sessions SET expires_at='2000-01-01'").run();
  assert.equal(
    (await request("profile", { cookie: login.cookie })).status,
    401,
  );
});
test("CSRF origin and unauthenticated admin protections apply", async () => {
  assert.equal(
    (
      await request("contact", {
        method: "POST",
        originValue: "https://evil.test",
        data: {
          name: "A",
          email: "a@b.test",
          subject: "Test",
          message: "Test",
        },
      })
    ).status,
    403,
  );
  for (const path of [
    "admin/users",
    "admin/donations",
    "admin/applications",
    "admin/inbox",
    "admin/settings",
    "admin/media",
    "admin/audit",
  ])
    assert.equal((await request(path)).status, 401);
});
test("verification token is single use and missing delivery is queued, never falsely sent", async () => {
  const cookie = await member("member@example.test", false);
  await request("auth/resend", { method: "POST", cookie, data: {} });
  assert.equal(
    (
      await request("applications", {
        method: "POST",
        cookie,
        data: application,
      })
    ).status,
    403,
  );
  const mail = sqlite
    .prepare(
      "SELECT * FROM notifications WHERE subject='Verify your WBF account'",
    )
    .get();
  assert.equal(mail.status, "queued");
  const token = mail.body.match(/token=([a-f0-9]+)/)[1];
  assert.equal(
    (await request("auth/verify", { method: "POST", data: { token } })).status,
    200,
  );
  assert.equal(
    (await request("auth/verify", { method: "POST", data: { token } })).status,
    400,
  );
  assert.equal((await request("auth/me", { cookie })).data.user.verified, 1);
});
test("password reset revokes all sessions and rejects reuse", async () => {
  const cookie = await member();
  await request("auth/forgot", {
    method: "POST",
    data: { email: "member@example.test" },
  });
  const mail = sqlite
    .prepare(
      "SELECT body FROM notifications WHERE subject='Reset your WBF password'",
    )
    .get();
  const token = mail.body.match(/token=([a-f0-9]+)/)[1];
  assert.equal(
    (
      await request("auth/reset", {
        method: "POST",
        data: { token, password: pass + "new" },
      })
    ).status,
    200,
  );
  assert.equal((await request("profile", { cookie })).status, 401);
  assert.equal(
    (
      await request("auth/reset", {
        method: "POST",
        data: { token, password: pass },
      })
    ).status,
    400,
  );
});
test("application validation, persistence, deduplication, review and history", async () => {
  const staff = await admin(),
    cookie = await member();
  assert.equal(
    (
      await request("applications", {
        method: "POST",
        cookie,
        data: { ...application, data: {} },
      })
    ).status,
    400,
  );
  const r = await request("applications", {
    method: "POST",
    cookie,
    data: application,
  });
  assert.equal(r.status, 201);
  const duplicate = await request("applications", {
    method: "POST",
    cookie,
    data: application,
  });
  assert.equal(duplicate.data.reference, r.data.reference);
  assert.equal(duplicate.data.duplicate, true);
  const a = (await request("admin/applications", { cookie: staff })).data
    .items[0];
  assert.equal(
    (
      await request("admin/applications/" + a.id, {
        method: "PATCH",
        cookie: staff,
        data: {
          status: "approved",
          notes: "Internal private note",
          message: "Welcome to the team",
        },
      })
    ).status,
    200,
  );
  const profile = (await request("profile", { cookie })).data;
  assert.equal(profile.applications[0].status, "approved");
  assert.equal(profile.applications[0].notes, undefined);
  assert.equal(profile.history.length, 2);
  assert.equal(profile.history[0].message, "Welcome to the team");
});
test("members cannot access or withdraw another member’s application", async () => {
  const a = await member("one@example.test"),
    b = await member("two@example.test");
  await request("applications", {
    method: "POST",
    cookie: a,
    data: { ...application, email: "one@example.test" },
  });
  const row = sqlite.prepare("SELECT id FROM applications").get();
  assert.equal(
    (
      await request("applications/" + row.id, {
        method: "PATCH",
        cookie: b,
        data: {},
      })
    ).status,
    404,
  );
  assert.equal(
    (await request("profile", { cookie: b })).data.applications.length,
    0,
  );
});
test("admin permissions restrict content editors and deactivation revokes access", async () => {
  const staff = await admin();
  const created = await request("admin/users", {
    method: "POST",
    cookie: staff,
    data: {
      name: "Editor",
      email: "editor@example.test",
      password: pass,
      role: "editor",
    },
  });
  assert.equal(created.status, 201);
  const editor = (
    await request("auth/login", {
      method: "POST",
      data: {
        employeeId: created.data.employeeId,
        loginType: "employee",
        password: pass,
      },
    })
  ).cookie;
  assert.equal(
    (await request("admin/content", { cookie: editor })).status,
    200,
  );
  assert.equal(
    (await request("admin/donations", { cookie: editor })).status,
    403,
  );
  assert.equal((await request("admin/users", { cookie: editor })).status, 403);
});
test("CMS drafts stay private, publishing appears publicly, revisions are retained", async () => {
  const cookie = await admin();
  const draft = {
    kind: "post",
    slug: "test-story",
    title: "A test story",
    summary: "Summary",
    body: "Safe text <script>not HTML</script>",
    status: "draft",
    data: {},
  };
  const c = await request("admin/content", {
    method: "POST",
    cookie,
    data: draft,
  });
  assert.equal(c.status, 201);
  assert.equal(
    (await request("public")).data.content.some((x) => x.slug === "test-story"),
    false,
  );
  await request("admin/content/" + c.data.id, {
    method: "PATCH",
    cookie,
    data: { ...draft, status: "published" },
  });
  assert.equal(
    (await request("public")).data.content.some((x) => x.slug === "test-story"),
    true,
  );
  assert.equal(
    sqlite
      .prepare("SELECT count(*) n FROM content_revisions WHERE content_id=?")
      .get(c.data.id).n,
    1,
  );
  await request("admin/content/" + c.data.id, {
    method: "DELETE",
    cookie,
    data: {},
  });
  assert.equal(
    (await request("public")).data.content.some((x) => x.slug === "test-story"),
    false,
  );
});
test("published impact metrics require source and reporting period; unsafe URLs rejected", async () => {
  const cookie = await admin();
  const metric = {
    kind: "metric",
    slug: "test-metric",
    title: "Test",
    status: "published",
    data: { value: "500" },
  };
  assert.equal(
    (await request("admin/content", { method: "POST", cookie, data: metric }))
      .status,
    400,
  );
  assert.equal(
    (
      await request("admin/content", {
        method: "POST",
        cookie,
        data: {
          ...metric,
          source: "javascript:alert(1)",
          data: { value: "500", period: "2026" },
        },
      })
    ).status,
    400,
  );
});
test("contact messages persist, validate, reject bots and remain staff-only", async () => {
  const payload = {
    name: "Test Contact",
    email: "contact@example.test",
    subject: "Hello",
    message: "Please contact me.",
  };
  assert.equal(
    (
      await request("contact", {
        method: "POST",
        data: { ...payload, website: "spam" },
      })
    ).status,
    400,
  );
  assert.equal(
    (await request("contact", { method: "POST", data: payload })).status,
    201,
  );
  assert.equal(sqlite.prepare("SELECT count(*) n FROM contacts").get().n, 1);
  const cookie = await member();
  assert.equal((await request("admin/inbox", { cookie })).status, 403);
});
function partnershipForm() {
  const form = new FormData();
  for (const [key, value] of Object.entries({
    name: "Partner Contact", email: "partner@example.test", organization: "Community Partners",
    organizationWebsite: "https://example.org", location: "Patna, Bihar, India", phone: "+91 98765 43210",
    partnerType: "Corporate / CSR Partner", focus: "Education & Digital Literacy",
    model: "Funding / CSR Support", message: "We would like to support community learning.", consent: "yes",
  })) form.set(key, value);
  return form;
}

test("partner applications persist full details and restrict document downloads to inbox staff", async () => {
  const form = partnershipForm();
  form.append("documents", new File(["%PDF-1.4\nTest proposal"], "proposal.pdf", { type: "application/pdf" }));
  const response = await request("partnerships", { method: "POST", data: form });
  assert.equal(response.status, 201);
  assert.match(response.data.reference, /^[A-F0-9]{8}$/);
  const contact = sqlite.prepare("SELECT * FROM contacts").get();
  for (const text of ["Community Partners", "Corporate / CSR Partner", "https://example.org", "Patna, Bihar, India", "Funding / CSR Support", "Education & Digital Literacy", "Privacy policy and terms: Accepted"])
    assert.ok(contact.message.includes(text));
  assert.equal(objects.size, 1);
  const path = `partner-documents/${contact.id}/0.pdf`;
  assert.equal((await request(path)).status, 401);
  const memberCookie = await member();
  assert.equal((await request(path, { cookie: memberCookie })).status, 403);
  const cookie = await admin();
  const download = await request(path, { cookie });
  assert.equal(download.status, 302);
  assert.match(download.headers.get("location"), /download=partner-document-0.pdf/);
  assert.equal(download.headers.get("cache-control"), "private, no-store");
  assert.match(new TextDecoder().decode(objects.get(path)), /%PDF-1.4/);
  assert.equal((await request(`partner-documents/${contact.id}/1.pdf`, { cookie })).status, 404);
});

test("partner applications reject invalid choices, missing consent, bots and disguised attachments", async () => {
  for (const [key, value] of [["partnerType", "Invalid"], ["consent", ""], ["website", "bot"]]) {
    const form = partnershipForm();
    form.set(key, value);
    assert.equal((await request("partnerships", { method: "POST", data: form })).status, 400);
  }
  const badFile = partnershipForm();
  badFile.append("documents", new File(["<html>not a PDF</html>"], "fake.pdf", { type: "application/pdf" }));
  assert.equal((await request("partnerships", { method: "POST", data: badFile })).status, 400);
  assert.equal(objects.size, 0);
  assert.equal(sqlite.prepare("SELECT count(*) n FROM contacts").get().n, 0);
});

test("partner applications limit upload count and request size and accept applications without attachments", async () => {
  const tooMany = partnershipForm();
  for (let index = 0; index < 4; index++) tooMany.append("documents", new File(["%PDF-1.4"], `test-${index}.pdf`, { type: "application/pdf" }));
  assert.equal((await request("partnerships", { method: "POST", data: tooMany })).status, 400);
  assert.equal((await request("partnerships", { method: "POST", data: partnershipForm(), headers: { "content-length": String(11 * 1024 * 1024) } })).status, 413);
  const oversize = partnershipForm();
  oversize.append("documents", new File([new Uint8Array(11 * 1024 * 1024)], "large.pdf", { type: "application/pdf" }));
  assert.equal((await request("partnerships", { method: "POST", data: oversize })).status, 413);
  assert.equal((await request("partnerships", { method: "POST", data: partnershipForm() })).status, 201);
  assert.equal(sqlite.prepare("SELECT count(*) n FROM contacts").get().n, 1);
  assert.equal(objects.size, 0);
});

test("SQL injection cannot bypass authentication and searches are parameterized", async () => {
  await member();
  assert.equal(
    (
      await request("auth/login", {
        method: "POST",
        data: { email: "x' OR 1=1--@x.test", password: pass },
      })
    ).status,
    400,
  );
  const cookie = await admin();
  const r = await request(
    "admin/users?q=" + encodeURIComponent("' OR 1=1 --"),
    { cookie },
  );
  assert.equal(r.status, 200);
  assert.equal(r.data.items.length, 0);
});
test("media enforces format signatures, size and private access", async () => {
  const cookie = await admin();
  const bad = new FormData();
  bad.append(
    "file",
    new File(["<script>bad</script>"], "bad.jpg", { type: "image/jpeg" }),
  );
  bad.append("alt", "Test");
  assert.equal(
    (await request("media", { method: "POST", cookie, data: bad })).status,
    400,
  );
  const good = new FormData();
  good.append(
    "file",
    new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], "test.png", {
      type: "image/png",
    }),
  );
  good.append("alt", "A test image");
  good.append("visibility", "private");
  const r = await request("media", { method: "POST", cookie, data: good });
  assert.equal(r.status, 201);
  assert.equal((await request("media/" + r.data.id)).status, 401);
  assert.equal((await request("media/" + r.data.id, { cookie })).status, 302);
});
test("PDF preview opens inline while downloads and private-file access remain protected", async () => {
  const cookie = await admin();
  for (const visibility of ["public", "private"]) {
    const form = new FormData();
    form.set("file", new File(["%PDF-1.4\nPreview test"], "preview.pdf", { type: "application/pdf" }));
    form.set("visibility", visibility);
    form.set("alt", "Preview test");
    const upload = await request("media", { method: "POST", cookie, data: form });
    assert.equal(upload.status, 201);
    const path = "media/" + upload.data.id;
    const download = await request(path, { cookie });
    assert.match(download.headers.get("location"), /download=/);
    const preview = await request(path + "?preview=1", { cookie });
    assert.equal(preview.status, 302);
    assert.equal(new URL(preview.headers.get("location")).searchParams.has("download"), false);
    assert.equal((await request(path + "?preview=1")).status, visibility === "private" ? 401 : 302);
    assert.equal(preview.headers.get("cache-control"), "private, no-store");
    assert.match((await request(path + "?preview=0", { cookie })).headers.get("location"), /download=/);
  }
  assert.equal((await request("media/00000000-0000-0000-0000-000000000000?preview=1")).status, 404);
});

test("Downloads requires admin-managed public uploads and protects publish, hide and remove actions", async () => {
  const cookie = await admin();
  const created = await request("admin/users", { method: "POST", cookie, data: {
    name: "Download Editor", email: "downloads-editor@example.test", password: pass, role: "editor",
  } });
  const editor = (await request("auth/login", { method: "POST", data: {
    employeeId: created.data.employeeId, loginType: "employee", password: pass,
  } })).cookie;
  const form = new FormData();
  form.set("file", new File(["%PDF-1.4\nTest report"], "report.pdf", { type: "application/pdf" }));
  form.set("alt", "Annual report");
  const upload = await request("media", { method: "POST", cookie, data: form });
  assert.equal(upload.status, 201);
  const record = { kind: "document", slug: "admin-uploaded-report", title: "Annual report", status: "draft", data: {
    adminDownload: true, url: upload.data.url, downloadCategory: "reports",
  } };
  assert.equal((await request("admin/content", { method: "POST", cookie: editor, data: record })).status, 403);
  assert.equal((await request("admin/content", { method: "POST", cookie, data: { ...record, data: { ...record.data, url: "https://example.org/unuploaded.pdf" } } })).status, 400);
  const result = await request("admin/content", { method: "POST", cookie, data: record });
  assert.equal(result.status, 201);
  const path = "admin/content/" + result.data.id;
  let publicItems = (await request("public")).data.content;
  assert.ok(!publicItems.some(item => item.id === result.data.id));
  assert.equal((await request(path, { method: "PATCH", cookie: editor, data: { ...record, status: "published", data: { ...record.data, adminDownload: false } } })).status, 403);
  assert.equal((await request(path, { method: "DELETE", cookie: editor })).status, 403);
  assert.equal((await request(path, { method: "PATCH", cookie, data: { ...record, status: "published" } })).status, 200);
  publicItems = (await request("public")).data.content;
  const download = publicItems.find(item => item.id === result.data.id);
  assert.equal(download.data.adminDownload, true);
  assert.equal(download.data.fileType, "PDF");
  assert.equal((await request(upload.data.url.replace("/api/", ""))).status, 302);
  assert.equal((await request(path, { method: "PATCH", cookie, data: record })).status, 200);
  assert.ok(!(await request("public")).data.content.some(item => item.id === result.data.id));
  assert.equal((await request(path, { method: "DELETE", cookie })).status, 200);
  assert.equal(sqlite.prepare("SELECT status FROM content WHERE id=?").get(result.data.id).status, "archived");
});

test("payments fail closed without credentials; pending records have no receipt", async () => {
  const cookie = await member();
  assert.equal(
    (
      await request("donations/order", {
        method: "POST",
        cookie,
        data: { amount: 50000 },
      })
    ).status,
    503,
  );
  assert.equal(sqlite.prepare("SELECT count(*) n FROM receipts").get().n, 0);
  assert.equal(
    (await request("payments/webhook", { method: "POST", data: {} })).status,
    503,
  );
});
async function paymentFixture() {
  await request("public");
  const id = "payment-user";
  sqlite
    .prepare(
      "INSERT INTO users(id,name,email,password,created_at) VALUES(?,?,?,?,?)",
    )
    .run(
      id,
      "Test Donor",
      "donor@example.test",
      "unused",
      new Date().toISOString(),
    );
  sqlite
    .prepare(
      "INSERT INTO donations(id,user_id,name,email,amount,purpose,dedupe,created_at) VALUES('donation-test',?,'Donor','donor@example.test',50000,'Education','dedupe',?)",
    )
    .run(id, new Date().toISOString());
  sqlite
    .prepare(
      "INSERT INTO payment_orders(id,donation_id,provider_id,amount,currency,created_at) VALUES('order-local','donation-test','order_test',50000,'INR',?)",
    )
    .run(new Date().toISOString());
  config.RAZORPAY_TEST_ENABLED = "true";
  config.RAZORPAY_KEY_ID = "rzp_test_FAKE";
  config.RAZORPAY_KEY_SECRET = "fake-test-secret";
  config.RAZORPAY_WEBHOOK_SECRET = "fake-webhook-secret";
}
async function webhook(event, id = "event-test", signature) {
  const raw = JSON.stringify(event),
    sig =
      signature ??
      createHmac("sha256", config.RAZORPAY_WEBHOOK_SECRET)
        .update(raw)
        .digest("hex");
  return request("payments/webhook", {
    method: "POST",
    originValue: "https://api.razorpay.com",
    headers: { "x-razorpay-event-id": id, "x-razorpay-signature": sig },
    data: event,
  });
}
const captured = {
  event: "payment.captured",
  payload: {
    payment: {
      entity: {
        id: "pay_test",
        order_id: "order_test",
        amount: 50000,
        currency: "INR",
        status: "captured",
      },
    },
  },
};
test("signed captured webhook is idempotent and produces one receipt/transaction", async () => {
  await paymentFixture();
  assert.equal((await webhook(captured)).status, 200);
  assert.equal((await webhook(captured)).data.duplicate, true);
  assert.equal((await webhook(captured, "event-second-id")).status, 200);
  assert.equal(
    sqlite.prepare("SELECT count(*) n FROM payment_transactions").get().n,
    1,
  );
  assert.equal(sqlite.prepare("SELECT count(*) n FROM receipts").get().n, 1);
  assert.equal(
    sqlite.prepare("SELECT status FROM donations").get().status,
    "paid",
  );
});
test("invalid webhook signatures and amount mismatches cannot mark donations paid", async () => {
  await paymentFixture();
  assert.equal((await webhook(captured, "bad-signature", "bad")).status, 401);
  const mismatch = structuredClone(captured);
  mismatch.payload.payment.entity.amount = 1;
  assert.equal((await webhook(mismatch, "wrong-amount")).status, 400);
  assert.equal(
    sqlite.prepare("SELECT status FROM donations").get().status,
    "pending",
  );
  assert.equal(sqlite.prepare("SELECT count(*) n FROM receipts").get().n, 0);
});
test("payment failure after a captured payment cannot downgrade paid status", async () => {
  await paymentFixture();
  await webhook(captured);
  await webhook(
    { event: "payment.failed", payload: captured.payload },
    "late-failure",
  );
  assert.equal(
    sqlite.prepare("SELECT status FROM donations").get().status,
    "paid",
  );
});
test("receipts require owner or finance permission and actual paid state", async () => {
  const cookie = await member();
  await paymentFixture();
  await webhook(captured);
  const receipt = sqlite.prepare("SELECT id FROM receipts").get();
  assert.equal(
    (await request("receipts/" + receipt.id, { cookie })).status,
    404,
  );
  const staff = await admin();
  assert.equal(
    (await request("receipts/" + receipt.id, { cookie: staff })).status,
    200,
  );
  sqlite.prepare("UPDATE donations SET status='refunded'").run();
  assert.equal(
    (await request("receipts/" + receipt.id, { cookie: staff })).status,
    409,
  );
});
test("CSV exports neutralize spreadsheet formulas", async () => {
  const cookie = await admin();
  await request("contact", {
    method: "POST",
    data: {
      name: '=HYPERLINK("evil")',
      email: "test@example.test",
      subject: "Test",
      message: "Test",
    },
  });
  const r = await request("admin/inbox?export=csv", { cookie });
  assert.equal(r.status, 200);
  assert.match(r.data, /"'=HYPERLINK/);
});
test("login rate limiting is enforced after repeated failures", async () => {
  await member();
  let r;
  for (let i = 0; i < 9; i++)
    r = await request("auth/login", {
      method: "POST",
      data: { email: "member@example.test", password: "wrong" },
    });
  assert.equal(r.status, 429);
});

test("structured page sections preserve order and hidden text is excluded from public responses", async () => {
  const cookie = await admin();
  const draft = {
    kind: "page",
    slug: "test-page",
    title: "Test page",
    status: "published",
    data: {
      sections: [
        {
          id: "first",
          type: "text",
          title: "Visible first",
          body: "Public text",
          visible: true,
        },
        {
          id: "secret",
          type: "text",
          title: "Internal draft",
          body: "Not ready to publish",
          visible: false,
        },
        {
          id: "last",
          type: "text",
          title: "Visible last",
          body: "Public last",
          visible: true,
        },
      ],
    },
  };
  const r = await request("admin/content", {
    method: "POST",
    cookie,
    data: draft,
  });
  assert.equal(r.status, 201);
  const page = (await request("public")).data.content.find(
    (x) => x.slug === "test-page",
  );
  assert.deepEqual(
    page.data.sections.map((x) => x.id),
    ["first", "last"],
  );
  assert.equal(
    (await request("admin/content/" + r.data.id, { cookie })).data.item.data
      .sections.length,
    3,
  );
  const bad = {
    ...draft,
    slug: "unsafe-section",
    data: {
      sections: [
        {
          id: "bad",
          type: "callout",
          title: "Unsafe",
          body: "Example",
          visible: true,
          link: "javascript:alert(1)",
        },
      ],
    },
  };
  assert.equal(
    (await request("admin/content", { method: "POST", cookie, data: bad }))
      .status,
    400,
  );
});
test("applications must use their verified account email and correct opportunity type", async () => {
  const cookie = await member();
  assert.equal(
    (
      await request("applications", {
        method: "POST",
        cookie,
        data: { ...application, email: "someone-else@example.test" },
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await request("applications", {
        method: "POST",
        cookie,
        data: {
          ...application,
          kind: "job",
          contentId: "program-education-skill",
        },
      })
    ).status,
    400,
  );
});

test("navigation edits are permission checked and reject unsafe destinations", async () => {
  const staff = await admin(),
    cookie = await member();
  assert.equal(
    (
      await request("admin/settings", {
        method: "PATCH",
        cookie,
        data: { navigation: [] },
      })
    ).status,
    403,
  );
  const navigation = [
    { label: "Home", href: "/", visible: true },
    { label: "Our work", href: "/our-work/", visible: true },
  ];
  assert.equal(
    (
      await request("admin/settings", {
        method: "PATCH",
        cookie: staff,
        data: { navigation, footerText: "Approved footer copy" },
      })
    ).status,
    200,
  );
  const settings = (await request("public")).data.organization;
  assert.equal(settings.navigation.length, 2);
  assert.equal(settings.footerText, "Approved footer copy");
  assert.equal(
    (
      await request("admin/settings", {
        method: "PATCH",
        cookie: staff,
        data: {
          navigation: [
            { label: "Bad", href: "javascript:alert(1)", visible: true },
          ],
        },
      })
    ).status,
    400,
  );
});

test("server orders and checkout verification use provider capture state, not browser success", async () => {
  const cookie = await member();
  config.RAZORPAY_TEST_ENABLED = "true";
  config.RAZORPAY_KEY_ID = "rzp_test_FAKE";
  config.RAZORPAY_KEY_SECRET = "fake-test-secret";
  config.RAZORPAY_WEBHOOK_SECRET = "fake-webhook-secret";
  const original = globalThis.fetch;
  let captured = false,
    orders = 0;
  globalThis.fetch = async (url, options) => {
    assert.ok(String(url).startsWith("https://api.razorpay.com/v1/"));
    if (String(url).endsWith("/orders")) {
      orders++;
      const sent = JSON.parse(options.body);
      assert.equal(sent.amount, 50000);
      assert.equal(sent.currency, "INR");
      return Response.json({
        id: "order_mock",
        amount: 50000,
        currency: "INR",
      });
    }
    return Response.json({
      id: "pay_mock",
      order_id: "order_mock",
      amount: 50000,
      currency: "INR",
      status: captured ? "captured" : "authorized",
    });
  };
  try {
    const payload = {
      amount: 50000,
      name: "Test Donor",
      email: "member@example.test",
      purpose: "Education",
      idempotencyKey: "stable-test-key",
    };
    const r = await request("donations/order", {
      method: "POST",
      cookie,
      data: payload,
    });
    assert.equal(r.status, 200);
    assert.equal(r.data.order.provider_id, "order_mock");
    await request("donations/order", { method: "POST", cookie, data: payload });
    assert.equal(orders, 1);
    const verify = {
      razorpay_order_id: "order_mock",
      razorpay_payment_id: "pay_mock",
      razorpay_signature: createHmac("sha256", config.RAZORPAY_KEY_SECRET)
        .update("order_mock|pay_mock")
        .digest("hex"),
    };
    assert.equal(
      (
        await request("donations/verify", {
          method: "POST",
          cookie,
          data: verify,
        })
      ).status,
      400,
    );
    assert.equal(
      sqlite.prepare("SELECT status FROM donations").get().status,
      "pending",
    );
    captured = true;
    assert.equal(
      (
        await request("donations/verify", {
          method: "POST",
          cookie,
          data: verify,
        })
      ).status,
      200,
    );
    assert.equal(sqlite.prepare("SELECT count(*) n FROM receipts").get().n, 1);
  } finally {
    globalThis.fetch = original;
  }
});

test("store employees manage only products; admins create and revoke their accounts", async () => {
  const adminCookie = await admin();
  let r = await request("admin/users", {
    method: "POST",
    cookie: adminCookie,
    data: {
      name: "Store Employee",
      email: "store@example.test",
      password: pass,
      role: "store_employee",
    },
  });
  assert.equal(r.status, 201);
  const employeeId = r.data.id;
  r = await request("auth/login", {
    method: "POST",
    data: {
      employeeId: sqlite
        .prepare(
          "SELECT employee_id FROM users WHERE email='store@example.test'",
        )
        .get().employee_id,
      password: pass,
      loginType: "employee",
    },
  });
  assert.equal(r.status, 200);
  const employeeCookie = r.cookie;
  r = await request("auth/me", { cookie: employeeCookie });
  assert.deepEqual(r.data.user.permissions, ["products"]);
  for (const section of [
    "content",
    "users",
    "donations",
    "store",
    "settings",
    "media",
    "applications",
    "audit",
  ]) {
    assert.equal(
      (await request("admin/" + section, { cookie: employeeCookie })).status,
      403,
      section,
    );
  }
  const product = {
    kind: "product",
    slug: "test-handcrafted-bag",
    title: "Handcrafted bag",
    summary: "Handmade cotton bag",
    body: "Details",
    image: "/images/education.jpg",
    category: "Bags",
    status: "published",
    data: { price: 12500, stock: 3 },
  };
  r = await request("admin/products", {
    method: "POST",
    cookie: employeeCookie,
    data: product,
  });
  assert.equal(r.status, 201);
  const id = r.data.id;
  assert.ok((await request("public")).data.content.some((p) => p.id === id));
  assert.ok(
    (
      await request("admin/products", { cookie: employeeCookie })
    ).data.items.every((p) => p.kind === "product"),
  );
  r = await request("admin/products/" + id, {
    method: "PATCH",
    cookie: employeeCookie,
    data: { ...product, title: "Updated bag" },
  });
  assert.equal(r.status, 200);
  assert.equal(
    (
      await request("admin/products", {
        method: "POST",
        cookie: employeeCookie,
        data: { ...product, kind: "page", slug: "bad-page" },
      })
    ).status,
    403,
  );
  const program = (await request("public")).data.content.find(
    (p) => p.kind === "program",
  );
  for (const method of ["GET", "PATCH", "DELETE"])
    assert.equal(
      (
        await request("admin/products/" + program.id, {
          method,
          cookie: employeeCookie,
          data: method === "PATCH" ? product : undefined,
        })
      ).status,
      404,
    );
  assert.equal(
    (
      await request("admin/users", {
        method: "POST",
        cookie: employeeCookie,
        data: {
          name: "Escalation",
          email: "bad@example.test",
          password: pass,
          role: "admin",
        },
      })
    ).status,
    403,
  );
  assert.equal(
    (
      await request("admin/settings", {
        method: "PATCH",
        cookie: adminCookie,
        data: { role: "store_employee", permissions: ["products", "users"] },
      })
    ).status,
    400,
  );
  r = await request("admin/products/" + id, {
    method: "DELETE",
    cookie: employeeCookie,
  });
  assert.equal(r.status, 200);
  assert.ok(!(await request("public")).data.content.some((p) => p.id === id));
  r = await request("admin/users/" + employeeId, {
    method: "PATCH",
    cookie: adminCookie,
    data: { role: "store_employee", active: false, verified: true },
  });
  assert.equal(r.status, 200);
  assert.equal(
    (await request("admin/products", { cookie: employeeCookie })).status,
    401,
  );
});

test("admins create scoped employees, employee directory excludes members, and inactive access is revoked", async () => {
  const adminCookie = await admin();
  await member("community@example.test");
  const roles = {
    store_employee: ["products"],
    editor: ["content", "media"],
    staff: ["applications", "inbox"],
    donation_manager: ["donations"],
    volunteer_manager: ["applications"],
  };
  for (const [role, permissions] of Object.entries(roles)) {
    const created = await request("admin/users", {
      method: "POST",
      cookie: adminCookie,
      data: {
        name: "Employee " + role,
        email: role + "@example.test",
        password: pass,
        role,
      },
    });
    assert.equal(created.status, 201);
    const login = await request("auth/login", {
      method: "POST",
      data: {
        employeeId: created.data.employeeId,
        password: pass,
        loginType: "employee",
      },
    });
    assert.equal(login.status, 200);
    const me = await request("auth/me", { cookie: login.cookie });
    assert.deepEqual(me.data.user.permissions.sort(), [...permissions].sort());
    assert.equal(
      (await request("admin/settings", { cookie: login.cookie })).status,
      403,
    );
    assert.equal(
      (await request("admin/users", { cookie: login.cookie })).status,
      403,
    );
    const overview = await request("admin/overview", { cookie: login.cookie });
    if (role === "store_employee") {
      assert.ok(overview.data.products);
      assert.equal(overview.data.recentDonations, undefined);
    }
    const deactivated = await request("admin/users/" + created.data.id, {
      method: "PATCH",
      cookie: adminCookie,
      data: { role, active: false, verified: true },
    });
    assert.equal(deactivated.status, 200);
    assert.equal(
      (await request("auth/me", { cookie: login.cookie })).data.user,
      null,
    );
  }
  const directory = await request("admin/users?staff=1", {
    cookie: adminCookie,
  });
  assert.equal(directory.data.total, 5);
  assert.ok(
    directory.data.items.every(
      (employee) =>
        !employee.roles.includes("member") && !employee.roles.includes("admin"),
    ),
  );
  assert.ok(
    directory.data.items.every((employee) => employee.password === undefined),
  );
  for (const role of ["admin", "member", "invalid"])
    assert.equal(
      (
        await request("admin/users", {
          method: "POST",
          cookie: adminCookie,
          data: {
            name: "Invalid Employee",
            email: role + "@bad.test",
            password: pass,
            role,
          },
        })
      ).status,
      400,
    );
});

test("product validation, public stock limits and employee upload restrictions", async () => {
  const adminCookie = await admin();
  await request("admin/users", {
    method: "POST",
    cookie: adminCookie,
    data: {
      name: "Store",
      email: "store@example.test",
      password: pass,
      role: "store_employee",
    },
  });
  const employeeCookie = (
    await request("auth/login", {
      method: "POST",
      data: {
        employeeId: sqlite
          .prepare(
            "SELECT employee_id FROM users WHERE email='store@example.test'",
          )
          .get().employee_id,
        password: pass,
        loginType: "employee",
      },
    })
  ).cookie;
  const product = {
    kind: "product",
    slug: "stock-test",
    title: "Stock test",
    summary: "A real product",
    image: "/images/education.jpg",
    status: "published",
    data: { price: 10000, stock: 2 },
  };
  for (const data of [
    { ...product.data, price: -10 },
    { ...product.data, salePrice: 20000 },
    { ...product.data, stock: -1 },
  ])
    assert.equal(
      (
        await request("admin/products", {
          method: "POST",
          cookie: employeeCookie,
          data: { ...product, data },
        })
      ).status,
      400,
    );
  assert.equal(
    (
      await request("admin/products", {
        method: "POST",
        cookie: employeeCookie,
        data: { ...product, image: "" },
      })
    ).status,
    400,
  );
  const id = (
    await request("admin/products", {
      method: "POST",
      cookie: employeeCookie,
      data: product,
    })
  ).data.id;
  config.STORE_PAYMENTS_ENABLED = "true";
  config.RAZORPAY_KEY_ID = "rzp_test_stock";
  config.RAZORPAY_KEY_SECRET = "stock-test";
  config.RAZORPAY_WEBHOOK_SECRET = "stock-webhook";
  assert.equal(
    (
      await request("store/checkout", {
        method: "POST",
        cookie: employeeCookie,
        data: {
          shippingAddress,
          idempotencyKey: "invalid-delivery-stock",
          items: [{ id, quantity: 3 }],
        },
      })
    ).status,
    400,
  );
  const image = new FormData();
  image.set(
    "file",
    new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], "photo.png", {
      type: "image/png",
    }),
  );
  image.set("alt", "Product image");
  assert.equal(
    (
      await request("media", {
        method: "POST",
        cookie: employeeCookie,
        data: image,
      })
    ).status,
    201,
  );
  image.set("visibility", "private");
  assert.equal(
    (
      await request("media", {
        method: "POST",
        cookie: employeeCookie,
        data: image,
      })
    ).status,
    403,
  );
  const pdf = new FormData();
  pdf.set(
    "file",
    new File(["%PDF-test"], "file.pdf", { type: "application/pdf" }),
  );
  pdf.set("alt", "File");
  assert.equal(
    (
      await request("media", {
        method: "POST",
        cookie: employeeCookie,
        data: pdf,
      })
    ).status,
    403,
  );
});

const shippingAddress = {
  name: "Test Buyer",
  phone: "9876543210",
  street: "12 Test Street",
  city: "Delhi",
  state: "Delhi",
  pincode: "110001",
};
async function storeFixture() {
  const cookie = await member();
  const product = (await request("public")).data.content.find(
    (p) => p.kind === "product",
  );
  sqlite
    .prepare(
      "UPDATE content SET data=json_set(data,'$.price',12500,'$.salePrice',0,'$.stock',3) WHERE id=?",
    )
    .run(product.id);
  config.STORE_PAYMENTS_ENABLED = "true";
  config.RAZORPAY_KEY_ID = "rzp_test_store";
  config.RAZORPAY_KEY_SECRET = "store-secret";
  config.RAZORPAY_WEBHOOK_SECRET = "store-webhook";
  const original = globalThis.fetch;
  let next = 0;
  const orders = new Map();
  let capturedAmount = 25000;
  globalThis.fetch = async (url, options) => {
    if (String(url).endsWith("/orders")) {
      const data = JSON.parse(options.body);
      const order = { id: "order_store_" + ++next, ...data };
      orders.set(order.id, order);
      return new Response(JSON.stringify(order), { status: 200 });
    }
    if (String(url).includes("/payments/"))
      return new Response(
        JSON.stringify({
          id: "pay_store",
          order_id: [...orders.keys()][0],
          amount: capturedAmount,
          currency: "INR",
          status: "captured",
        }),
        { status: 200 },
      );
    throw new Error("Unexpected provider URL");
  };
  return {
    cookie,
    product,
    restore: () => (globalThis.fetch = original),
    setAmount: (value) => (capturedAmount = value),
  };
}
test("store checkout prices on the server, reserves stock atomically and reuses an idempotent order", async () => {
  const fixture = await storeFixture();
  try {
    const payload = {
      shippingAddress,
      items: [{ id: fixture.product.id, quantity: 2, price: 1 }],
      amount: 1,
      idempotencyKey: "store-price-test",
    };
    let order = await request("store/checkout", {
      method: "POST",
      cookie: fixture.cookie,
      data: payload,
    });
    assert.equal(order.status, 201);
    assert.equal(order.data.amount, 25000);
    assert.equal(
      JSON.parse(
        sqlite
          .prepare("SELECT data FROM content WHERE id=?")
          .get(fixture.product.id).data,
      ).stock,
      1,
    );
    const replay = await request("store/checkout", {
      method: "POST",
      cookie: fixture.cookie,
      data: payload,
    });
    assert.equal(replay.data.providerId, order.data.providerId);
    assert.equal(
      sqlite.prepare("SELECT COUNT(*) n FROM store_orders").get().n,
      1,
    );
    assert.equal(
      (
        await request("store/checkout", {
          method: "POST",
          cookie: fixture.cookie,
          data: {
            ...payload,
            items: [{ id: fixture.product.id, quantity: 1 }],
          },
        })
      ).status,
      409,
    );
    assert.equal(
      (
        await request("store/checkout", {
          method: "POST",
          cookie: fixture.cookie,
          data: {
            ...payload,
            idempotencyKey: "another",
            items: [{ id: fixture.product.id, quantity: 2 }],
          },
        })
      ).status,
      400,
    );
    assert.equal(
      (
        await request("store/checkout", {
          method: "POST",
          cookie: fixture.cookie,
          data: {
            ...payload,
            idempotencyKey: "invalid",
            items: [{ id: fixture.product.id, quantity: -1 }],
          },
        })
      ).status,
      400,
    );
    const other = await member("other-shopper@example.test");
    assert.equal(
      (await request("store/order/" + order.data.id, { cookie: other })).status,
      404,
    );
    assert.equal(
      (
        await request("store/orders", {
          method: "POST",
          cookie: fixture.cookie,
          data: payload,
        })
      ).status,
      410,
    );
  } finally {
    fixture.restore();
  }
});
test("store payment requires signature, ownership and captured amount; duplicate callbacks do not decrement stock twice", async () => {
  const fixture = await storeFixture();
  try {
    const created = await request("store/checkout", {
      method: "POST",
      cookie: fixture.cookie,
      data: {
        shippingAddress,
        items: [{ id: fixture.product.id, quantity: 2 }],
        idempotencyKey: "store-paid-test",
      },
    });
    const signature = createHmac("sha256", config.RAZORPAY_KEY_SECRET)
      .update(created.data.providerId + "|pay_store")
      .digest("hex");
    const data = {
      razorpay_order_id: created.data.providerId,
      razorpay_payment_id: "pay_store",
      razorpay_signature: signature,
    };
    assert.equal(
      (
        await request("store/verify", {
          method: "POST",
          cookie: fixture.cookie,
          data: { ...data, razorpay_signature: "bad" },
        })
      ).status,
      401,
    );
    fixture.setAmount(1);
    assert.equal(
      (
        await request("store/verify", {
          method: "POST",
          cookie: fixture.cookie,
          data,
        })
      ).status,
      400,
    );
    fixture.setAmount(25000);
    let paid = await request("store/verify", {
      method: "POST",
      cookie: fixture.cookie,
      data,
    });
    assert.equal(paid.status, 200);
    assert.equal(paid.data.status, "paid");
    paid = await request("store/verify", {
      method: "POST",
      cookie: fixture.cookie,
      data,
    });
    assert.equal(paid.status, 200);
    assert.equal(
      JSON.parse(
        sqlite
          .prepare("SELECT data FROM content WHERE id=?")
          .get(fixture.product.id).data,
      ).stock,
      1,
    );
    assert.equal(sqlite.prepare("SELECT COUNT(*) n FROM receipts").get().n, 0);
    const raw = JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_store",
            order_id: created.data.providerId,
            amount: 25000,
            currency: "INR",
            status: "captured",
          },
        },
      },
    });
    const headers = {
      "x-razorpay-event-id": "store-event",
      "x-razorpay-signature": createHmac(
        "sha256",
        config.RAZORPAY_WEBHOOK_SECRET,
      )
        .update(raw)
        .digest("hex"),
      "content-type": "application/json",
    };
    const webhook = () =>
      handle(
        new Request(origin + "/api/store/payments/webhook", {
          method: "POST",
          headers,
          body: raw,
        }),
      );
    assert.equal((await webhook()).status, 200);
    assert.equal((await (await webhook()).json()).duplicate, true);
  } finally {
    fixture.restore();
  }
});
test("store checkout releases expired reservations and records late captured payments for review if stock has sold out", async () => {
  const fixture = await storeFixture();
  try {
    const input = {
      shippingAddress,
      items: [{ id: fixture.product.id, quantity: 2 }],
      idempotencyKey: "expired-store",
    };
    const first = await request("store/checkout", {
      method: "POST",
      cookie: fixture.cookie,
      data: input,
    });
    sqlite
      .prepare(
        "UPDATE store_checkouts SET expires_at='2020-01-01' WHERE order_id=?",
      )
      .run(first.data.id);
    const catalog = await request("public");
    assert.equal(
      catalog.data.content.find((product) => product.id === fixture.product.id)
        .data.stock,
      3,
    );
    const second = await request("store/checkout", {
      method: "POST",
      cookie: fixture.cookie,
      data: { ...input, idempotencyKey: "new-store" },
    });
    assert.equal(second.status, 201);
    assert.equal(
      sqlite
        .prepare("SELECT status FROM store_orders WHERE id=?")
        .get(first.data.id).status,
      "expired",
    );
    const raw = JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "late-payment",
            order_id: first.data.providerId,
            amount: 25000,
            currency: "INR",
            status: "captured",
          },
        },
      },
    });
    const response = await handle(
      new Request(origin + "/api/store/payments/webhook", {
        method: "POST",
        headers: {
          "x-razorpay-event-id": "late-store-event",
          "x-razorpay-signature": createHmac(
            "sha256",
            config.RAZORPAY_WEBHOOK_SECRET,
          )
            .update(raw)
            .digest("hex"),
        },
        body: raw,
      }),
    );
    assert.equal(response.status, 200);
    assert.equal(
      sqlite
        .prepare("SELECT status FROM store_orders WHERE id=?")
        .get(first.data.id).status,
      "paid_review",
    );
    assert.equal(
      JSON.parse(
        sqlite
          .prepare("SELECT data FROM content WHERE id=?")
          .get(fixture.product.id).data,
      ).stock,
      1,
    );
  } finally {
    fixture.restore();
  }
});
test("store checkout is disabled without merchant configuration and validates delivery before payment", async () => {
  const cookie = await member();
  const p = (await request("public")).data.content.find(
    (p) => p.kind === "product",
  );
  const input = {
    shippingAddress,
    items: [{ id: p.id, quantity: 1 }],
    idempotencyKey: "disabled-store",
  };
  assert.equal(
    (await request("store/checkout", { method: "POST", cookie, data: input }))
      .status,
    503,
  );
  assert.equal(
    (
      await request("store/checkout", {
        method: "POST",
        cookie,
        data: {
          ...input,
          shippingAddress: { ...shippingAddress, pincode: "bad" },
        },
      })
    ).status,
    400,
  );
  assert.equal(
    sqlite.prepare("SELECT COUNT(*) n FROM store_orders").get().n,
    0,
  );
});

test("student base identity is permanent; admin grants and revokes additional access on the same account", async () => {
  const adminCookie = await admin();
  let cookie = await member("student-access@example.test");
  const me = (await request("auth/me", { cookie })).data.user;
  assert.equal(me.account_type, "student");
  assert.equal(me.employee_id, null);
  assert.deepEqual(me.access, []);
  for (const role of ["admin", "editor", "store_employee", "member"]) {
    const denied = await request("admin/users/" + me.id, {
      method: "PATCH",
      cookie: adminCookie,
      data: { role, active: true, verified: true, access: [] },
    });
    assert.equal(denied.status, 400);
  }
  assert.equal(
    (
      await request("admin/users/" + me.id, {
        method: "PATCH",
        cookie,
        data: {
          role: "student",
          active: true,
          verified: true,
          access: ["member"],
        },
      })
    ).status,
    403,
  );
  const grant = await request("admin/users/" + me.id, {
    method: "PATCH",
    cookie: adminCookie,
    data: {
      role: "student",
      active: true,
      verified: true,
      access: ["member", "volunteer"],
    },
  });
  assert.equal(grant.status, 200);
  assert.equal((await request("auth/me", { cookie })).data.user, null);
  cookie = (
    await request("auth/login", {
      method: "POST",
      data: { email: me.email, password: pass, loginType: "student" },
    })
  ).cookie;
  let current = (await request("auth/me", { cookie })).data.user;
  assert.equal(current.id, me.id);
  assert.equal(current.account_type, "student");
  assert.deepEqual(current.roles.sort(), ["member", "student", "volunteer"]);
  assert.deepEqual(current.permissions, []);
  assert.equal((await request("admin/overview", { cookie })).status, 403);
  assert.equal(
    (
      await request("admin/users/" + me.id, {
        method: "PATCH",
        cookie: adminCookie,
        data: {
          role: "student",
          active: true,
          verified: true,
          access: ["admin"],
        },
      })
    ).status,
    400,
  );
  assert.equal(
    (
      await request("admin/users/" + me.id, {
        method: "PATCH",
        cookie: adminCookie,
        data: { role: "student", active: true, verified: true, access: [] },
      })
    ).status,
    200,
  );
  cookie = (
    await request("auth/login", {
      method: "POST",
      data: { email: me.email, password: pass, loginType: "student" },
    })
  ).cookie;
  current = (await request("auth/me", { cookie })).data.user;
  assert.deepEqual(current.roles, ["student"]);
  assert.deepEqual(current.access, []);
  assert.throws(
    () =>
      sqlite
        .prepare("DELETE FROM user_roles WHERE user_id=? AND role_id='student'")
        .run(me.id),
    /Student base role/,
  );
  assert.throws(
    () =>
      sqlite
        .prepare("UPDATE users SET account_type='employee' WHERE id=?")
        .run(me.id),
    /base type/,
  );
});

test("public signup creates only Student and requires login; employee ID is unique and employee login cannot use email", async () => {
  const adminCookie = await admin();
  const signup = await request("auth/register", {
    method: "POST",
    data: {
      name: "New student",
      registrationType: "volunteer",
      email: "new-student@example.test",
      password: pass,
      consent: true,
      role: "admin",
      account_type: "admin",
      access: ["member"],
      employeeId: "WBF-FAKE",
    },
  });
  assert.equal(signup.status, 201);
  assert.equal(signup.cookie, undefined);
  const student = sqlite
    .prepare("SELECT * FROM users WHERE email='new-student@example.test'")
    .get();
  assert.equal(student.account_type, "student");
  assert.equal(student.employee_id, null);
  assert.equal((await request("profile")).status, 401);
  for (const loginType of ["admin", "employee"]) {
    const bad = await request("auth/login", {
      method: "POST",
      data: {
        loginType,
        email: student.email,
        employeeId: "WBF-FAKE",
        password: pass,
      },
    });
    assert.equal(bad.status, 401);
    assert.equal(bad.cookie, undefined);
  }
  const ids = [];
  for (let i = 0; i < 2; i++) {
    const em = "identity-" + i + "@example.test";
    const created = await request("admin/users", {
      method: "POST",
      cookie: adminCookie,
      data: {
        name: "Employee " + i,
        email: em,
        password: pass,
        role: "store_employee",
      },
    });
    assert.equal(created.status, 201);
    assert.match(created.data.employeeId, /^WBF-[A-F0-9]+$/);
    ids.push(created.data.employeeId);
    const byEmail = await request("auth/login", {
      method: "POST",
      data: { email: em, password: pass },
    });
    assert.equal(byEmail.status, 401);
    assert.equal(byEmail.cookie, undefined);
    const wrong = await request("auth/login", {
      method: "POST",
      data: {
        employeeId: created.data.employeeId,
        loginType: "employee",
        password: "incorrect",
      },
    });
    assert.equal(wrong.status, 401);
    assert.equal(wrong.cookie, undefined);
    const login = await request("auth/login", {
      method: "POST",
      data: {
        employeeId: created.data.employeeId.toLowerCase(),
        loginType: "employee",
        password: pass,
      },
    });
    assert.equal(login.status, 200);
    const me = (await request("auth/me", { cookie: login.cookie })).data.user;
    assert.equal(me.account_type, "employee");
    assert.deepEqual(me.permissions, ["products"]);
    assert.equal(
      (
        await request("admin/users/" + created.data.id, {
          method: "PATCH",
          cookie: adminCookie,
          data: { role: "admin", active: true, verified: true },
        })
      ).status,
      400,
    );
  }
  assert.equal(new Set(ids).size, 2);
  for (const role of ["student", "member", "volunteer"])
    assert.equal(
      (
        await request("admin/settings", {
          method: "PATCH",
          cookie: adminCookie,
          data: { role, permissions: ["users"] },
        })
      ).status,
      400,
    );
});

test("account migration preserves existing accounts, hashes, access and credentials while adding base identity", async () => {
  const old = new DatabaseSync(":memory:");
  try {
    for (const file of migrations.filter(
      (x) => x.startsWith("0000_") || x.startsWith("0001_"),
    ))
      old.exec(await readFile("tests/fixtures/sqlite/" + file, "utf8"));
    for (const role of ["member", "volunteer", "editor", "admin"])
      old.prepare("INSERT INTO roles(id,name) VALUES(?,?)").run(role, role);
    for (const [id, role] of [
      ["legacy-student", "member"],
      ["legacy-volunteer", "volunteer"],
      ["legacy-employee", "editor"],
      ["legacy-admin", "admin"],
    ]) {
      old
        .prepare(
          "INSERT INTO users(id,name,email,password,created_at) VALUES(?,?,?,?,?)",
        )
        .run(
          id,
          id,
          id + "@example.test",
          "preserved-password-hash",
          "2020-01-01",
        );
      old
        .prepare("INSERT INTO user_roles(id,user_id,role_id) VALUES(?,?,?)")
        .run(id, id, role);
    }
    old.exec(await readFile("tests/fixtures/sqlite/0002_account_access.sql", "utf8"));
    const student = old
      .prepare("SELECT * FROM users WHERE id='legacy-student'")
      .get();
    assert.equal(student.account_type, "student");
    assert.equal(student.password, "preserved-password-hash");
    const roles = old
      .prepare(
        "SELECT role_id FROM user_roles WHERE user_id='legacy-volunteer'",
      )
      .all()
      .map((x) => x.role_id);
    assert.deepEqual(roles.sort(), ["student", "volunteer"]);
    assert.equal(
      old
        .prepare("SELECT account_type FROM users WHERE id='legacy-admin'")
        .get().account_type,
      "admin",
    );
    assert.equal(
      old
        .prepare("SELECT account_type FROM users WHERE id='legacy-employee'")
        .get().account_type,
      "employee",
    );
    assert.match(
      old
        .prepare("SELECT employee_id FROM users WHERE id='legacy-employee'")
        .get().employee_id,
      /^WBF-/,
    );
  } finally {
    old.close();
  }
});

test("three registration choices stay pending until admin issues credentials and grants only the selected Student access", async () => {
  const adminCookie = await admin();
  for (const kind of ["volunteer", "internship", "apprenticeship"]) {
    const em = kind + "@registration.test";
    const created = await request("auth/register", {
      method: "POST",
      data: {
        name: "Applicant " + kind,
        email: em,
        phone: "+91 9000000000",
        registrationType: kind,
        consent: true,
        password: pass,
        role: "admin",
        active: true,
        access: ["member"],
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.status, "pending");
    assert.match(created.data.reference, /^REG-/);
    assert.equal(created.cookie, undefined);
    assert.equal(created.data.credentials, undefined);
    const before = sqlite.prepare("SELECT * FROM users WHERE email=?").get(em);
    assert.equal(before.active, 0);
    assert.equal(before.account_type, "student");
    assert.equal(await bcrypt.compare(pass, before.password), false);
    const login = await request("auth/login", {
      method: "POST",
      data: { email: em, password: pass, loginType: "student" },
    });
    assert.equal(login.status, 401);
    assert.equal(login.cookie, undefined);
    await request("auth/forgot", { method: "POST", data: { email: em } });
    assert.equal(
      sqlite
        .prepare("SELECT count(*) n FROM tokens WHERE user_id=?")
        .get(before.id).n,
      0,
    );
    let list = await request(
      "admin/registrations?status=pending&kind=" + kind,
      { cookie: adminCookie },
    );
    assert.equal(list.data.total, 1);
    const record = list.data.items[0];
    assert.equal(record.kind, kind);
    assert.equal(record.password, undefined);
    assert.equal(record.decision_token, undefined);
    assert.equal(
      (
        await request("admin/users/" + before.id, {
          method: "PATCH",
          cookie: adminCookie,
          data: {
            role: "student",
            access: ["admin"],
            active: true,
            verified: true,
          },
        })
      ).status,
      400,
    );
    const approved = await request("admin/registrations/" + record.id, {
      method: "POST",
      cookie: adminCookie,
      data: { action: "approve", note: "Reviewed applicant request" },
    });
    assert.equal(approved.status, 200);
    assert.equal(approved.headers.get("cache-control"), "no-store");
    assert.equal(approved.data.credentials.email, em);
    assert.ok(approved.data.credentials.password.length >= 12);
    const logged = await request("auth/login", {
      method: "POST",
      data: {
        email: em,
        password: approved.data.credentials.password,
        loginType: "student",
      },
    });
    assert.equal(logged.status, 200);
    const me = (await request("auth/me", { cookie: logged.cookie })).data.user;
    assert.equal(me.id, before.id);
    assert.deepEqual(me.roles.sort(), [kind, "student"].sort());
    assert.deepEqual(me.permissions, []);
    assert.equal(me.verified, 0);
    assert.equal(me.registration.kind, kind);
    assert.equal(me.registration.status, "approved");
    assert.equal(
      (await request("admin/overview", { cookie: logged.cookie })).status,
      403,
    );
    const twice = await request("admin/registrations/" + record.id, {
      method: "POST",
      cookie: adminCookie,
      data: { action: "approve" },
    });
    assert.equal(twice.status, 409);
    assert.equal(twice.data.credentials, undefined);
    assert.equal(
      (
        await request("admin/registrations?status=pending&kind=" + kind, {
          cookie: adminCookie,
        })
      ).data.total,
      0,
    );
    const hash = sqlite
      .prepare("SELECT password FROM users WHERE id=?")
      .get(before.id).password;
    assert.notEqual(hash, approved.data.credentials.password);
    assert.equal(
      await bcrypt.compare(approved.data.credentials.password, hash),
      true,
    );
    const audit = sqlite
      .prepare("SELECT * FROM audit_logs WHERE target=?")
      .all(record.id);
    assert.ok(audit.some((a) => a.action === "registration.approve"));
    assert.equal(
      JSON.stringify(audit).includes(approved.data.credentials.password),
      false,
    );
  }
});

test("only Admin reviews registrations; rejection leaves no login and replacement credentials revoke the old password and sessions", async () => {
  const adminCookie = await admin();
  const studentCookie = await member("existing@student.test");
  const employee = await request("admin/users", {
    method: "POST",
    cookie: adminCookie,
    data: {
      name: "Reviewer",
      email: "reviewer@employee.test",
      password: pass,
      role: "volunteer_manager",
    },
  });
  const employeeCookie = (
    await request("auth/login", {
      method: "POST",
      data: {
        employeeId: employee.data.employeeId,
        password: pass,
        loginType: "employee",
      },
    })
  ).cookie;
  await request("auth/register", {
    method: "POST",
    data: {
      name: "Registration applicant",
      email: "review@applicant.test",
      registrationType: "internship",
      consent: true,
    },
  });
  const record = (
    await request("admin/registrations?status=pending", { cookie: adminCookie })
  ).data.items[0];
  for (const cookie of [undefined, studentCookie, employeeCookie]) {
    assert.equal(
      (await request("admin/registrations", { cookie })).status,
      cookie ? 403 : 401,
    );
    assert.equal(
      (
        await request("admin/registrations/" + record.id, {
          method: "POST",
          cookie,
          data: { action: "approve" },
        })
      ).status,
      cookie ? 403 : 401,
    );
  }
  assert.equal(
    (
      await request("admin/registrations/" + record.id, {
        method: "POST",
        cookie: adminCookie,
        data: { action: "reject" },
      })
    ).status,
    400,
  );
  const approved = await request("admin/registrations/" + record.id, {
    method: "POST",
    cookie: adminCookie,
    data: { action: "approve" },
  });
  const firstPassword = approved.data.credentials.password;
  const logged = await request("auth/login", {
    method: "POST",
    data: {
      email: record.email,
      password: firstPassword,
      loginType: "student",
    },
  });
  assert.equal(logged.status, 200);
  const replacement = await request("admin/registrations/" + record.id, {
    method: "POST",
    cookie: adminCookie,
    data: { action: "regenerate", note: "Applicant requested replacement" },
  });
  assert.equal(replacement.status, 200);
  assert.notEqual(replacement.data.credentials.password, firstPassword);
  assert.equal(
    (await request("auth/me", { cookie: logged.cookie })).data.user,
    null,
  );
  assert.equal(
    (
      await request("auth/login", {
        method: "POST",
        data: { email: record.email, password: firstPassword },
      })
    ).status,
    401,
  );
  assert.equal(
    (
      await request("auth/login", {
        method: "POST",
        data: {
          email: record.email,
          password: replacement.data.credentials.password,
        },
      })
    ).status,
    200,
  );
  const directory = await request("admin/registrations?status=approved", {
    cookie: adminCookie,
  });
  assert.equal(
    JSON.stringify(directory.data).includes(
      replacement.data.credentials.password,
    ),
    false,
  );
  await request("auth/register", {
    method: "POST",
    data: {
      name: "Rejected applicant",
      email: "rejected@applicant.test",
      registrationType: "apprenticeship",
      consent: true,
    },
  });
  const pending = (
    await request("admin/registrations?status=pending", { cookie: adminCookie })
  ).data.items[0];
  const rejected = await request("admin/registrations/" + pending.id, {
    method: "POST",
    cookie: adminCookie,
    data: { action: "reject", note: "Applicant withdrew the request" },
  });
  assert.equal(rejected.status, 200);
  assert.equal(rejected.data.credentials, undefined);
  assert.equal(
    sqlite.prepare("SELECT active FROM users WHERE id=?").get(pending.user_id)
      .active,
    0,
  );
  assert.equal(
    (
      await request("admin/registrations/" + pending.id, {
        method: "POST",
        cookie: adminCookie,
        data: { action: "regenerate" },
      })
    ).status,
    409,
  );
});

test("gallery uploads and publication persist through the admin API and public feed", async () => {
  const cookie = await admin();
  const upload = new FormData();
  upload.set("file", new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], "gallery.png", { type: "image/png" }));
  upload.set("alt", "Community workshop");
  upload.set("visibility", "public");
  assert.equal((await request("media", { method: "POST", data: upload })).status, 401);
  const media = await request("media", { method: "POST", cookie, data: upload });
  assert.equal(media.status, 201);
  const entry = { kind: "gallery", slug: "gallery-test-photo", title: "Community workshop", summary: "Learning together", image: media.data.url, category: "Photos", status: "draft", data: { alt: "Workshop participants" } };
  assert.equal((await request("admin/content", { method: "POST", data: entry })).status, 401);
  const created = await request("admin/content", { method: "POST", cookie, data: entry });
  assert.equal(created.status, 201);
  const path = "admin/content/" + created.data.id;
  assert.equal((await request("public")).data.content.some(x => x.id === created.data.id), false);
  assert.equal((await request(path, { method: "PATCH", cookie, data: { ...entry, status: "published" } })).status, 200);
  const published = (await request("public")).data.content.find(x => x.id === created.data.id);
  assert.equal(published.image, media.data.url);
  assert.equal(published.data.alt, "Workshop participants");
  assert.equal((await request(media.data.url.replace("/api/", ""))).status, 302);
  assert.equal((await request(path, { method: "PATCH", cookie, data: { ...entry, title: "Updated workshop", status: "draft" } })).status, 200);
  assert.equal((await request("public")).data.content.some(x => x.id === created.data.id), false);
  assert.equal((await request(path, { cookie })).data.item.title, "Updated workshop");
  assert.equal((await request(path, { method: "DELETE", cookie })).status, 200);
  assert.equal((await request("public")).data.content.some(x => x.id === created.data.id), false);
});

test("authenticated media accepts an 8 MB image and rejects larger files", async () => {
  const cookie = await admin();
  for (const size of [8_000_000, 8_000_001]) {
    const bytes = new Uint8Array(size);
    bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
    const data = new FormData();
    data.set("file", new File([bytes], "large.png", { type: "image/png" }));
    data.set("alt", "Large product image");
    const result = await request("media", { method: "POST", cookie, data });
    assert.equal(result.status, size === 8_000_000 ? 201 : 400, JSON.stringify(result.data));
    if (size === 8_000_000) {
      const stored = sqlite.prepare("SELECT * FROM media WHERE id=?").get(result.data.id);
      assert.equal(stored.size, 8_000_000);
      assert.equal(objects.get(stored.key).byteLength, 8_000_000);
    }
  }
  assert.equal(objects.size, 1);
});

test("products persist four ordered photos, preserve legacy images, and reject unsafe or excess photos", async () => {
  const cookie = await admin();
  const images = ["/images/community.jpg", "/images/education.jpg", "/images/women.jpg", "/images/environment.jpg"];
  const entry = { kind: "product", slug: "four-photo-bag", title: "Four photo bag", summary: "Handcrafted bag", image: images[0], status: "published", data: { price: 499900, images } };
  const created = await request("admin/products", { method: "POST", cookie, data: entry });
  assert.equal(created.status, 201);
  let item = (await request("public")).data.content.find(x => x.id === created.data.id);
  assert.deepEqual(item.data.images, images);
  assert.equal(item.image, images[0]);
  for (const invalid of [[...images, "/images/hero.jpg"], ["javascript:alert(1)"], ["//untrusted.test/image.jpg"], "not-an-array", [null]]) {
    const response = await request("admin/products/" + created.data.id, { method: "PATCH", cookie, data: { ...entry, data: { price: 499900, images: invalid } } });
    assert.equal(response.status, 400);
  }
  const reordered = [images[2], images[1], images[0]];
  assert.equal((await request("admin/products/" + created.data.id, { method: "PATCH", cookie, data: { ...entry, image: reordered[0], data: { price: 499900, images: reordered } } })).status, 200);
  item = (await request("public")).data.content.find(x => x.id === created.data.id);
  assert.equal(item.image, reordered[0]);
  assert.deepEqual(item.data.images, reordered);
  const legacy = await request("admin/products", { method: "POST", cookie, data: { ...entry, slug: "legacy-photo-product", data: { price: 15000 } } });
  assert.equal(legacy.status, 201);
  assert.equal((await request("public")).data.content.find(x => x.id === legacy.data.id).image, images[0]);
});

const appointmentFixture = {
  title: "Partnership meeting", name: "Appointment Test Attendee",
  email: "appointments@example.test", phone: "", starts_at: "2026-12-01T05:00:00.000Z",
  duration: 30, location: "Foundation office", notes: "Internal appointment note", status: "scheduled",
};
test("appointments persist edits, status filters, search and audit records without public exposure", async () => {
  const cookie = await admin();
  assert.equal((await request("admin/appointments", { cookie })).data.total, 0);
  const created = await request("admin/appointments", { method: "POST", cookie, data: appointmentFixture });
  assert.equal(created.status, 201);
  const id = created.data.id;
  const saved = await request("admin/appointments/" + id, { cookie });
  assert.equal(saved.data.item.starts_at, appointmentFixture.starts_at);
  assert.equal(saved.data.item.notes, appointmentFixture.notes);
  const changed = { ...appointmentFixture, starts_at: "2026-12-02T06:00:00.000Z", status: "confirmed", duration: 45 };
  assert.equal((await request("admin/appointments/" + id, { method: "PUT", cookie, data: changed })).status, 200);
  const filtered = await request("admin/appointments?q=Partnership&status=confirmed", { cookie });
  assert.equal(filtered.data.total, 1);
  assert.equal(filtered.data.items[0].duration, 45);
  assert.equal((await request("admin/appointments?status=scheduled", { cookie })).data.total, 0);
  assert.equal((await request("admin/appointments/" + id, { method: "PUT", cookie, data: { ...changed, status: "cancelled" } })).status, 200);
  assert.equal((await request("admin/appointments?status=cancelled", { cookie })).data.total, 1);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS total FROM audit_logs WHERE target=? AND action LIKE 'appointment.%'").get(id).total, 3);
  assert.ok(!JSON.stringify((await request("public")).data).includes(appointmentFixture.email));
});
test("appointments require staff permission and same-origin writes", async () => {
  for (const method of ["GET", "POST", "PUT"]) {
    const path = "admin/appointments" + (method === "PUT" ? "/missing" : "");
    assert.equal((await request(path, { method, ...(method !== "GET" ? { data: appointmentFixture } : {}) })).status, 401);
  }
  const student = await member();
  for (const method of ["GET", "POST", "PUT"]) {
    const path = "admin/appointments" + (method === "PUT" ? "/missing" : "");
    assert.equal((await request(path, { method, cookie: student, ...(method !== "GET" ? { data: appointmentFixture } : {}) })).status, 403);
  }
  const cookie = await admin();
  assert.equal((await request("admin/appointments", { method: "POST", cookie, originValue: "https://untrusted.test", data: appointmentFixture })).status, 403);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS total FROM appointments").get().total, 0);
});
test("appointments reject invalid fields and preserve existing records on failed edits", async () => {
  const cookie = await admin();
  for (const invalid of [
    { name: "" }, { title: "" }, { email: "bad-address" }, { email: "", phone: "" },
    { phone: "abcdefghi" }, { duration: 0 }, { duration: 481 }, { duration: 15.5 },
    { starts_at: "2026-02-30T05:00:00.000Z" }, { starts_at: "invalid" },
    { starts_at: "2026-12-01T10:30" }, { status: "invented" }, { notes: "x".repeat(2001) },
  ]) {
    const response = await request("admin/appointments", { method: "POST", cookie, data: { ...appointmentFixture, ...invalid } });
    assert.equal(response.status, 400, JSON.stringify(invalid));
  }
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS total FROM appointments").get().total, 0);
  const created = await request("admin/appointments", { method: "POST", cookie, data: { ...appointmentFixture, email: "", phone: "+91 9000000000", notes: "", location: "" } });
  assert.equal(created.status, 201);
  assert.equal((await request("admin/appointments/" + created.data.id, { method: "PUT", cookie, data: { ...appointmentFixture, status: "unknown" } })).status, 400);
  assert.equal((await request("admin/appointments/" + created.data.id, { cookie })).data.item.status, "scheduled");
  assert.equal((await request("admin/appointments/missing", { method: "PUT", cookie, data: appointmentFixture })).status, 404);
});

function appointmentRequestFixture() {
  const future = new Date(Date.now() + 7 * 86400000);
  future.setUTCSeconds(0, 0);
  return { name: "Website Appointment Attendee", email: "appointment-request@example.test", phone: "+91 9000000000", topic: "Partnership & CSR", format: "Video meeting", starts_at: future.toISOString(), message: "We would like to discuss a community partnership.", organization: "Test organization", consent: true, website: "" };
}
test("public appointment requests reach admin as requested and can be confirmed without exposing attendee data", async () => {
  const data = appointmentRequestFixture();
  const response = await request("appointments", { method: "POST", data: { ...data, status: "confirmed", created_by: "spoofed", duration: 480 } });
  assert.equal(response.status, 201);
  assert.match(response.data.reference, /^APT-[0-9A-F]{8}$/);
  assert.deepEqual(Object.keys(response.data).sort(), ["ok", "reference"]);
  const cookie = await admin();
  const records = await request("admin/appointments?status=requested", { cookie });
  assert.equal(records.data.total, 1);
  const item = records.data.items[0];
  assert.equal(item.email, data.email);
  assert.equal(item.starts_at, data.starts_at);
  assert.equal(item.duration, 30);
  assert.equal(item.created_by, null);
  assert.equal(item.location, "Video meeting");
  assert.ok(item.notes.includes(data.message));
  assert.equal("APT-" + item.id.slice(0, 8).toUpperCase(), response.data.reference);
  assert.equal((await request("admin/appointments/" + item.id, { method: "PUT", cookie, data: { ...item, status: "confirmed" } })).status, 200);
  assert.equal((await request("admin/appointments?status=requested", { cookie })).data.total, 0);
  assert.equal((await request("appointments")).status, 404);
  assert.equal((await request("admin/appointments/" + item.id)).status, 401);
  assert.ok(!JSON.stringify((await request("public")).data).includes(data.email));
});
test("public appointment requests validate contact, consent, dates and meeting choices", async () => {
  const data = appointmentRequestFixture();
  const tooFar = new Date(Date.now() + 181 * 86400000); tooFar.setUTCSeconds(0, 0);
  const cases = [ { name: "" }, { email: "bad" }, { phone: "" }, { phone: "abcdefghi" }, { consent: false }, { website: "spam" }, { topic: "invalid" }, { format: "invalid" }, { starts_at: "2026-02-30T05:00:00.000Z" }, { starts_at: "2000-01-01T05:00:00.000Z" }, { starts_at: tooFar.toISOString() }, { message: "short" }, { organization: "x".repeat(151) } ];
  for (const [index, invalid] of cases.entries()) {
    const response = await request("appointments", { method: "POST", data: { ...data, ...invalid }, headers: { "x-vercel-forwarded-for": "validation-" + index } });
    assert.equal(response.status, 400, JSON.stringify(invalid));
  }
  assert.equal((await request("appointments", { method: "POST", data, originValue: "https://untrusted.test" })).status, 403);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS total FROM appointments").get().total, 0);
});
test("public appointment requests are rate limited", async () => {
  const data = appointmentRequestFixture();
  for (let i = 0; i < 5; i++) assert.equal((await request("appointments", { method: "POST", data })).status, 201);
  assert.equal((await request("appointments", { method: "POST", data })).status, 429);
  assert.equal(sqlite.prepare("SELECT COUNT(*) AS total FROM appointments").get().total, 5);
});
test("appointment request migration preserves existing staff appointments", async () => {
  const legacy = new DatabaseSync(":memory:");
  try {
    for (const migration of migrations.filter((file) => file < "0005")) legacy.exec(await readFile("tests/fixtures/sqlite/" + migration, "utf8"));
    legacy.exec("INSERT INTO users(id,name,email,password,created_at) VALUES('migration-admin','Admin','migration@example.test','unused','2026-01-01'); INSERT INTO appointments(id,title,name,starts_at,created_by,created_at,updated_at) VALUES('existing-appointment','Existing meeting','Existing attendee','2026-12-01T05:00:00.000Z','migration-admin','2026-01-01','2026-01-01')");
    legacy.exec(await readFile("tests/fixtures/sqlite/0005_appointment_requests.sql", "utf8"));
    const row = legacy.prepare("SELECT * FROM appointments WHERE id='existing-appointment'").get();
    assert.equal(row.title, "Existing meeting");
    assert.equal(row.created_by, "migration-admin");
    assert.equal(row.status, "scheduled");
    assert.deepEqual(legacy.prepare("PRAGMA foreign_key_check").all(), []);
  } finally { legacy.close(); }
});
