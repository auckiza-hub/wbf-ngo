"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  MapPin,
  Phone,
  ShieldCheck,
  Video,
} from "@/components/icons";
import { api } from "@/lib/client";
import {
  appointmentFormats,
  appointmentLocalTime,
  appointmentTopics,
} from "@/lib/appointments";
import { Field, Notice } from "../site/shared";

export function AppointmentPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [format, setFormat] = useState<string>(appointmentFormats[0]);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [bounds, setBounds] = useState({ min: "", max: "" });
  const result = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setBounds({
      min: appointmentLocalTime(new Date().toISOString()).slice(0, 10),
      max: appointmentLocalTime(
        new Date(Date.now() + 179 * 86400000).toISOString(),
      ).slice(0, 10),
    });
  }, []);
  useEffect(() => {
    if (reference) result.current?.focus();
  }, [reference]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const starts_at = new Date(`${date}T${time}:00+05:30`).toISOString();
      const response = await api("appointments", "POST", {
        ...Object.fromEntries(form),
        starts_at,
        format,
        consent: form.get("consent") === "yes",
      });
      setReference(response.reference);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "We couldn’t save your request. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="appointment-page">
      <div className="booking-wrap">
        <nav className="booking-breadcrumb" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <ChevronRight size={13} aria-hidden="true" />
          <a href="/get-involved/">Get involved</a>
          <ChevronRight size={13} aria-hidden="true" />
          <span aria-current="page">Appointment</span>
        </nav>
        <div className="booking-layout">
          <section className="booking-story" aria-labelledby="booking-heading">
            <p className="booking-eyebrow">
              <span /> LET’S CONNECT
            </p>
            <h1 id="booking-heading">
              A little time.
              <br />
              <em>A meaningful conversation.</em>
            </h1>
            <p className="booking-lead">
              Have an idea, a question, or a wish to contribute? Make time to
              connect with the Well Being Foundation team.
            </p>
            <div className="booking-chips">
              <span>
                <Clock3 size={16} />
                30-minute conversation
              </span>
              <span>
                <CalendarDays size={16} />
                At a time we agree together
              </span>
            </div>
            <figure className="booking-photo">
              <img
                src="/images/profile-2025/foundation-history.webp"
                alt="Well Being Foundation team together at a community event"
                width={1200}
                height={549}
              />
              <figcaption>
                <span>PEOPLE. PURPOSE. CONNECTION.</span>Real conversations.
                Shared possibilities.
              </figcaption>
            </figure>
            <div className="booking-next">
              <h2>How it works</h2>
              <ol>
                <li>
                  <span>01</span>
                  <div>
                    <h3>Tell us what’s on your mind</h3>
                    <p>Choose a topic and share a little about yourself.</p>
                  </div>
                </li>
                <li>
                  <span>02</span>
                  <div>
                    <h3>Suggest a time to connect</h3>
                    <p>Pick your preferred date, time and meeting format.</p>
                  </div>
                </li>
                <li>
                  <span>03</span>
                  <div>
                    <h3>We’ll confirm the details</h3>
                    <p>
                      The team will review your request and contact you to agree
                      on a time.
                    </p>
                  </div>
                </li>
              </ol>
            </div>
            <a className="booking-contact" href="/contact/">
              Just want to leave a message?{" "}
              <span>
                Contact us <ArrowUpRight size={16} />
              </span>
            </a>
          </section>
          <section
            className="booking-card"
            aria-labelledby="booking-form-heading"
          >
            <div className="booking-card-heading">
              <span className="booking-calendar">
                <CalendarDays size={25} aria-hidden="true" />
              </span>
              <div>
                <p>YOUR NEXT STEP</p>
                <h2 id="booking-form-heading">Request an appointment</h2>
              </div>
            </div>
            {reference ? (
              <div
                className="booking-success"
                ref={result}
                tabIndex={-1}
                role="status"
              >
                <CheckCircle2 size={52} aria-hidden="true" />
                <h3>Your request is with us.</h3>
                <p>
                  Thank you for reaching out. Our team will contact you using
                  the details you shared to confirm the appointment.
                </p>
                <dl>
                  <div>
                    <dt>Your reference</dt>
                    <dd>{reference}</dd>
                  </div>
                  <div>
                    <dt>Preferred date & time</dt>
                    <dd>
                      {new Intl.DateTimeFormat("en-IN", {
                        timeZone: "Asia/Kolkata",
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      }).format(new Date(`${date}T${time}:00+05:30`))}{" "}
                      IST
                    </dd>
                  </div>
                  <div>
                    <dt>Meeting format</dt>
                    <dd>{format}</dd>
                  </div>
                </dl>
                <p className="booking-confirmation-note">
                  This is a request, not a confirmed booking. Please wait for
                  the team’s confirmation before making plans.
                </p>
                <a href="/get-involved/" className="button">
                  Explore ways to get involved <ArrowUpRight size={17} />
                </a>
              </div>
            ) : (
              <>
                <p className="booking-form-intro">
                  Share a few details. We’ll take it from there.
                </p>
                {error && <Notice error>{error}</Notice>}
                <form onSubmit={submit}>
                  <fieldset disabled={busy} className="booking-fields">
                    <legend className="sr-only">
                      Appointment request details
                    </legend>
                    <div className="booking-section-title">
                      <span>01</span>
                      <h3>A little about you</h3>
                    </div>
                    <div className="booking-field-grid">
                      <Field
                        label="Full name"
                        name="name"
                        required
                        minLength={2}
                        maxLength={100}
                        autoComplete="name"
                        placeholder="Your full name"
                      />
                      <Field
                        label="Email address"
                        name="email"
                        type="email"
                        required
                        maxLength={254}
                        autoComplete="email"
                        placeholder="you@example.com"
                      />
                      <Field
                        label="Phone number"
                        name="phone"
                        type="tel"
                        required
                        minLength={7}
                        maxLength={30}
                        autoComplete="tel"
                        placeholder="Include country code"
                      />
                      <Field
                        label="Organization (optional)"
                        name="organization"
                        maxLength={150}
                        autoComplete="organization"
                        placeholder="Organization or institution"
                      />
                    </div>
                    <div className="booking-section-title">
                      <span>02</span>
                      <h3>Let’s plan the conversation</h3>
                    </div>
                    <Field label="What would you like to discuss?" required>
                      <select name="topic" defaultValue="" required>
                        <option value="" disabled>
                          Choose a topic
                        </option>
                        {appointmentTopics.map((topic) => (
                          <option key={topic}>{topic}</option>
                        ))}
                      </select>
                    </Field>
                    <fieldset className="booking-format">
                      <legend>How would you like to meet?</legend>
                      <div>
                        {appointmentFormats.map((label, i) => {
                          const Icon = [Phone, Video, MapPin][i];
                          return (
                            <label
                              key={label}
                              className={format === label ? "selected" : ""}
                            >
                              <input
                                type="radio"
                                name="format"
                                value={label}
                                checked={format === label}
                                onChange={() => setFormat(label)}
                              />
                              <Icon size={18} aria-hidden="true" />
                              <span>{label}</span>
                              {format === label && (
                                <Check
                                  size={13}
                                  className="booking-format-check"
                                  aria-hidden="true"
                                />
                              )}
                            </label>
                          );
                        })}
                      </div>
                    </fieldset>
                    <div className="booking-field-grid">
                      <Field
                        label="Preferred date"
                        type="date"
                        name="date"
                        required
                        min={bounds.min || undefined}
                        max={bounds.max || undefined}
                        value={date}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setDate(e.target.value)
                        }
                      />
                      <Field
                        label="Preferred time (IST)"
                        type="time"
                        name="time"
                        required
                        step={60}
                        value={time}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setTime(e.target.value)
                        }
                      />
                    </div>
                    <p className="booking-time-note">
                      <Clock3 size={14} aria-hidden="true" />
                      All times are in India Standard Time (UTC+05:30). Your
                      preferred time is subject to confirmation.
                    </p>
                    <Field label="A short note about your meeting" required>
                      <textarea
                        name="message"
                        rows={3}
                        required
                        minLength={10}
                        maxLength={1500}
                        placeholder="Tell us what you’d like to explore together…"
                      />
                    </Field>
                    <div className="booking-honeypot" aria-hidden="true">
                      <label>
                        Leave this field empty
                        <input
                          name="website"
                          tabIndex={-1}
                          autoComplete="off"
                        />
                      </label>
                    </div>
                    <label className="booking-consent">
                      <input
                        type="checkbox"
                        name="consent"
                        value="yes"
                        required
                      />
                      <span>
                        I agree to be contacted about this appointment and have
                        read the <a href="/privacy/">privacy policy</a>.
                      </span>
                    </label>
                    <button
                      className="booking-submit"
                      type="submit"
                      disabled={busy}
                    >
                      {busy ? "Sending your request…" : "Request appointment"}
                      <ArrowUpRight size={20} aria-hidden="true" />
                    </button>
                    <p className="booking-private">
                      <ShieldCheck size={15} aria-hidden="true" />
                      Your contact details are shared with authorized foundation
                      staff.
                    </p>
                  </fieldset>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
