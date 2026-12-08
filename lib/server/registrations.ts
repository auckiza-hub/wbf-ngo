import type { Database } from "../../db/types";
import { all, first, json, rate, requireUser } from "./core";
import {
  assert,
  body,
  clean,
  email,
  uid,
  now,
  randomToken,
  hashPassword,
} from "./security";
import { registrationTypes } from "../content";

export async function registerRequest(db: Database, req: Request) {
  await rate(db, req, "register", 6);
  const b = await body(req);
  const em = email(b.email),
    name = clean(b.name, 100);
  assert(
    registrationTypes.some(([kind]) => kind === b.registrationType),
    "Choose Volunteer, Internship or Apprenticeship.",
  );
  assert(
    b.consent === true,
    "Please accept the account terms and privacy notice.",
  );
  assert(
    !(await first(db, "SELECT id FROM users WHERE email=?", em)),
    "This email is already registered. Sign in, or contact the team about your existing request.",
    409,
  );
  const phone = String(b.phone || "").trim();
  assert(
    phone.length <= 30 && (!phone || /^[+\d\s()\-]{7,30}$/.test(phone)),
    "Enter a valid phone number.",
  );
  const userId = uid(),
    id = uid(),
    timestamp = now(),
    reference = "REG-" + id.replaceAll("-", "").toUpperCase();
  // No public password can activate a pending account. Admin issues credentials later.
  await db.batch([
    db
      .prepare(
        "INSERT INTO users(id,name,email,password,phone,active,created_at) VALUES(?,?,?,?,?,0,?)",
      )
      .bind(
        userId,
        name,
        em,
        await hashPassword(randomToken()),
        phone,
        timestamp,
      ),
    db
      .prepare(
        "INSERT INTO user_roles(id,user_id,role_id) VALUES(?,?,'student')",
      )
      .bind(uid(), userId),
    db
      .prepare(
        "INSERT INTO registration_requests(id,reference,user_id,kind,status,created_at,updated_at) VALUES(?,?,?,?,'pending',?,?)",
      )
      .bind(id, reference, userId, b.registrationType, timestamp, timestamp),
    db
      .prepare(
        "INSERT INTO audit_logs(id,user_id,action,target,detail,created_at) VALUES(?,?,'registration.request',?,?,?)",
      )
      .bind(uid(), userId, id, b.registrationType, timestamp),
  ]);
  return json(
    {
      ok: true,
      reference,
      status: "pending",
      message:
        "Your registration request has been submitted. Admin will review it and provide your login credentials after approval.",
    },
    201,
  );
}

