import { testEnvironment } from "./helpers/environment.mjs";
import test, { before, beforeEach, after } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { DatabaseSync } from "node:sqlite";
import { readFile, readdir, mkdir, rm } from "node:fs/promises";
import { build } from "esbuild";
import { tableNames } from "../db/table-names.mjs";
import { postgresOptions, safeInteger } from "../db/postgres-options.mjs";
import {
  migrateSupabase,
  checkSupabase,
} from "../scripts/supabase-migrations.mjs";
import {
  readSqliteSnapshot,
  importSnapshot,
  rowDigest,
} from "./helpers/snapshot.mjs";

await mkdir("outputs", { recursive: true });
const config = {
  SETUP_TOKEN: "supabase-test-bootstrap-token-longer-than-32-characters",
};
globalThis.__WBF_PG_TEST_ENV = config;
await build({
  entryPoints: ["lib/server/api.ts", "db/postgres.ts", "db/sql.ts"],
  outdir: "outputs/pg-tests",
  outbase: ".",
  bundle: true,
  platform: "node",
  format: "esm",
  outExtension: { ".js": ".mjs" },
  plugins: [testEnvironment("__WBF_PG_TEST_ENV")],
});
const { handle } = await import("../outputs/pg-tests/lib/server/api.mjs");
const { databaseAdapter } = await import("../outputs/pg-tests/db/postgres.mjs");
const { postgresQuery } = await import("../outputs/pg-tests/db/sql.mjs");
const pg = new PGlite({ parsers: { 20: safeInteger } });
function executor(connection) {
  return {
    async query(sql, args) {
      const result = await connection.query(sql, args);
      return { rows: result.rows, changes: result.affectedRows || 0 };
    },
    transaction: (callback) =>
      connection.transaction((tx) => callback(executor(tx))),
  };
}
// Exercise the migration/transfer scripts against the PostgreSQL engine too.
function tagged(connection) {
  const sql = async (strings, ...args) =>
    (
      await connection.query(
        strings.reduce((s, part, i) => s + (i ? `$${i}` : "") + part, ""),
        args,
      )
    ).rows;
  sql.unsafe = async (query, args) =>
    args?.length
      ? (await connection.query(query, args)).rows
      : (await connection.exec(query)).at(-1)?.rows || [];
  sql.begin = (callback) =>
    connection.transaction((tx) => callback(tagged(tx)));
  return sql;
}
const sql = tagged(pg);
const db = databaseAdapter(executor(pg));
let objects;
const raw = async (query, args = []) => (await pg.query(query, args)).rows;
before(async () => {
  await pg.exec("CREATE ROLE anon; CREATE ROLE authenticated;");
  await migrateSupabase(sql);
});
beforeEach(async () => {
  await pg.exec(
    `TRUNCATE ${tableNames.map((name) => `public."${name}"`).join(",")} CASCADE`,
  );
  await pg.exec("TRUNCATE wbf_internal.upload_tickets");
  config.DB = db;
  objects = new Map();
  config.BUCKET = {
    put: async (key, bytes) => { if (objects.has(key)) throw new Error("Conflict"); objects.set(key, bytes); },
    get: async (key) => objects.has(key) ? { body: objects.get(key) } : null,
    delete: async (key) => objects.delete(key),
    deleteMany: async (keys) => keys.forEach((key) => objects.delete(key)),
    signUpload: async (key) => `https://test.supabase.co/storage/v1/object/upload/sign/wbf-files/${key}?token=test`,
    signDownload: async (key, filename) => objects.has(key) ? `https://test.supabase.co/storage/v1/object/sign/wbf-files/${key}?token=test${filename ? "&download=" + filename : ""}` : null,
  };
  config.CRON_SECRET = "test-cleanup-secret-longer-than-thirty-two-characters";
  config.RAZORPAY_TEST_ENABLED = "false";
  delete config.STORE_PAYMENTS_ENABLED;
});
after(() => pg.close());
const origin = "https://wbf.test";
async function request(
  path,
  { method = "GET", data, cookie, headers = {} } = {},
) {
  const response = await handle(
    new Request(`${origin}/api/${path}`, {
      method,
      headers: {
        origin,
        "content-type": "application/json",
        ...(cookie ? { cookie } : {}),
        ...headers,
      },
      ...(data ? { body: JSON.stringify(data) } : {}),
    }),
  );
  return {
    status: response.status,
    data: response.headers.get("content-type")?.includes("json") ? await response.json() : null,
    location: response.headers.get("location"),
    cookie: response.headers.get("set-cookie")?.split(";")[0],
  };
}
const password = "A long PostgreSQL test password!";
async function admin() {
  const setup = await request("setup", {
    method: "POST",
    headers: { "x-setup-token": config.SETUP_TOKEN },
    data: { name: "PG Admin", email: "admin@pg.test", password },
  });
  assert.equal(setup.status, 201, JSON.stringify(setup.data));
  const login = await request("auth/login", {
    method: "POST",
    data: { email: "admin@pg.test", password },
  });
  assert.equal(login.status, 200, JSON.stringify(login.data));
  return login.cookie;
}

