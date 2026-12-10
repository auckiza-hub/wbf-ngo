"use client";
import { WbfLogo } from "../site/brand-logos";
import { editorialImages, editorialImageProps, editorialAlt } from "@/lib/editorial-images";
import { useEffect, useState } from "react";
import {
  User,
  ClipboardList,
  Heart,
  Settings,
  LogOut,
  ArrowUpRight,
  Download,
  ShoppingBag,
  Home,
  Search,
  Bell,
  ArrowRight,
  ArrowLeft,
  CalendarDays,
  HelpCircle,
  Leaf,
  ShieldCheck,
  BarChart3,
  HandHeart,
  Menu,
  X,
} from "@/components/icons";
import { useSite } from "../site/context";
import { api } from "@/lib/client";
import { useMobileDrawer } from "@/hooks/use-mobile-drawer";
import {
  ButtonLink,
  Field,
  Notice,
  Loading,
  Status,
  Empty,
} from "../site/shared";
import { money, niceDate, studentAccessRoles } from "@/lib/content";
export function Account() {
  const { user, authLoading, refreshUser, content } = useSite();
  const [data, setData] = useState<any>(null),
    [tab, setTab] = useState("Overview"),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [sidebarOpen, setSidebarOpen] = useState(false),
    [months, setMonths] = useState(6),
    [today] = useState(() => new Date());
  useEffect(() => {
    const tabs: Record<string, string> = {
      profile: "My profile",
      applications: "Applications",
      donations: "Donations",
      settings: "Settings",
      updates: "Updates",
      store: "My orders",
    };
    const requested = new URLSearchParams(location.search).get("tab");
    if (requested && tabs[requested]) setTab(tabs[requested]);
  }, []);
  const selectTab = (next: string) => {
    setTab(next);
    setError("");
    setMessage("");
    setSidebarOpen(false);
  };
  const paidDonations = (data?.donations || []).filter(
    (d: any) => d.status === "paid",
  );
  const totalDonated = paidDonations.reduce(
    (sum: number, d: any) => sum + d.amount,
    0,
  );
  const monthlyActivity = Array.from({ length: months }, (_, index) => {
    const date = new Date(
      today.getFullYear(),
      today.getMonth() - months + index + 1,
      1,
    );
    const amount = paidDonations
      .filter((d: any) => {
        const created = new Date(d.created_at);
        return (
          created.getFullYear() === date.getFullYear() &&
          created.getMonth() === date.getMonth()
        );
      })
      .reduce((sum: number, d: any) => sum + d.amount, 0);
    return {
      label: date.toLocaleDateString("en-IN", { month: "short" }),
      amount,
    };
  });
  const maxActivity = Math.max(
    1,
    ...monthlyActivity.map((month) => month.amount),
  );
  const nextEvent = content
    .filter(
      (entry) =>
        entry.kind === "event" &&
        new Date(entry.data.start).getTime() >= today.getTime(),
    )
    .sort(
      (a, b) =>
        new Date(a.data.start).getTime() - new Date(b.data.start).getTime(),
    )[0];
  async function load() {
    try {
      setData(await api("profile"));
    } catch (e: any) {
      setError(e.message);
    }
  }
  useEffect(() => {
    if (user) load();
  }, [user?.id]);
  useMobileDrawer(sidebarOpen, setSidebarOpen, ".member-sidebar", ".member-main", ".member-menu", 650);
  async function save(e: React.FormEvent<HTMLFormElement>, password = false) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const form = e.currentTarget;
    try {
      const values = Object.fromEntries(new FormData(form));
      if (password && values.password !== values.confirm)
        throw new Error("Passwords do not match.");
      await api(
        password ? "profile/password" : "profile",
        password ? "POST" : "PATCH",
        values,
      );
      setMessage(
        password
          ? "Password changed. Other sessions have been signed out."
          : "Your profile is updated.",
      );
      await refreshUser();
      await load();
      if (password) form.reset();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  if (authLoading)
    return (
      <div className="member-guest">
        <Loading />
      </div>
    );
  if (!user)
    return (
      <div className="member-guest">
        <a className="member-return" href="/">
          <ArrowLeft size={17} /> Back to WBF
        </a>
        <Empty
          title="Your community account"
          text="Sign in to see applications, contributions and account details."
          href="/login/?next=/user/"
          label="Sign in"
        />
      </div>
    );
  const firstName = user.name?.trim().split(/\s+/)[0] || "friend";
  const initials =
    user.name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part: string) => part[0])
      .join("") || "W";
  return (
    <div className="member-shell">
      {sidebarOpen && <button type="button" className="workspace-menu-backdrop member-backdrop" aria-label="Dismiss account menu" onClick={() => setSidebarOpen(false)} />}
      <aside
        className={"member-sidebar" + (sidebarOpen ? " is-open" : "")}
        id="member-navigation"
      >
        <button type="button" className="workspace-menu-close member-drawer-close" aria-label="Close account navigation" onClick={() => setSidebarOpen(false)}><X size={22} /></button>
        <a href="/" className="member-brand">
          <WbfLogo size={45} />
          <span>
            <strong>WBF</strong>
            <small>People · Community · Change</small>
          </span>
        </a>
        <nav aria-label="Account navigation">
          {(
            [
              ["Overview", Home],
              ["My profile", User],
              ["Donations", Heart],
              ["Applications", ClipboardList],
              ["My orders", ShoppingBag],
              ["Updates", Bell],
              ["Settings", Settings],
            ] as const
          ).map(([label, Icon]) => (
            <button
              key={label}
              className={tab === label ? "active" : ""}
              aria-current={tab === label ? "page" : undefined}
              onClick={() => selectTab(label)}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
          <a href="/events/">
            <CalendarDays size={20} />
            Events
          </a>
          <a href="/contact/">
            <HelpCircle size={20} />
            Help &amp; support
          </a>
          {user.permissions?.length > 0 && (
            <a href="/admin/">
              <ShieldCheck size={20} />
              Administration
            </a>
          )}
        </nav>
        <div className="member-sidebar-bottom">
          <div className="member-purpose">
            <Leaf size={27} />
            <p>
              Together for a<br />
              <strong>better tomorrow.</strong>
            </p>
          </div>
          <a href="/" className="member-home">
            <ArrowLeft size={17} />
            Back to website
          </a>
          <button
            className="member-signout"
            onClick={async () => {
              try {
                await api("auth/logout", "POST", {});
                await refreshUser();
                location.assign("/");
              } catch (e: any) {
                setError(e.message);
              }
            }}
          >
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>
      <div className="member-main">
        <header className="member-header">
          <button
            className="member-menu"
            aria-label={
              sidebarOpen ? "Close account menu" : "Open account menu"
            }
            aria-expanded={sidebarOpen}
            aria-controls="member-navigation"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X /> : <Menu />}
          </button>
          <div className="member-heading">
            <h1>{tab === "Overview" ? "My Account" : tab}</h1>
            <p>
              Manage your profile, track your contributions and grow with our
              community.
            </p>
          </div>
          <div className="member-header-tools">
            <form action="/search/" role="search" className="member-search">
              <Search size={17} />
              <input
                name="q"
                aria-label="Search WBF"
                placeholder="Search causes, events…"
                required
              />
            </form>
            <button
              className="member-notifications"
              aria-label="Account updates"
              onClick={() => selectTab("Updates")}
            >
              <Bell size={21} />
              {data?.notifications.length > 0 && <span />}
            </button>
            <button
              className="member-person"
              onClick={() => selectTab("My profile")}
            >
              <span className="member-avatar">{initials}</span>
              <span>
                <strong>{user.name}</strong>
                <small>
                  {user.account_type === "student"
                    ? "Student"
                    : user.account_type === "employee"
                      ? "Employee"
                      : "Administrator"}
                </small>
              </span>
            </button>
          </div>
        </header>
        <div className="member-content">
          {error && <Notice error>{error}</Notice>}
          {message && <Notice>{message}</Notice>}
          {!user.verified && (
            <Notice>
              Your email is awaiting verification.{" "}
              <button
                className="inline-button"
                onClick={async () => {
                  try {
                    const r = await api("auth/resend", "POST", {});
                    setMessage(r.message);
                  } catch (e: any) {
                    setError(e.message);
                  }
                }}
              >
                Resend verification email
              </button>
            </Notice>
          )}
          {!data ? (
            error ? (
              <div className="member-card">
                <p>Your account details could not be loaded.</p>
                <button
                  className="button"
                  onClick={() => {
                    setError("");
                    load();
                  }}
                >
                  Try again
                </button>
              </div>
            ) : (
              <Loading />
            )
          ) : tab === "Overview" ? (
            <>
              <section
                className="member-access-card"
                aria-labelledby="account-access-title"
              >
                <div>
                  <p className="eyebrow">MY ACCESS</p>
                  <h2 id="account-access-title">
                    {user.account_type === "student"
                      ? "Student account"
                      : user.account_type === "employee"
                        ? "Employee account"
                        : "Administrator account"}
                  </h2>
                  <p>
                    {user.account_type === "student"
                      ? "Your base role stays Student. Additional access is managed by Admin on this same account."
                      : "Your workspace contains the features assigned to your account."}
                  </p>
                </div>
                <div className="member-access-badges">
                  {user.account_type === "student" ? (
                    <>
                      <span>Student · Permanent</span>
                      {studentAccessRoles.map((access) => (
                        <span
                          key={access}
                          className={
                            user.roles.includes(access) ? "enabled" : ""
                          }
                        >
                          {access.charAt(0).toUpperCase() + access.slice(1)} ·{" "}
                          {user.roles.includes(access)
                            ? "Enabled"
                            : "Not assigned"}
                        </span>
                      ))}
                      <a href="/contact/">Request additional access</a>
                    </>
                  ) : (
                    <>
                      <span>{user.employee_id || "Administrator"}</span>
                      <a href="/admin/">Open assigned workspace</a>
                    </>
                  )}
                </div>
              </section>
              <div className="member-overview-top">
                <section className="member-welcome" aria-label="Welcome back">
                  <div className="member-welcome-copy">
                    <p>Welcome back,</p>
                    <h2>
                      {firstName} <span aria-hidden="true">👋</span>
                    </h2>
                    <p>
                      Small acts, when done together,
                      <br />
                      create a big change.
                    </p>
                    <a className="member-primary" href="/our-work/">
                      Explore causes <ArrowRight size={17} />
                    </a>
                  </div>
                  <div className="member-welcome-bottom">
                    <span>
                      <Leaf size={21} />
                      Every act of care counts.
                    </span>
                    <span>
                      <HandHeart size={21} />
                      Together, we make a difference.
                    </span>
                  </div>
                </section>
                <div className="member-stats">
                  <article className="member-stat mint">
                    <span>
                      <HandHeart size={29} />
                    </span>
                    <div>
                      <p>Total contributed</p>
                      <strong>{money(totalDonated)}</strong>
                      <small>Verified test donations</small>
                    </div>
                  </article>
                  <article className="member-stat peach">
                    <span>
                      <ClipboardList size={28} />
                    </span>
                    <div>
                      <p>Your applications</p>
                      <strong>{data.applications.length}</strong>
                      <small>Your steps towards meaningful change</small>
                    </div>
                  </article>
                  <article className="member-stat blue">
                    <span>
                      <ShieldCheck size={28} />
                    </span>
                    <div>
                      <p>Account status</p>
                      <strong>{user.verified ? "Verified" : "Pending"}</strong>
                      <small>
                        {user.verified
                          ? "You’re ready to get involved."
                          : "Check your email to get started."}
                      </small>
                    </div>
                  </article>
                </div>
              </div>
              <div className="member-overview-grid">
                <section className="member-card member-activity">
                  <div className="member-card-heading">
                    <h2>
                      <BarChart3 size={21} />
                      Donation activity
                    </h2>
                    <select
                      aria-label="Donation activity period"
                      value={months}
                      onChange={(e) => setMonths(Number(e.target.value))}
                    >
                      <option value={3}>Last 3 months</option>
                      <option value={6}>Last 6 months</option>
                      <option value={12}>Last 12 months</option>
                    </select>
                  </div>
                  <p className="member-card-caption">
                    Verified test contributions · INR
                  </p>
                  <div
                    className="member-chart"
                    role="img"
                    aria-label={monthlyActivity
                      .map((month) => month.label + ": " + money(month.amount))
                      .join(", ")}
                  >
                    {monthlyActivity.map((month, index) => (
                      <div className="member-chart-column" key={index}>
                        <span className="member-chart-value">
                          {month.amount > 0 ? money(month.amount) : ""}
                        </span>
                        <div className="member-chart-track">
                          <span
                            style={{
                              height: `${(month.amount / maxActivity) * 100}%`,
                            }}
                          />
                        </div>
                        <span>{month.label}</span>
                      </div>
                    ))}
                  </div>
                  {monthlyActivity.every((month) => month.amount === 0) && (
                    <p className="member-chart-empty">
                      Your contributions will appear here.
                    </p>
                  )}
                </section>
                <section className="member-card">
                  <div className="member-card-heading">
                    <h2>Recent donations</h2>
                    <button onClick={() => selectTab("Donations")}>
                      View all <ArrowRight size={15} />
                    </button>
                  </div>
                  {data.donations.length ? (
                    data.donations.slice(0, 4).map((d: any) => (
                      <div className="member-donation-row" key={d.id}>
                        <span className="member-mini-icon">
                          <Heart size={19} />
                        </span>
                        <div>
                          <strong>{d.purpose}</strong>
                          <small>{niceDate(d.created_at)}</small>
                        </div>
                        <b>{money(d.amount)}</b>
                        <Status status={d.status} />
                      </div>
                    ))
                  ) : (
                    <div className="member-card-empty">
                      <Heart size={30} />
                      <h3>Your generosity starts here.</h3>
                      <p>
                        Your donations and acknowledgements will appear here.
                      </p>
                      <a href="/donate/">
                        Explore giving <ArrowRight size={15} />
                      </a>
                    </div>
                  )}
                </section>
                <section className="member-card">
                  <div className="member-card-heading">
                    <h2>
                      <Leaf size={20} />
                      Your participation
                    </h2>
                  </div>
                  <div className="member-participation">
                    <div>
                      <span>Applications submitted</span>
                      <strong>{data.applications.length}</strong>
                    </div>
                    <div>
                      <span>Approved applications</span>
                      <strong>
                        {
                          data.applications.filter(
                            (a: any) => a.status === "approved",
                          ).length
                        }
                      </strong>
                    </div>
                    <div>
                      <span>My orders</span>
                      <strong>{data.orders.length}</strong>
                    </div>
                  </div>
                  <a href="/get-involved/" className="member-impact-note">
                    <Leaf size={21} />
                    <span>
                      There’s a place for you.
                      <br />
                      <strong>Find your next way to contribute.</strong>
                    </span>
                    <ArrowRight size={17} />
                  </a>
                </section>
                <section className="member-card member-opportunity">
                  <div className="member-card-heading">
                    <h2>
                      <CalendarDays size={20} />
                      {nextEvent
                        ? "Upcoming community event"
                        : "Make your next move"}
                    </h2>
                    <a href="/events/">
                      View events <ArrowRight size={15} />
                    </a>
                  </div>
                  <div className="member-event">
                    <img
                      src={nextEvent?.image || editorialImages["cookies-planner"].src}
                      {...editorialImageProps(nextEvent?.image || editorialImages["cookies-planner"].src)}
                      alt={nextEvent ? editorialAlt(nextEvent.image) || nextEvent.title : editorialImages["cookies-planner"].alt}
                    />
                    <div>
                      <p className="member-event-kicker">
                        {nextEvent
                          ? niceDate(nextEvent.data.start)
                          : "YOUR TIME CAN MAKE A DIFFERENCE"}
                      </p>
                      <h3>
                        {nextEvent?.title || "A little of you can mean a lot."}
                      </h3>
                      <p>
                        {nextEvent?.data.location ||
                          "Share your time, experience and ideas with the community."}
                      </p>
                      <a
                        href={
                          nextEvent
                            ? "/events/" + nextEvent.slug + "/"
                            : "/become-a-volunteer/"
                        }
                        className="member-primary"
                      >
                        {nextEvent ? "View event" : "Explore volunteering"}
                        <ArrowRight size={16} />
                      </a>
                    </div>
                  </div>
                </section>
                <section className="member-card member-updates">
                  <div className="member-card-heading">
                    <h2>
                      <Bell size={20} />
                      Account updates
                    </h2>
                    <button onClick={() => selectTab("Updates")}>
                      View all <ArrowRight size={15} />
                    </button>
                  </div>
                  {data.notifications.length ? (
                    data.notifications.slice(0, 3).map((n: any) => (
                      <div className="member-update" key={n.id}>
                        <span className="member-update-dot" />
                        <div>
                          <strong>{n.subject}</strong>
                          <small>
                            {niceDate(n.created_at)} · Email {n.status}
                          </small>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="member-card-empty">
                      <Bell size={28} />
                      <p>
                        You’re all caught up. Your account updates will appear
                        here.
                      </p>
                    </div>
                  )}
                </section>
              </div>
            </>
          ) : tab === "Applications" ? (
            data.applications.length ? (
              data.applications.map((a: any) => (
                <div className="account-record" key={a.id}>
                  <div className="record-heading">
                    <div>
                      <p className="eyebrow">{a.kind}</p>
                      <h3>{a.reference}</h3>
                      <p>Submitted {niceDate(a.created_at)}</p>
                    </div>
                    <Status status={a.status} />
                  </div>
                  <div className="application-history">
                    {data.history
                      .filter((h: any) => h.application_id === a.id)
                      .map((h: any) => (
                        <div key={h.id}>
                          <span className="history-dot" />
                          <div>
                            <strong>{h.status.replace(/_/g, " ")}</strong>
                            <p>{h.message}</p>
                            <small>{niceDate(h.created_at)}</small>
                          </div>
                        </div>
                      ))}
                  </div>
                  {["pending", "more_information"].includes(a.status) && (
                    <button
                      className="inline-button danger"
                      onClick={async () => {
                        if (!confirm("Withdraw this application?")) return;
                        try {
                          await api("applications/" + a.id, "PATCH", {});
                          await load();
                        } catch (e: any) {
                          setError(e.message);
                        }
                      }}
                    >
                      Withdraw application
                    </button>
                  )}
                </div>
              ))
            ) : (
              <Empty
                title="Your first step is waiting"
                text="Applications you submit will appear here."
                href="/become-a-volunteer/"
                label="Explore volunteering"
              />
            )
          ) : tab === "Donations" ? (
            data.donations.length ? (
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Purpose</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Receipt</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.donations.map((d: any) => (
                      <tr key={d.id}>
                        <td>{niceDate(d.created_at)}</td>
                        <td>{d.purpose}</td>
                        <td>{money(d.amount)}</td>
                        <td>
                          <Status status={d.status} />
                        </td>
                        <td>
                          {d.receipt_id && d.status === "paid" ? (
                            <a href={"/api/receipts/" + d.receipt_id}>
                              Download <Download size={14} />
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty
                title="No donations recorded"
                text="Verified test donations and their acknowledgements will appear here."
                href="/donate/"
                label="Visit donations"
              />
            )
          ) : tab === "My orders" ? (
            data.orders.length ? (
              data.orders.map((o: any) => (
                <div className="account-record record-heading" key={o.id}>
                  <div>
                    <h3>{o.reference}</h3>
                    <p>
                      {niceDate(o.created_at)} · {money(o.amount)}
                    </p>
                    <a href={"/store/?order=" + o.id} className="inline-button">
                      View order
                    </a>
                  </div>
                  <Status status={o.status} />
                </div>
              ))
            ) : (
              <Empty
                title="No orders yet"
                text="Explore handcrafted products in the E-Store."
                href="/store/"
                label="Browse the E-Store"
              />
            )
          ) : tab === "Updates" ? (
            <section className="member-card">
              <h2>Account updates</h2>
              {data.notifications.length ? (
                data.notifications.map((n: any) => (
                  <div className="member-update" key={n.id}>
                    <span className="member-update-dot" />
                    <div>
                      <strong>{n.subject}</strong>
                      <small>
                        {niceDate(n.created_at)} · Email {n.status}
                      </small>
                    </div>
                  </div>
                ))
              ) : (
                <p className="muted">
                  You’re all caught up. New account updates will appear here.
                </p>
              )}
            </section>
          ) : (
            <>
              {tab === "My profile" ? (
                <form className="form-card" onSubmit={(e) => save(e)}>
                  <h2>Personal details</h2>
                  <p className="muted">
                    Keep your community profile up to date.
                  </p>
                  <Field
                    label="Full name"
                    name="name"
                    defaultValue={user.name}
                    required
                  />
                  <Field
                    label="Email address"
                    type="email"
                    value={user.email}
                    disabled
                  />
                  <Field
                    label="Phone number"
                    name="phone"
                    defaultValue={user.phone}
                  />
                  <button className="button" disabled={busy}>
                    {busy ? "Saving…" : "Save profile"}
                  </button>
                </form>
              ) : (
                <form className="form-card" onSubmit={(e) => save(e, true)}>
                  <h2>Change password</h2>
                  <p className="muted">
                    Use at least 12 characters for your new password.
                  </p>
                  <Field
                    label="Current password"
                    name="currentPassword"
                    type="password"
                    required
                    autoComplete="current-password"
                  />
                  <Field
                    label="New password"
                    name="password"
                    type="password"
                    minLength={12}
                    maxLength={72}
                    required
                    autoComplete="new-password"
                  />
                  <Field
                    label="Confirm new password"
                    name="confirm"
                    type="password"
                    required
                    autoComplete="new-password"
                  />
                  <button className="button secondary" disabled={busy}>
                    {busy ? "Updating…" : "Update password"}
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