export async function manageRegistrations(
  db: Database,
  req: Request,
  id: string | undefined,
  url: URL,
) {
  const admin = await requireUser(db, req, "users");
  assert(
    admin.account_type === "admin" && admin.roles.includes("admin"),
    "Only Admin can review registrations and issue credentials.",
    403,
  );
  if (req.method === "GET") {
    const conditions = ["1=1"],
      values: any[] = [];
    const q = (url.searchParams.get("q") || "").trim().slice(0, 150),
      status = url.searchParams.get("status"),
      kind = url.searchParams.get("kind");
    if (q) {
      conditions.push(
        "(u.name LIKE ? OR u.email LIKE ? OR r.reference LIKE ?)",
      );
      values.push(...Array(3).fill("%" + q + "%"));
    }
    if (status) {
      assert(
        ["pending", "approved", "rejected"].includes(status),
        "Invalid status.",
      );
      conditions.push("r.status=?");
      values.push(status);
    }
    if (kind) {
      assert(
        registrationTypes.some(([k]) => k === kind),
        "Invalid registration type.",
      );
      conditions.push("r.kind=?");
      values.push(kind);
    }
    if (id) {
      conditions.push("r.id=?");
      values.push(id);
    }
    const where = conditions.join(" AND "),
      page = Math.max(1, Math.floor(Number(url.searchParams.get("page")) || 1)),
      limit = 20;
    const count = await first(
      db,
      `SELECT COUNT(*) total FROM registration_requests r JOIN users u ON u.id=r.user_id WHERE ${where}`,
      ...values,
    );
    const items = await all(
      db,
      `SELECT r.id,r.reference,r.user_id,r.kind,r.status,r.note,r.created_at,r.updated_at,u.name,u.email,u.phone,u.active,u.verified,reviewer.name AS reviewer_name FROM registration_requests r JOIN users u ON u.id=r.user_id LEFT JOIN users reviewer ON reviewer.id=r.reviewer_id WHERE ${where} ORDER BY CASE r.status WHEN 'pending' THEN 0 ELSE 1 END,r.created_at DESC LIMIT ? OFFSET ?`,
      ...values,
      limit,
      (page - 1) * limit,
    );
    return json({
      items,
      total: count.total,
      page,
      pages: Math.max(1, Math.ceil(count.total / limit)),
    });
  }
  assert(req.method === "POST" && id, "Unsupported registration action.", 405);
  await rate(db, req, "registration-review:" + admin.id, 40);
  const b = await body(req);
  assert(
    ["approve", "reject", "regenerate"].includes(b.action),
    "Choose an approval action.",
  );
  const record = await first(
    db,
    "SELECT r.*,u.email,u.name,u.active,u.account_type FROM registration_requests r JOIN users u ON u.id=r.user_id WHERE r.id=?",
    id,
  );
  assert(record, "Registration not found.", 404);
  assert(
    record.account_type === "student",
    "Only Student registrations can be processed.",
  );
  const regenerating = b.action === "regenerate",
    approving = b.action === "approve";
  assert(
    regenerating
      ? record.status === "approved" && record.active
      : record.status === "pending",
    regenerating
      ? "Only an active approved account can receive a new password."
      : "This request has already been reviewed.",
    409,
  );
  const note = String(b.note || "").trim();
  assert(note.length <= 1000, "Keep the review note under 1,000 characters.");
  if (b.action === "reject")
    assert(note.length > 0, "Add a reason for rejection.");
  const secret =
    b.action === "reject" ? null : "Wbf!" + randomToken().slice(0, 24);
  const hash = secret ? await hashPassword(secret) : null,
    claim = uid(),
    timestamp = now(),
    status = b.action === "reject" ? "rejected" : "approved";
  const actions = [
    db
      .prepare(
        "UPDATE registration_requests SET status=?,note=?,reviewer_id=?,decision_token=?,updated_at=? WHERE id=? AND status=? AND decision_token IS NOT DISTINCT FROM ?",
      )
      .bind(
        status,
        note,
        admin.id,
        claim,
        timestamp,
        id,
        record.status,
        record.decision_token,
      ),
  ];
  if (secret) {
    actions.push(
      db
        .prepare(
          `UPDATE users SET password=?${approving ? ",active=1" : ""} WHERE id=? AND EXISTS(SELECT 1 FROM registration_requests WHERE id=? AND decision_token=?)`,
        )
        .bind(hash, record.user_id, id, claim),
    );
    if (approving)
      actions.push(
        db
          .prepare(
            "INSERT OR IGNORE INTO user_roles(id,user_id,role_id) SELECT ?,?,? WHERE EXISTS(SELECT 1 FROM registration_requests WHERE id=? AND decision_token=?)",
          )
          .bind(uid(), record.user_id, record.kind, id, claim),
      );
    actions.push(
      db
        .prepare(
          "DELETE FROM sessions WHERE user_id=? AND EXISTS(SELECT 1 FROM registration_requests WHERE id=? AND decision_token=?)",
        )
        .bind(record.user_id, id, claim),
    );
  }
  actions.push(
    db
      .prepare(
        "INSERT INTO audit_logs(id,user_id,action,target,detail,created_at) SELECT ?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM registration_requests WHERE id=? AND decision_token=?)",
      )
      .bind(
        uid(),
        admin.id,
        "registration." + b.action,
        id,
        JSON.stringify({ kind: record.kind, note }),
        timestamp,
        id,
        claim,
      ),
  );
  const result = await db.batch(actions);
  assert(
    result[0].meta.changes === 1,
    "Another administrator already updated this request. Refresh before trying again.",
    409,
  );
  return json({
    ok: true,
    status,
    ...(secret
      ? {
          credentials: {
            email: record.email,
            password: secret,
            loginPath: "/login/?type=student",
            name: record.name,
            registrationType: record.kind,
          },
        }
      : {}),
  });
}