test("SQL parameters preserve quotes/comments, bind values separately and retain case-insensitive search", () => {
  assert.deepEqual(
    postgresQuery(
      "SELECT '?' AS literal,\"?\" FROM content WHERE title LIKE ? -- ?\nAND id=?",
    ),
    {
      sql: "SELECT '?' AS literal,\"?\" FROM content WHERE title ILIKE $1 -- ?\nAND id=$2",
      parameters: 2,
    },
  );
  assert.equal(
    postgresQuery("INSERT OR IGNORE INTO settings VALUES(?,?,?);").sql,
    "INSERT INTO settings VALUES($1,$2,$3) ON CONFLICT DO NOTHING",
  );
  assert.equal(postgresOptions().prepare, false);
  assert.equal(postgresOptions().ssl.rejectUnauthorized, true);
});

test("all 27 tables, foreign keys, RLS and migrations are valid and repeatable", async () => {
  await migrateSupabase(sql);
  await checkSupabase(sql);
  assert.equal(
    (await raw("SELECT count(*) n FROM wbf_internal.migrations"))[0].n,
    3,
  );
  for (const role of ["anon", "authenticated"]) {
    await pg.exec(`SET ROLE ${role}`);
    try {
      await assert.rejects(
        raw("SELECT password FROM users"),
        /permission denied/,
      );
    } finally {
      await pg.exec("RESET ROLE");
    }
  }
  await assert.rejects(
    raw("INSERT INTO sessions VALUES('s','missing','future','now')"),
    /foreign key/,
  );
});

test("public seed and admin login run through PostgreSQL with numeric dashboard counts", async () => {
  const cookie = await admin();
  const response = await request("public");
  assert.equal(response.status, 200);
  assert.ok(response.data.content.length > 50);
  assert.equal(
    response.data.content.some((row) => "password" in row),
    false,
  );
  const dashboard = await request("admin/overview", { cookie });
  assert.equal(dashboard.status, 200, JSON.stringify(dashboard.data));
  const people = await request("admin/users?q=pg%20admin", { cookie });
  assert.equal(people.data.total, 1);
  assert.equal(typeof people.data.total, "number");
  assert.equal((await request("admin/users")).status, 401);
});

test("registration approval, generated credentials and permanent access work on PostgreSQL", async () => {
  const cookie = await admin();
  for (const kind of ["volunteer", "internship", "apprenticeship"]) {
    const email = `${kind}@pg.test`;
    const signup = await request("auth/register", {
      method: "POST",
      data: {
        name: "PG Applicant",
        email,
        registrationType: kind,
        consent: true,
        role: "admin",
      },
    });
    assert.equal(signup.status, 201, JSON.stringify(signup.data));
    assert.equal(signup.cookie, undefined);
    const list = await request(`admin/registrations?kind=${kind}`, { cookie });
    assert.equal(list.data.total, 1);
    const record = list.data.items[0];
    const approval = await request(`admin/registrations/${record.id}`, {
      method: "POST",
      cookie,
      data: { action: "approve", note: "Reviewed" },
    });
    assert.equal(approval.status, 200, JSON.stringify(approval.data));
    const login = await request("auth/login", {
      method: "POST",
      data: {
        email,
        password: approval.data.credentials.password,
        loginType: "student",
      },
    });
    assert.equal(login.status, 200);
    assert.equal(
      (await request("admin/users", { cookie: login.cookie })).status,
      403,
    );
    assert.equal(
      (
        await request(`admin/registrations/${record.id}`, {
          method: "POST",
          cookie,
          data: { action: "approve" },
        })
      ).status,
      409,
    );
    const [user] = await raw("SELECT id FROM users WHERE email=$1", [email]);
    await assert.rejects(
      raw("UPDATE users SET account_type='admin' WHERE id=$1", [user.id]),
      /base type cannot/,
    );
    await assert.rejects(
      raw("INSERT INTO user_roles VALUES($1,$2,'admin')", [
        "bad-" + kind,
        user.id,
      ]),
      /Role does not match/,
    );
    await assert.rejects(
      raw("DELETE FROM user_roles WHERE user_id=$1 AND role_id='student'", [
        user.id,
      ]),
      /base role cannot/,
    );
  }
});

