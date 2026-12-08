import type { Database } from "../../db/types";
import { all, audit, first, json, rate, requireUser, run } from "./core";
import { assert, body, clean, email, HttpError, now, uid } from "./security";
import {
  appointmentFormats,
  appointmentReference,
  appointmentStatuses,
  appointmentTopics,
} from "../appointments";

const optional = (value: unknown, max: number) =>
  value == null || (typeof value === "string" && !value.trim())
    ? ""
    : clean(value, max);

function appointmentDate(value: unknown) {
  const raw = String(value || "");
  assert(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\.000Z$/.test(raw) &&
      Number.isFinite(Date.parse(raw)),
    "Choose a valid appointment date and time.",
  );
  const result = new Date(raw).toISOString();
  assert(result === raw, "Choose a valid appointment date and time.");
  return result;
}

export async function requestAppointment(db: Database, req: Request) {
  await rate(db, req, "appointment-request", 5);
  const input = await body(req);
  assert(!input.website, "Please leave the spam protection field empty.");
  assert(
    input.consent === true,
    "Please agree to being contacted about your appointment.",
  );
  const name = clean(input.name, 100),
    address = email(input.email),
    phone = clean(input.phone, 30);
  assert(name.length >= 2, "Enter your full name.");
  assert(
    /^[+\d\s().-]{7,30}$/.test(phone) && phone.replace(/\D/g, "").length >= 7,
    "Enter a valid phone number.",
  );
  assert(appointmentTopics.includes(input.topic), "Choose a meeting topic.");
  assert(
    appointmentFormats.includes(input.format),
    "Choose how you would like to meet.",
  );
  const startsAt = appointmentDate(input.starts_at);
  const delay = Date.parse(startsAt) - Date.now();
  assert(
    delay > 0 && delay <= 180 * 86400000,
    "Choose a future date within the next six months.",
  );
  const message = clean(input.message, 1500),
    organization = optional(input.organization, 150);
  assert(
    message.length >= 10,
    "Tell us a little more about your meeting (at least 10 characters).",
  );
  const id = uid(),
    stamp = now();
  const notes = [
    "Website appointment request",
    organization ? "Organization: " + organization : "",
    message,
  ]
    .filter(Boolean)
    .join("\n\n");
  await run(
    db,
    "INSERT INTO appointments(id,title,name,email,phone,starts_at,duration,location,notes,status,created_by,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,'requested',NULL,?,?)",
    id,
    input.topic,
    name,
    address,
    phone,
    startsAt,
    30,
    input.format,
    notes,
    stamp,
    stamp,
  );
  await audit(db, null, "appointment.request", id);
  return json({ ok: true, reference: appointmentReference(id) }, 201);
}

export async function manageAppointments(
  db: Database,
  req: Request,
  id: string | undefined,
  url: URL,
) {
  const user = await requireUser(db, req, "inbox");
  if (req.method === "GET") {
    if (id) {
      const item = await first(db, "SELECT * FROM appointments WHERE id=?", id);
      assert(item, "Appointment not found.", 404);
      return json({ item });
    }
    const query = optional(url.searchParams.get("q"), 120);
    const status = url.searchParams.get("status") || "";
    assert(
      !status ||
        appointmentStatuses.includes(
          status as (typeof appointmentStatuses)[number],
        ),
      "Choose a valid status.",
    );
    const page = Math.max(
      1,
      Math.min(100000, Math.floor(Number(url.searchParams.get("page")) || 1)),
    );
    const clauses: string[] = [];
    const values: string[] = [];
    if (query) {
      clauses.push(
        "(title LIKE ? OR name LIKE ? OR email LIKE ? OR phone LIKE ?)",
      );
      values.push(...Array(4).fill(`%${query}%`));
    }
    if (status) {
      clauses.push("status=?");
      values.push(status);
    }
    const where = clauses.length ? " WHERE " + clauses.join(" AND ") : "";
    const { total } = await first(
      db,
      "SELECT COUNT(*) AS total FROM appointments" + where,
      ...values,
    );
    const items = await all(
      db,
      "SELECT * FROM appointments" +
        where +
        " ORDER BY starts_at DESC,id DESC LIMIT 20 OFFSET ?",
      ...values,
      (page - 1) * 20,
    );
    return json({ items, total, pages: Math.max(1, Math.ceil(total / 20)) });
  }
  if ((req.method === "POST" && !id) || (req.method === "PUT" && id)) {
    const input = await body(req);
    const title = clean(input.title, 160),
      name = clean(input.name, 100);
    const address = input.email ? email(input.email) : "";
    const phone = optional(input.phone, 30);
    assert(
      title.length >= 2 && name.length >= 2,
      "Enter an appointment purpose and attendee name.",
    );
    assert(address || phone, "Enter an email address or phone number.");
    assert(
      !phone ||
        (/^[+\d\s().-]{7,30}$/.test(phone) &&
          phone.replace(/\D/g, "").length >= 7),
      "Enter a valid phone number.",
    );
    const startsAt = appointmentDate(input.starts_at);
    const duration = Number(input.duration);
    assert(
      Number.isInteger(duration) && duration >= 15 && duration <= 480,
      "Duration must be between 15 and 480 minutes.",
    );
    assert(
      appointmentStatuses.includes(input.status),
      "Choose a valid appointment status.",
    );
    const location = optional(input.location, 250),
      notes = optional(input.notes, 2000);
    const stamp = now();
    if (id) {
      assert(
        await first(db, "SELECT id FROM appointments WHERE id=?", id),
        "Appointment not found.",
        404,
      );
      await run(
        db,
        "UPDATE appointments SET title=?,name=?,email=?,phone=?,starts_at=?,duration=?,location=?,notes=?,status=?,updated_at=? WHERE id=?",
        title,
        name,
        address,
        phone,
        startsAt,
        duration,
        location,
        notes,
        input.status,
        stamp,
        id,
      );
      await audit(db, user.id, "appointment.update", id, input.status);
    } else {
      id = uid();
      await run(
        db,
        "INSERT INTO appointments(id,title,name,email,phone,starts_at,duration,location,notes,status,created_by,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)",
        id,
        title,
        name,
        address,
        phone,
        startsAt,
        duration,
        location,
        notes,
        input.status,
        user.id,
        stamp,
        stamp,
      );
      await audit(db, user.id, "appointment.create", id, input.status);
    }
    return json({ ok: true, id }, req.method === "POST" ? 201 : 200);
  }
  throw new HttpError(405, "This appointment action is not supported.");
}
