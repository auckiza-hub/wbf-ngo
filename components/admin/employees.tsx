"use client";
import { useEffect, useState } from "react";
import {
  UserRoundPlus,
  Search,
  UsersRound,
  ShieldCheck,
  ShoppingBag,
  X,
  Eye,
  EyeOff,
  RefreshCw,
  Copy,
  Check,
} from "@/components/icons";
import { api } from "@/lib/client";
import { useSite } from "../site/context";
import { Field, Notice, Loading, Empty, Status } from "../site/shared";
import { niceDate } from "@/lib/content";

const roles = [
  {
    id: "store_employee",
    label: "Products only",
    note: "Create, edit and publish product listings and upload product images.",
  },
  {
    id: "editor",
    label: "Content editor",
    note: "Manage website content and media.",
  },
  {
    id: "staff",
    label: "Community staff",
    note: "Manage applications and contact inquiries.",
  },
  {
    id: "donation_manager",
    label: "Donation manager",
    note: "Manage donations and E-Store orders.",
  },
  {
    id: "volunteer_manager",
    label: "Volunteer manager",
    note: "Review and manage applications.",
  },
];
type Employee = {
  id: string;
  name: string;
  email: string;
  employee_id: string;
  phone: string;
  roles: string[];
  active: number;
  verified: number;
  created_at: string;
  last_login_at?: string;
};
export function Employees() {
  const { user } = useSite();
  const [items, setItems] = useState<Employee[]>([]),
    [total, setTotal] = useState(0),
    [page, setPage] = useState(1),
    [pages, setPages] = useState(1),
    [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [form, setForm] = useState<Employee | "new" | null>(null),
    [busy, setBusy] = useState(false),
    [role, setRole] = useState("store_employee"),
    [showPassword, setShowPassword] = useState(false),
    [password, setPassword] = useState(""),
    [credentials, setCredentials] = useState<{
      email: string;
      employeeId: string;
      password: string;
    } | null>(null),
    [copied, setCopied] = useState(false);
  const [rolePermissions, setRolePermissions] = useState<
    { role_id: string; permission_id: string }[] | null
  >(null);
  const isAdmin = user?.roles?.includes("admin");
  async function load() {
    try {
      const result = await api(
        "admin/users?" +
          new URLSearchParams({ staff: "1", q: query, page: String(page) }),
      );
      setItems(result.items);
      setTotal(result.total);
      setPages(result.pages);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not load employees.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    if (!isAdmin) return;
    const timer = setTimeout(() => load(), 180);
    return () => clearTimeout(timer);
  }, [query, page, isAdmin]);
  useEffect(() => {
    if (!isAdmin) return;
    api("admin/settings")
      .then((result) => setRolePermissions(result.permissions))
      .catch(() => {});
  }, [isAdmin]);
  function open(employee: Employee | "new") {
    setForm(employee);
    setRole(
      employee === "new"
        ? "store_employee"
        : employee.roles.find((id) => roles.some((role) => role.id === id)) ||
            "store_employee",
    );
    setPassword("");
    setShowPassword(false);
    setError("");
    setCredentials(null);
    setCopied(false);
  }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      if (form === "new") {
        const created = await api("admin/users", "POST", {
          ...values,
          role,
          password,
        });
        setCredentials({
          email: String(values.email),
          employeeId: created.employeeId,
          password,
        });
        setMessage(
          "Employee account created. Share their sign-in details privately.",
        );
      } else if (form) {
        await api("admin/users/" + form.id, "PATCH", {
          role,
          active: values.active === "on",
          verified: !!form.verified,
        });
        setMessage(
          "Employee access updated. Existing sessions have been signed out.",
        );
      }
      setForm(null);
      setPassword("");
      await load();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not save employee.",
      );
    } finally {
      setBusy(false);
    }
  }
  if (!isAdmin)
    return (
      <Empty
        title="Administrator access required"
        text="Only administrators can create and manage employee accounts."
        href="/admin/"
        label="Back to workspace"
      />
    );
  const selected = roles.find((item) => item.id === role)!;
  return (
    <div className="employee-manager">
      <div className="employee-intro">
        <div>
          <span className="employee-intro-icon">
            <UsersRound size={28} />
          </span>
          <h2>Your team, the right access.</h2>
          <p>
            Create employee accounts with a unique Employee ID and assign the
            work they need to manage. Product employees get access to products
            only.
          </p>
        </div>
        <button className="button" onClick={() => open("new")}>
          <UserRoundPlus size={18} />
          Create employee
        </button>
      </div>
      {error && !form && <Notice error>{error}</Notice>}
      {message && <Notice>{message}</Notice>}
      {credentials && (
        <div className="employee-credentials">
          <ShieldCheck size={23} />
          <div>
            <strong>Sign-in details are ready</strong>
            <p>
              Employee ID: {credentials.employeeId} · Password is available to
              copy until you leave this page.
            </p>
          </div>
          <button
            className="button secondary small"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  `WBF employee sign-in\n${location.origin}/login/?type=employee\nEmployee ID: ${credentials.employeeId}\nPassword: ${credentials.password}`,
                );
                setCopied(true);
              } catch {
                setError(
                  "Clipboard unavailable. Please use the password you entered.",
                );
              }
            }}
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}{" "}
            {copied ? "Copied" : "Copy sign-in details"}
          </button>
          <button
            className="icon-button"
            aria-label="Dismiss sign-in details"
            onClick={() => setCredentials(null)}
          >
            <X size={17} />
          </button>
        </div>
      )}
      <div className="employee-toolbar">
        <label>
          <Search size={18} />
          <input
            aria-label="Search employees"
            placeholder="Search by name, email or Employee ID…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
          />
        </label>
        <span>
          {total} {total === 1 ? "employee" : "employees"}
        </span>
        <button
          className="button secondary small"
          onClick={() => {
            setError("");
            load();
          }}
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>
      {loading ? (
        <Loading />
      ) : items.length ? (
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Employee</th>
                <th>Assigned work</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Last sign-in</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((employee) => (
                <tr key={employee.id}>
                  <td>
                    <div className="employee-person">
                      <span>{employee.name.slice(0, 1).toUpperCase()}</span>
                      <div>
                        <strong>{employee.name}</strong>
                        <small>{employee.email}</small>
                        <small className="employee-id">
                          ID: {employee.employee_id}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    {employee.roles
                      .map(
                        (id) =>
                          roles.find((role) => role.id === id)?.label || id,
                      )
                      .join(", ")}
                  </td>
                  <td>
                    <Status status={employee.active ? "active" : "inactive"} />
                  </td>
                  <td>{niceDate(employee.created_at)}</td>
                  <td>
                    {employee.last_login_at
                      ? new Date(employee.last_login_at).toLocaleString(
                          "en-IN",
                          {
                            timeZone: "Asia/Kolkata",
                            dateStyle: "medium",
                            timeStyle: "short",
                          },
                        ) + " IST"
                      : "Not signed in yet"}
                  </td>
                  <td>
                    <button
                      className="table-button"
                      onClick={() => open(employee)}
                    >
                      Manage access
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Empty
          title={query ? "No matching employees" : "Build your team"}
          text={
            query
              ? "Try a different name or email."
              : "Create your first employee and assign their work."
          }
        />
      )}
      {pages > 1 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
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
      {form && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="employee-form-title"
        >
          <div className="editor-modal employee-editor">
            <div className="modal-header">
              <div>
                <p className="eyebrow">EMPLOYEE ACCESS</p>
                <h2 id="employee-form-title">
                  {form === "new" ? "Create employee" : form.name}
                </h2>
              </div>
              <button
                autoFocus
                className="icon-button"
                aria-label="Close employee form"
                disabled={busy}
                onClick={() => setForm(null)}
              >
                <X />
              </button>
            </div>
            {error && <Notice error>{error}</Notice>}
            <form onSubmit={save}>
              {form === "new" && (
                <>
                  <Field
                    label="Full name"
                    name="name"
                    required
                    maxLength={100}
                    autoComplete="name"
                  />
                  <Field
                    label="Email address"
                    name="email"
                    type="email"
                    required
                    autoComplete="off"
                  />
                  <Field label="Phone number" name="phone" maxLength={30} />
                  <div className="employee-password">
                    <Field
                      label="Temporary password"
                      name="password"
                      required
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                        setPassword(event.target.value)
                      }
                      minLength={12}
                      maxLength={72}
                      autoComplete="new-password"
                    />
                    <button
                      type="button"
                      className="icon-button"
                      aria-label={
                        showPassword
                          ? "Hide temporary password"
                          : "Show temporary password"
                      }
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <button
                    className="inline-button"
                    type="button"
                    onClick={() => {
                      const bytes = crypto.getRandomValues(new Uint8Array(20));
                      const alphabet =
                        "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
                      setPassword(
                        "Wbf!" +
                          Array.from(
                            bytes,
                            (byte) => alphabet[byte % alphabet.length],
                          ).join(""),
                      );
                    }}
                  >
                    Generate a strong password
                  </button>
                  <p className="field-help">
                    At least 12 characters. Employees can change it from My
                    Account.
                  </p>
                </>
              )}
              <Field label="Assign work">
                <select
                  name="role"
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                >
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="employee-access-preview">
                <ShoppingBag size={22} />
                <div>
                  <strong>{selected.label}</strong>
                  <p>
                    {rolePermissions
                      ? "Access: " +
                        (rolePermissions
                          .filter((item) => item.role_id === role)
                          .map((item) =>
                            item.permission_id.replaceAll("_", " "),
                          )
                          .join(", ") ||
                          "No management access currently assigned. Customise this role in Settings.")
                      : selected.note}
                  </p>
                  {role === "store_employee" && (
                    <small>
                      No access to users, donations, settings or other
                      administration areas.
                    </small>
                  )}
                </div>
              </div>
              {form !== "new" && (
                <label className="check-label">
                  <input
                    type="checkbox"
                    name="active"
                    defaultChecked={!!form.active}
                  />
                  <span>
                    Employee account is active. Disable to revoke sign-in
                    access.
                  </span>
                </label>
              )}
              <button className="button full" disabled={busy}>
                {busy
                  ? "Saving…"
                  : form === "new"
                    ? "Create employee"
                    : "Save employee access"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