test("contact persistence and rate limiting support epoch milliseconds above int32", async () => {
  const payload = {
    name: "PG Contact",
    email: "contact@pg.test",
    subject: "Contact",
    message: "Please contact our team.",
  };
  for (let i = 0; i < 5; i++)
    assert.equal(
      (await request("contact", { method: "POST", data: payload })).status,
      201,
    );
  assert.equal(
    (await request("contact", { method: "POST", data: payload })).status,
    429,
  );
  assert.equal((await raw("SELECT count(*) n FROM contacts"))[0].n, 5);
  assert.ok(
    (await raw("SELECT expires_at FROM rate_limits LIMIT 1"))[0].expires_at >
      2 ** 31,
  );
});

test("products and appointments support admin create, edit and search", async () => {
  const cookie = await admin();
  const product = {
    kind: "product",
    slug: "pg-bag",
    title: "PG Bag",
    summary: "Handcrafted bag",
    status: "published",
    data: { price: 49900, stock: 3, images: ["/images/community.jpg"] },
  };
  const saved = await request("admin/products", {
    method: "POST",
    cookie,
    data: product,
  });
  assert.equal(saved.status, 201, JSON.stringify(saved.data));
  assert.equal(
    (
      await request(`admin/products/${saved.data.id}`, {
        method: "PATCH",
        cookie,
        data: { ...product, title: "Edited PG Bag" },
      })
    ).status,
    200,
  );
  const appt = await request("admin/appointments", {
    method: "POST",
    cookie,
    data: {
      title: "PG Meeting",
      name: "Test Guest",
      email: "guest@pg.test",
      phone: "",
      starts_at: "2026-12-01T05:00:00.000Z",
      duration: 30,
      location: "Office",
      notes: "Private",
      status: "scheduled",
    },
  });
  assert.equal(appt.status, 201, JSON.stringify(appt.data));
  const list = await request("admin/appointments?q=pg%20meeting", { cookie });
  assert.equal(list.data.total, 1);
});

async function stockFixture() {
  await raw(
    "INSERT INTO users(id,name,email,password,created_at) VALUES('buyer','Buyer','buyer@pg.test','hash','now')",
  );
  await raw(
    "INSERT INTO content(id,kind,slug,title,data,created_at,updated_at) VALUES('product','product','stock-product','Stock product','{\"stock\":3}','now','now')",
  );
}
const stock = async () =>
  JSON.parse((await raw("SELECT data FROM content WHERE id='product'"))[0].data)
    .stock;
const order = (id, quantity) =>
  db.batch([
    db
      .prepare(
        "INSERT INTO store_orders(id,user_id,reference,amount,status,address,created_at) VALUES(?,'buyer',?,100,'payment_pending','Address','now')",
      )
      .bind(id, id),
    db
      .prepare("INSERT INTO store_items VALUES(?,?,'product',?,100)")
      .bind("item-" + id, id, quantity),
  ]);
test("stock reservation, release, late payment and failed batches remain atomic", async () => {
  await stockFixture();
  await order("one", 2);
  assert.equal(await stock(), 1);
  await assert.rejects(order("two", 2), /Insufficient product stock/);
  assert.equal((await raw("SELECT count(*) n FROM store_orders"))[0].n, 1);
  assert.equal(await stock(), 1);
  await raw("UPDATE store_orders SET status='expired' WHERE id='one'");
  assert.equal(await stock(), 3);
  await raw("UPDATE store_orders SET status='paid' WHERE id='one'");
  assert.equal(await stock(), 1);
  await raw("UPDATE store_orders SET status='paid' WHERE id='one'");
  assert.equal(await stock(), 1);
});

test("late capture with insufficient stock rolls back without changing the order", async () => {
  await stockFixture();
  await order("one", 2);
  await raw("UPDATE store_orders SET status='cancelled' WHERE id='one'");
  await order("two", 3);
  await assert.rejects(
    raw("UPDATE store_orders SET status='paid' WHERE id='one'"),
    /Insufficient product stock/,
  );
  assert.equal(await stock(), 0);
  assert.equal(
    (await raw("SELECT status FROM store_orders WHERE id='one'"))[0].status,
    "cancelled",
  );
});

test("conflict-ignore does not hide foreign key failures and batch changes count is correct", async () => {
  await assert.rejects(
    db
      .prepare(
        "INSERT OR IGNORE INTO user_roles VALUES('bad','missing','missing')",
      )
      .run(),
    /foreign key/,
  );
  const results = await db.batch([
    db.prepare("INSERT OR IGNORE INTO settings VALUES('one','value','now')"),
    db.prepare("INSERT OR IGNORE INTO settings VALUES('one','other','now')"),
  ]);
  assert.deepEqual(
    results.map((row) => row.meta.changes),
    [1, 0],
  );
  await assert.rejects(db.prepare("SELECT ?").run(), /parameter count/);
});

