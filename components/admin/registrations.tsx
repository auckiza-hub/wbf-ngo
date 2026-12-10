"use client";
import { useEffect, useState } from "react";
import {
  ClipboardList,
  Copy,
  Check,
  X,
  RefreshCw,
  Eye,
  EyeOff,
} from "@/components/icons";
import { api } from "@/lib/client";
import { registrationTypes, niceDate } from "@/lib/content";
import { useSite } from "../site/context";
import { Field, Notice, Loading, Empty, Status } from "../site/shared";
type Registration = {
  id: string;
  reference: string;
  name: string;
  email: string;
  phone: string;
  kind: string;
  status: string;
  note: string;
  created_at: string;
  reviewer_name?: string;
  active: number;
  verified: number;
};
type Credentials = {
  email: string;
  password: string;
  name: string;
  loginPath: string;
  registrationType: string;
};
export function Registrations() {
  const { user } = useSite();
  const [items, setItems] = useState<Registration[]>([]),
    [total, setTotal] = useState(0),
    [pages, setPages] = useState(1),
    [page, setPage] = useState(1),
    [query, setQuery] = useState(""),
    [status, setStatus] = useState("pending"),
    [kind, setKind] = useState("");
  const [loading, setLoading] = useState(true),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [record, setRecord] = useState<Registration | null>(null),
    [note, setNote] = useState(""),
    [credentials, setCredentials] = useState<Credentials | null>(null),
    [show, setShow] = useState(false),
    [copied, setCopied] = useState(false);
  const isAdmin = user?.account_type === "admin";
  async function load() {
    setLoading(true);
    try {
      const data = await api(
        "admin/registrations?" +
          new URLSearchParams({ q: query, status, kind, page: String(page) }),
      );
      setItems(data.items);
      setTotal(data.total);
      setPages(data.pages);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (!isAdmin) return;
    const timer = setTimeout(() => load(), 180);
    return () => clearTimeout(timer);
  }, [isAdmin, page, query, status, kind]);
  async function decide(action: string) {
    if (!record) return;
    setBusy(true);
    setError("");
    try {
      const result = await api("admin/registrations/" + record.id, "POST", {
        action,
        note,
      });
      setCredentials(result.credentials || null);
      setShow(false);
      setCopied(false);
      setMessage(
        action === "reject"
          ? "Registration rejected. The account remains inactive."
          : action === "approve"
            ? "Registration approved. Login credentials are ready to share privately."
            : "A new password has been generated. The previous password and sessions no longer work.",
      );
      setRecord(null);
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (!isAdmin)
    return (
      <Empty
        title="Administrator access required"
        text="Only Admin can review registrations and generate login credentials."
      />
    );
  return (
    <div className="registration-manager">
      <div className="employee-intro">
        <div>
          <span className="employee-intro-icon">
            <ClipboardList size={28} />
          </span>
          <h2>Review registrations. Welcome your community.</h2>
          <p>
            Volunteer, Internship and Apprenticeship requests arrive here.
            Review each request, then approve and generate credentials for the
            same Student account.
          </p>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            setError("");
            load();
          }}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>
      {error && !record && <Notice error>{error}</Notice>}
      {message && <Notice>{message}</Notice>}
      {credentials && (
        <section
          className="registration-credentials"
          aria-label="Generated login credentials"
        >
          <div className="registration-credentials-heading">
            <h3>Login credentials · {credentials.name}</h3>
            <button
              className="icon-button"
              aria-label="Dismiss login credentials"
              onClick={() => setCredentials(null)}
            >
              <X size={18} />
            </button>
          </div>
          <p>
            Shown only after generation. Copy and share privately with the
            applicant.
          </p>
          <dl>
            <dt>Login email</dt>
            <dd>{credentials.email}</dd>
            <dt>Password</dt>
            <dd>
              <code>{show ? credentials.password : "••••••••••••••••"}</code>
              <button
                className="icon-button"
                aria-label={
                  show ? "Hide generated password" : "Show generated password"
                }
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </dd>
          </dl>
          <button
            className="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  `WBF ${credentials.registrationType} registration approved\nLogin: ${location.origin}${credentials.loginPath}\nEmail: ${credentials.email}\nPassword: ${credentials.password}\nPlease change your password in My Account > Settings after signing in.`,
                );
                setCopied(true);
              } catch {
                setError(
                  "Could not copy. Use Show generated password to copy the credentials manually.",
                );
              }
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}{" "}
            {copied ? "Copied" : "Copy login credentials"}
          </button>
          <p className="field-help">
            The user signs in through Student login. Their approved program
            access appears in My Account. Email verification remains separate.
          </p>
        </section>
      )}
      <div className="registration-toolbar">
        <Field label="Search registrations">
          <input
            type="search"
            placeholder="Name, email or reference…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
        </Field>
        <Field label="Registration type">
          <select
            value={kind}
            onChange={(e) => {
              setKind(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All types</option>
            {registrationTypes.map(([id, label]) => (
              <option value={id} key={id}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Registration status">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending review</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </Field>
      </div>
      <p className="field-help" role="status">
        {total} registrations
      </p>
      {loading ? (
        <Loading />
      ) : items.length ? (
        <div className="table-scroll admin-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Registering as</th>
                <th>Status</th>
                <th>Submitted</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                    <small>{item.email}</small>
                    <small>{item.phone || "No phone provided"}</small>
                  </td>
                  <td>
                    {registrationTypes.find(([id]) => id === item.kind)?.[1]}
                  </td>
                  <td>
                    <Status status={item.status} />
                  </td>
                  <td>{niceDate(item.created_at)}</td>
                  <td>
                    <button
                      className="table-button"
                      onClick={() => {
                        setRecord(item);
                        setNote(item.note || "");
                        setError("");
                        setCredentials(null);
                      }}
                    >
                      {item.status === "pending"
                        ? "Review request"
                        : "View registration"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty
          title="No registrations found"
          text="New requests appear here when applicants submit the registration form. Try another filter to see reviewed requests."
        />
      )}
      {pages > 1 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span>
            {page} / {pages}
          </span>
          <button disabled={page >= pages} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
      {record && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="registration-review-title"
        >
          <div className="editor-modal registration-review">
            <div className="modal-header">
              <div>
                <p className="eyebrow">REGISTRATION REVIEW</p>
                <h2 id="registration-review-title">{record.name}</h2>
              </div>
              <button
                autoFocus
                className="icon-button"
                aria-label="Close registration review"
                disabled={busy}
                onClick={() => setRecord(null)}
              >
                <X />
              </button>
            </div>
            {error && <Notice error>{error}</Notice>}
            <p>
              {record.email} · {record.phone || "No phone provided"}
            </p>
            <p>
              <strong>
                {registrationTypes.find(([id]) => id === record.kind)?.[1]}
              </strong>{" "}
              · <Status status={record.status} />
            </p>
            <p className="registration-reference">{record.reference}</p>
            <p className="field-help">
              Base role: Student. Approval enables {record.kind} access. No
              employee or administrator access is granted.
            </p>
            {record.reviewer_name && <p>Reviewed by {record.reviewer_name}</p>}
            <Field label="Review note (required when rejecting)">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={1000}
                rows={3}
                readOnly={record.status === "rejected"}
              />
            </Field>
            <div className="form-actions">
              {record.status === "pending" ? (
                <>
                  <button
                    className="button secondary"
                    disabled={busy}
                    onClick={() => decide("reject")}
                  >
                    Reject request
                  </button>
                  <button
                    className="button"
                    disabled={busy}
                    onClick={() => decide("approve")}
                  >
                    {busy ? "Processing…" : "Approve & generate credentials"}
                  </button>
                </>
              ) : (
                record.status === "approved" && (
                  <>
                    <p className="field-help">
                      Generating a replacement password signs out existing
                      sessions and invalidates the previous password.
                    </p>
                    <button
                      className="button"
                      disabled={busy || !record.active}
                      onClick={() => decide("regenerate")}
                    >
                      {busy ? "Generating…" : "Generate replacement password"}
                    </button>
                  </>
                )
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
