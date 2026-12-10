"use client";
import { useEffect, useState, type FormEvent } from "react";
import { CalendarDays, Plus, RefreshCw, Search } from "@/components/icons";
import { api } from "@/lib/client";
import {
  appointmentLocalTime,
  appointmentStatuses,
  appointmentReference,
  type Appointment,
} from "@/lib/appointments";
import { Empty, Field, Loading, Notice, Status } from "../site/shared";

type Draft = Omit<Appointment, "id"> & { id?: string };
const blank = (): Draft => ({
  title: "",
  name: "",
  email: "",
  phone: "",
  starts_at: "",
  duration: 30,
  location: "",
  notes: "",
  status: "scheduled",
});
const dateFormat = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function Appointments() {
  const [items, setItems] = useState<Appointment[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [version, setVersion] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  useEffect(() => {
    let active = true;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const data = await api(
          "admin/appointments?" +
            new URLSearchParams({ q: query, status, page: String(page) }),
        );
        if (active) {
          setItems(data.items);
          setTotal(data.total);
          setPages(data.pages);
          setError("");
        }
      } catch (e) {
        if (active)
          setError(
            e instanceof Error ? e.message : "Unable to load appointments.",
          );
      } finally {
        if (active) setLoading(false);
      }
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, status, page, version]);
  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => (current ? { ...current, [key]: value } : current));
  }
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!draft || busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      // The form always represents India time, independent of the browser's timezone.
      const starts_at = new Date(draft.starts_at + ":00+05:30").toISOString();
      await api(
        "admin/appointments" + (draft.id ? "/" + draft.id : ""),
        draft.id ? "PUT" : "POST",
        { ...draft, starts_at },
      );
      setMessage(draft.id ? "Appointment updated." : "Appointment added.");
      setDraft(null);
      setVersion((n) => n + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save appointment.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className="appointments-manager"
      aria-label="Appointment management"
    >
      <div className="appointments-toolbar">
        <span>
          <CalendarDays size={19} aria-hidden="true" /> All appointment times
          are in IST (Asia/Kolkata).
        </span>
        <div>
          <button
            className="button secondary small"
            disabled={loading || busy}
            onClick={() => setVersion((n) => n + 1)}
          >
            <RefreshCw size={16} /> Refresh
          </button>
          {!draft && (
            <button
              className="button small"
              onClick={() => {
                setDraft(blank());
                setMessage("");
                setError("");
              }}
            >
              <Plus size={17} /> Add appointment
            </button>
          )}
        </div>
      </div>
      {error && <Notice error>{error}</Notice>}
      {message && <Notice>{message}</Notice>}
      {draft && (
        <form className="appointment-editor" onSubmit={save}>
          <h2>{draft.id ? "Edit appointment" : "New appointment"}</h2>
          <p>Provide a phone number or email address for the attendee.</p>
          <fieldset disabled={busy}>
            <div className="appointment-fields">
              <Field
                label="Meeting purpose"
                value={draft.title}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  update("title", e.target.value)
                }
                required
                minLength={2}
                maxLength={160}
                autoFocus
              />
              <Field
                label="Attendee name"
                value={draft.name}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  update("name", e.target.value)
                }
                required
                minLength={2}
                maxLength={100}
              />
              <Field
                label="Email"
                type="email"
                value={draft.email}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  update("email", e.target.value)
                }
                maxLength={254}
              />
              <Field
                label="Phone"
                type="tel"
                value={draft.phone}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  update("phone", e.target.value)
                }
                maxLength={30}
              />
              <Field
                label="Date and time (IST)"
                type="datetime-local"
                value={draft.starts_at}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  update("starts_at", e.target.value)
                }
                required
              />
              <Field
                label="Duration (minutes)"
                type="number"
                value={draft.duration}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  update("duration", Number(e.target.value))
                }
                min={15}
                max={480}
                step={1}
                required
              />
              <Field
                label="Location or meeting link"
                value={draft.location}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  update("location", e.target.value)
                }
                maxLength={250}
              />
              <Field label="Status">
                <select
                  value={draft.status}
                  onChange={(e) =>
                    update("status", e.target.value as Appointment["status"])
                  }
                >
                  {appointmentStatuses.map((value) => (
                    <option key={value} value={value}>
                      {value.charAt(0).toUpperCase() + value.slice(1)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Internal notes">
              <textarea
                value={draft.notes}
                onChange={(e) => update("notes", e.target.value)}
                rows={3}
                maxLength={2000}
              />
            </Field>
            <div className="appointment-form-actions">
              <button className="button" type="submit">
                {busy ? "Saving…" : "Save appointment"}
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => setDraft(null)}
              >
                Cancel editing
              </button>
            </div>
          </fieldset>
        </form>
      )}
      <div className="appointments-filters">
        <label className="search-field">
          <Search size={18} aria-hidden="true" />
          <input
            aria-label="Search appointments"
            placeholder="Search name, purpose, phone or email…"
            value={query}
            maxLength={120}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <select
          aria-label="Filter appointment status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          {appointmentStatuses.map((value) => (
            <option key={value} value={value}>
              {value.charAt(0).toUpperCase() + value.slice(1)}
            </option>
          ))}
        </select>
      </div>
      {loading ? (
        <Loading />
      ) : items.length ? (
        <>
          <p className="muted">
            {total} appointment{total === 1 ? "" : "s"} · Latest dates first
          </p>
          <div className="appointments-table">
            <table>
              <thead>
                <tr>
                  <th>Appointment</th>
                  <th>Attendee</th>
                  <th>Date & time (IST)</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.title}</strong>
                      <small>{appointmentReference(item.id)}</small>
                      <small>{item.location || "Location not specified"}</small>
                    </td>
                    <td>
                      {item.name}
                      <small>{item.email}</small>
                      <small>{item.phone}</small>
                    </td>
                    <td>
                      {dateFormat.format(new Date(item.starts_at))}
                      <small>{item.duration} minutes</small>
                    </td>
                    <td>
                      <Status status={item.status} />
                    </td>
                    <td>
                      <button
                        className="button secondary small"
                        disabled={busy}
                        aria-label={"Edit appointment: " + item.title}
                        onClick={() => {
                          setDraft({
                            ...item,
                            starts_at: appointmentLocalTime(item.starts_at),
                          });
                          setError("");
                          setMessage("");
                        }}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {pages > 1 && (
            <div className="pagination">
              <button
                className="button secondary small"
                disabled={page === 1}
                onClick={() => setPage((n) => n - 1)}
              >
                Previous
              </button>
              <span>
                Page {page} of {pages}
              </span>
              <button
                className="button secondary small"
                disabled={page >= pages}
                onClick={() => setPage((n) => n + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : (
        <Empty
          title={
            query || status ? "No matching appointments" : "No appointments yet"
          }
          text={
            query || status
              ? "Try a different search or status."
              : "Use Add appointment to schedule your first meeting."
          }
        />
      )}
    </section>
  );
}