test("SQLite snapshot import preserves every record, password hash and already reserved stock", async () => {
  const filename = `outputs/transfer-fixture-${process.pid}.sqlite`;
  await rm(filename, { force: true });
  const source = new DatabaseSync(filename);
  try {
    for (const file of (await readdir("tests/fixtures/sqlite"))
      .filter((name) => name.endsWith(".sql"))
      .sort())
      source.exec(await readFile(`tests/fixtures/sqlite/${file}`, "utf8"));
    source.exec(
      "INSERT INTO users(id,name,email,password,created_at) VALUES('buyer','Buyer','buyer@pg.test','unchanged-hash','now'); INSERT INTO content(id,kind,slug,title,data,created_at,updated_at) VALUES('product','product','product','Product','{\"stock\":3}','now','now'); INSERT INTO store_orders VALUES('order','buyer','order',100,'payment_pending','Address','now'); INSERT INTO store_items VALUES('item','order','product',2,100);",
    );
  } finally {
    source.close();
  }
  const snapshot = readSqliteSnapshot(filename);
  await importSnapshot(sql, snapshot);
  assert.equal(
    await stock(),
    1,
    "import must not reserve existing stock twice",
  );
  assert.equal(
    (await raw("SELECT password FROM users WHERE id='buyer'"))[0].password,
    "unchanged-hash",
  );
  for (const table of snapshot.tables) {
    assert.equal(
      rowDigest(
        await raw(`SELECT * FROM "${table.name}" ORDER BY id COLLATE "C"`),
        table.columns,
      ),
      table.checksum,
      table.name,
    );
  }
  await assert.rejects(
    importSnapshot(sql, snapshot),
    /Destination is not empty/,
  );
  assert.equal(await stock(), 1);
  await raw("UPDATE store_orders SET status='cancelled' WHERE id='order'");
  assert.equal(await stock(), 3, "stock trigger must be enabled after import");
});

const pngBytes = (size = 8) => { const bytes = new Uint8Array(size); bytes.set([137,80,78,71,13,10,26,10]); return bytes; };
async function mediaTicket(cookie, bytes = pngBytes()) {
  const response = await request("uploads", { method: "POST", cookie, data: {
    purpose: "media", files: [{ field: "file", name: "photo.png", type: "image/png", size: bytes.length }],
  }});
  assert.equal(response.status, 201, JSON.stringify(response.data));
  const ticket = response.data.tickets[0];
  objects.set("staging/" + ticket.id, bytes);
  return ticket;
}
const mediaSubmission = (ticket) => ({ fields: [["alt", "Upload test"], ["visibility", "private"]], uploads: [{ id: ticket.id, token: ticket.token }] });

test("direct 8 MB upload is validated, persisted, private and single-use", async () => {
  const cookie = await admin();
  const bytes = pngBytes(8_000_000);
  const ticket = await mediaTicket(cookie, bytes);
  const submission = mediaSubmission(ticket);
  assert.ok(JSON.stringify(submission).length < 1000, "completion never carries file bytes through the function");
  const result = await request("media", { method: "POST", cookie, data: submission });
  assert.equal(result.status, 201, JSON.stringify(result.data));
  const [media] = await raw("SELECT * FROM media WHERE id=$1", [result.data.id]);
  assert.equal(media.size, 8_000_000);
  assert.deepEqual(objects.get(media.key), bytes);
  assert.equal(objects.has("staging/" + ticket.id), false);
  assert.equal((await request("media/" + media.id)).status, 401);
  const signed = await request("media/" + media.id, { cookie });
  assert.equal(signed.status, 302);
  assert.match(signed.location, /storage\/v1\/object\/sign/);
  assert.equal((await request("media", { method: "POST", cookie, data: submission })).status, 403);
  assert.equal((await raw("SELECT count(*) n FROM media"))[0].n, 1);
});

test("upload capabilities enforce authorization, origin, purpose, ownership and expiry", async () => {
  const intent = { purpose: "media", files: [{ field: "file", name: "test.png", type: "image/png", size: 8 }] };
  assert.equal((await request("uploads", { method: "POST", data: intent })).status, 401);
  const cookie = await admin();
  assert.equal((await request("uploads", { method: "POST", cookie, headers: { origin: "https://attacker.test" }, data: intent })).status, 403);
  const ticket = await mediaTicket(cookie);
  const invalid = mediaSubmission({ ...ticket, token: "0".repeat(64) });
  assert.equal((await request("media", { method: "POST", cookie, data: invalid })).status, 403);
  assert.equal((await request("partnerships", { method: "POST", data: { fields: [], uploads: mediaSubmission(ticket).uploads } })).status, 403);
  await raw("UPDATE wbf_internal.upload_tickets SET owner_id='another-account' WHERE id=$1", [ticket.id]);
  assert.equal((await request("media", { method: "POST", cookie, data: mediaSubmission(ticket) })).status, 403);
  const expired = await mediaTicket(cookie);
  await raw("UPDATE wbf_internal.upload_tickets SET expires_at=0 WHERE id=$1", [expired.id]);
  assert.equal((await request("media", { method: "POST", cookie, data: mediaSubmission(expired) })).status, 403);
  await pg.exec("SET ROLE anon");
  try { await assert.rejects(raw("SELECT * FROM wbf_internal.upload_tickets"), /permission denied/); }
  finally { await pg.exec("RESET ROLE"); }
});

test("direct uploads reject mismatched sizes, signatures and oversize intents", async () => {
  const cookie = await admin();
  const oversized = await request("uploads", { method: "POST", cookie, data: { purpose: "media", files: [{ field: "file", name: "huge.png", type: "image/png", size: 8_000_001 }] } });
  assert.equal(oversized.status, 413);
  const fake = await mediaTicket(cookie, new TextEncoder().encode("<script>fake image</script>"));
  assert.equal((await request("media", { method: "POST", cookie, data: mediaSubmission(fake) })).status, 400);
  const mismatch = await mediaTicket(cookie);
  objects.set("staging/" + mismatch.id, pngBytes(100));
  assert.equal((await request("media", { method: "POST", cookie, data: mediaSubmission(mismatch) })).status, 400);
  assert.equal((await raw("SELECT count(*) n FROM media"))[0].n, 0);
  assert.equal(objects.size, 0);
});

test("simultaneous completions cannot publish the same upload twice", async () => {
  const cookie = await admin(), ticket = await mediaTicket(cookie);
  const results = await Promise.all([1,2].map(() => request("media", { method: "POST", cookie, data: mediaSubmission(ticket) })));
  assert.equal(results.filter((r) => r.status === 201).length, 1);
  assert.ok(results.some((r) => [403,409].includes(r.status)));
  assert.equal((await raw("SELECT count(*) n FROM media"))[0].n, 1);
});

test("anonymous partnership documents use direct uploads and remain staff-only", async () => {
  const bytes = new TextEncoder().encode("%PDF-1.4\nA proposal");
  const intent = await request("uploads", { method: "POST", data: { purpose: "partnerships", files: [{ field: "documents", name: "proposal.pdf", type: "application/pdf", size: bytes.length }] } });
  assert.equal(intent.status, 201);
  const ticket = intent.data.tickets[0];
  objects.set("staging/" + ticket.id, bytes);
  const fields = Object.entries({ name: "Test Partner", email: "partner@pg.test", organization: "Community Partners", location: "Patna", phone: "+91 9876543210", partnerType: "Corporate / CSR Partner", focus: "Education & Digital Literacy", model: "Funding / CSR Support", message: "A partnership proposal.", consent: "yes" });
  const response = await request("partnerships", { method: "POST", data: { fields, uploads: [{ id: ticket.id, token: ticket.token }] } });
  assert.equal(response.status, 201, JSON.stringify(response.data));
  const [contact] = await raw("SELECT * FROM contacts");
  const path = `partner-documents/${contact.id}/0.pdf`;
  assert.equal((await request(path)).status, 401);
  const cookie = await admin();
  const download = await request(path, { cookie });
  assert.equal(download.status, 302);
  assert.match(download.location, /download=partner-document-0.pdf/);
  assert.deepEqual(objects.get(path), bytes);
});

test("scheduled cleanup requires its secret and waits beyond signed URL lifetime", async () => {
  const cookie = await admin(), old = await mediaTicket(cookie), fresh = await mediaTicket(cookie);
  await raw("UPDATE wbf_internal.upload_tickets SET cleanup_after=0 WHERE id=$1", [old.id]);
  assert.equal((await request("cron/uploads")).status, 401);
  assert.equal(objects.size, 2);
  const response = await request("cron/uploads", { headers: { authorization: "Bearer " + config.CRON_SECRET } });
  assert.equal(response.status, 200);
  assert.equal(response.data.removed, 1);
  assert.equal(objects.has("staging/" + old.id), false);
  assert.equal(objects.has("staging/" + fresh.id), true);
});
