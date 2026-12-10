"use client";
import { useRef, useState } from "react";
import {
  Heart,
  ShieldCheck,
  LockKeyhole,
  ArrowRight,
  CheckCircle2,
  Users,
  Leaf,
  GraduationCap,
  House,
  HandHeart,
  CreditCard,
  Landmark,
  Wallet,
  Smartphone,
  UserRound,
  Mail,
  Phone,
  Globe,
  type LucideIcon,
} from "@/components/icons";
import { RealisticIcon, type RealisticIconName } from "../site/realistic-icons";
import { useSite } from "../site/context";
import { Notice, ButtonLink } from "../site/shared";
import { api } from "@/lib/client";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const causes = [
  {
    title: "Education",
    value: "Education & skills",
    icon: GraduationCap,
    realisticIcon: "graduation-cap" as RealisticIconName,
    description: "Support children’s education",
    copy: "Support quality education for every child.",
    crop: "66 590 192 103",
  },
  {
    title: "Healthcare",
    value: "Health & hygiene",
    icon: Heart,
    realisticIcon: "heart" as RealisticIconName,
    description: "Care for communities",
    copy: "Support health and wellbeing in our communities.",
    crop: "270 590 190 103",
  },
  {
    title: "Women Empowerment",
    value: "Women empowerment",
    icon: Users,
    realisticIcon: "users" as RealisticIconName,
    description: "Skills & livelihood",
    copy: "Create opportunities for skills and independence.",
    crop: "474 590 192 103",
  },
  {
    title: "Environment",
    value: "Environment & sustainability",
    icon: Leaf,
    realisticIcon: "leaf" as RealisticIconName,
    description: "A greener tomorrow",
    copy: "Help build a greener and healthier tomorrow.",
    crop: "677 590 192 103",
  },
  {
    title: "Community Development",
    value: "Community development",
    icon: House,
    description: "Community wellbeing",
  },
  {
    title: "General Fund",
    value: "Where it is needed most",
    icon: HandHeart,
    description: "Where it’s needed most",
  },
];
const amounts = [500, 1000, 2500, 5000];
const artwork = "/images/contribute-reference.png";
const contributionAmount = (value: number) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR",
  minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
  maximumFractionDigits: 2,
}).format(value);

export function DonateForm() {
  const { user, paymentsEnabled } = useSite();
  const [amount, setAmount] = useState(2500);
  const [custom, setCustom] = useState(false);
  const [purpose, setPurpose] = useState(causes[0].value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const attempt = useRef<{ fingerprint: string; key: string } | null>(null);
  const customInput = useRef<HTMLInputElement>(null);
  const result = useRef<HTMLDivElement>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !paymentsEnabled) return;
    setError("");
    if (!Number.isFinite(amount) || amount < 100 || amount > 1000000) {
      setError("Choose an amount from ₹100 to ₹10,00,000.");
      return;
    }
    if (!user) {
      location.assign("/login/?next=/donate/");
      return;
    }
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const payload = {
      ...data,
      purpose,
      amount: Math.round(amount * 100),
      anonymous: data.anonymous === "on",
    };
    const fingerprint = JSON.stringify(payload);
    if (attempt.current?.fingerprint !== fingerprint)
      attempt.current = { fingerprint, key: crypto.randomUUID() };
    setBusy(true);
    try {
      const response = await api("donations/order", "POST", {
        ...payload,
        idempotencyKey: attempt.current.key,
      });
      if (!window.Razorpay)
        await new Promise<void>((resolve, reject) => {
          const script = document.createElement("script");
          script.src = "https://checkout.razorpay.com/v1/checkout.js";
          script.onload = () => resolve();
          script.onerror = () => {
            script.remove();
            reject(new Error("Checkout could not load. Please try again."));
          };
          document.body.appendChild(script);
        });
      const checkout = new window.Razorpay({
        key: response.key,
        order_id: response.order.provider_id,
        amount: response.order.amount,
        currency: "INR",
        name: "Well Being Foundation",
        description: "Test contribution · " + purpose,
        prefill: { name: data.name, email: data.email, contact: data.phone },
        theme: { color: "#26773c" },
        handler: async (payment: any) => {
          try {
            await api("donations/verify", "POST", payment);
            setSuccess(true);
            attempt.current = null;
            requestAnimationFrame(() => result.current?.focus());
          } catch (error: any) {
            setError(error.message);
          } finally {
            setBusy(false);
          }
        },
        modal: {
          ondismiss: () => {
            setBusy(false);
            setError(
              "Checkout was closed. Payment is still unconfirmed; check your donation history before retrying.",
            );
          },
        },
      });
      checkout.on("payment.failed", () => {
        setBusy(false);
        attempt.current = null;
        setError(
          "The payment provider reported a failed payment. Please check your history before retrying.",
        );
      });
      checkout.open();
    } catch (error: any) {
      setError(error.message);
      setBusy(false);
    }
  }

  function chooseCustom() {
    setCustom(true);
    requestAnimationFrame(() => customInput.current?.focus());
  }

  return (
    <div className="contribute-page">
      <div className="contribute-layout">
        <div className="contribute-story">
          <section
            className="contribute-hero"
            aria-labelledby="contribute-heading"
          >
            <svg
              className="contribute-portrait"
              viewBox="600 73 308 426"
              preserveAspectRatio="xMidYMid slice"
              role="img"
              aria-label="A child holding a young plant, illustrative artwork"
            >
              <image href={artwork} width="1536" height="1024" />
            </svg>
            <div className="contribute-hero-copy">
              <p className="contribute-eyebrow">CONTRIBUTE</p>
              <h1 id="contribute-heading">
                Your Support <span>Creates Real Change</span>
              </h1>
              <p className="contribute-intro">
                Every contribution helps us empower communities, support
                education, improve healthcare, and build a more sustainable
                future.
              </p>
              <div className="contribute-values">
                {(
                  [
                    ["heart", "Support", "Real People"],
                    ["users", "Empower", "Communities"],
                    ["leaf", "Build a", "Better Tomorrow"],
                  ] as [RealisticIconName, string, string][]
                ).map(([icon, first, second], index) => (
                  <div key={index}>
                    <span>
                      <RealisticIcon name={icon} size={28} />
                    </span>
                    <p>
                      {first}
                      <br />
                      {second}
                    </p>
                  </div>
                ))}
              </div>
              <a className="contribute-mobile-link" href="#contribution-form">
                Make a contribution <ArrowRight size={17} />
              </a>
            </div>
          </section>
          <section
            className="contribute-impact"
            aria-labelledby="contribute-impact-title"
          >
            <h2 id="contribute-impact-title">
              Your Contribution <span>Helps</span>
            </h2>
            <p>
              Together we can create a brighter, healthier and more inclusive
              future.
            </p>
            <div className="contribute-cards">
              {causes.slice(0, 4).map((cause) => (
                <article key={cause.value}>
                  <svg
                    viewBox={cause.crop}
                    preserveAspectRatio="xMidYMid slice"
                    role="img"
                    aria-label={`${cause.title}, illustrative artwork`}
                  >
                    <image href={artwork} width="1536" height="1024" />
                  </svg>
                  <span className="contribute-card-icon">
                    <RealisticIcon
                      name={cause.realisticIcon || "heart"}
                      size={28}
                    />
                  </span>
                  <h3>{cause.title}</h3>
                  <p>{cause.copy}</p>
                </article>
              ))}
            </div>
          </section>
          <div className="contribute-principles" aria-label="Our commitment">
            {(
              [
                ["users", "People", "At the heart"],
                ["hand-heart", "Care", "In every contribution"],
                ["leaf", "Growth", "For a better tomorrow"],
                ["globe", "Together", "For lasting change"],
              ] as [RealisticIconName, string, string][]
            ).map(([icon, title, text], index) => (
              <div key={index}>
                <RealisticIcon name={icon} size={28} />
                <strong>{title}</strong>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <section
          className="contribute-form-card"
          id="contribution-form"
          aria-labelledby="contribution-form-title"
        >
          <div className="contribute-form-heading">
            <h2 id="contribution-form-title">
              Make a <span>Contribution</span>
            </h2>
            <p>Choose a way to contribute and be part of meaningful change.</p>
          </div>
          {success ? (
            <div
              className="contribute-success"
              role="status"
              tabIndex={-1}
              ref={result}
            >
              <CheckCircle2 size={48} aria-hidden="true" />
              <h3>Your test payment is verified.</h3>
              <p>Find the payment acknowledgement in your account.</p>
              <ButtonLink href="/user/">View donation history</ButtonLink>
            </div>
          ) : (
            <form
              onSubmit={submit}
              key={user?.id || "guest"}
              aria-label="Contribution form"
              aria-busy={busy}
            >
              <fieldset className="contribute-fields" disabled={busy}>
                <div
                  className="contribute-mode"
                  role="group"
                  aria-label="Contribution amount type"
                >
                  <button
                    type="button"
                    aria-pressed={!custom}
                    onClick={() => {
                      setCustom(false);
                      if (!amounts.includes(amount)) setAmount(2500);
                    }}
                  >
                    One Time
                  </button>
                  <button
                    type="button"
                    aria-pressed={custom}
                    onClick={chooseCustom}
                  >
                    Custom Amount
                  </button>
                </div>
                <fieldset className="contribute-choice-field">
                  <legend>Choose an Amount</legend>
                  <div className="contribute-amounts">
                    {amounts.map((value) => (
                      <button
                        key={value}
                        type="button"
                        aria-pressed={!custom && amount === value}
                        onClick={() => {
                          setAmount(value);
                          setCustom(false);
                        }}
                      >
                    <strong>{contributionAmount(value)}</strong>
                        <span>One-time contribution</span>
                      </button>
                    ))}
                  </div>
                  <label
                    className={`contribute-other-amount ${custom ? "is-selected" : ""}`}
                  >
                    <span aria-hidden="true">₹</span>
                    <input
                      aria-label="Other amount in rupees"
                      ref={customInput}
                      type="number"
                      min={100}
                      max={1000000}
                      step="0.01"
                      inputMode="decimal"
                      placeholder="Other Amount"
                      value={custom ? amount || "" : ""}
                      onFocus={() => setCustom(true)}
                      onChange={(event) => {
                        setCustom(true);
                        setAmount(Number(event.target.value));
                      }}
                      required={custom}
                    />
                  </label>
                  {custom && (
                    <p className="contribute-amount-help">
                      Choose ₹100 to ₹10,00,000.
                    </p>
                  )}
                </fieldset>
                <fieldset className="contribute-choice-field">
                  <legend>Choose a Cause</legend>
                  <div className="contribute-causes">
                    {causes.map((cause) => (
                      <label className="contribute-cause" key={cause.value}>
                        <input
                          type="radio"
                          name="purpose"
                          value={cause.value}
                          checked={purpose === cause.value}
                          onChange={() => setPurpose(cause.value)}
                          required
                        />
                        <span className="contribute-cause-icon">
                          <cause.icon size={23} aria-hidden="true" />
                        </span>
                        <span>
                          <strong>{cause.title}</strong>
                          <small>{cause.description}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="contribute-choice-field">
                  <legend>Personal Details</legend>
                  <div className="contribute-personal">
                    <label>
                      Full Name <em>*</em>
                      <span>
                        <UserRound size={16} aria-hidden="true" />
                        <input
                          name="name"
                          placeholder="Enter your full name"
                          autoComplete="name"
                          required
                          maxLength={100}
                          defaultValue={user?.name || ""}
                        />
                      </span>
                    </label>
                    <label>
                      Email Address <em>*</em>
                      <span>
                        <Mail size={16} aria-hidden="true" />
                        <input
                          name="email"
                          type="email"
                          placeholder="name@example.com"
                          autoComplete="email"
                          required
                          maxLength={254}
                          defaultValue={user?.email || ""}
                        />
                      </span>
                    </label>
                    <label className="contribute-phone">
                      Phone Number <small>(optional, for checkout)</small>
                      <span>
                        <Phone size={16} aria-hidden="true" />
                        <input
                          name="phone"
                          type="tel"
                          placeholder="+91 98765 43210"
                          autoComplete="tel"
                          maxLength={30}
                          defaultValue={user?.phone || ""}
                        />
                      </span>
                    </label>
                  </div>
                  <label className="contribute-consent">
                    <input type="checkbox" name="anonymous" />
                    <span>
                      Keep my name private in public acknowledgements.
                    </span>
                  </label>
                </fieldset>
                <div className="contribute-payment">
                  <h3>Payment Options</h3>
                  <div className="contribute-methods">
                    {[
                      [Smartphone, "UPI"],
                      [CreditCard, "Credit / Debit Card"],
                      [Landmark, "Net Banking"],
                      [Wallet, "Wallets"],
                    ].map(([Icon, title], index) => {
                      const PaymentIcon = Icon as LucideIcon;
                      return (
                        <span key={index}>
                          <PaymentIcon size={19} aria-hidden="true" />
                          {title as string}
                        </span>
                      );
                    })}
                  </div>
                  <p>Choose from the available methods in Razorpay checkout.</p>
                </div>
                {error && <Notice error>{error}</Notice>}
                {!paymentsEnabled && (
                  <div className="contribute-preview-note" role="status">
                    Contributions are not available in this preview. No payment
                    will be taken.
                  </div>
                )}
                {paymentsEnabled && (
                  <p className="contribute-preview-note">
                    Test checkout only. No real funds are collected.
                  </p>
                )}
                <button
                  className="contribute-submit"
                  type="submit"
                  disabled={busy || !paymentsEnabled}
                >
                  <LockKeyhole size={18} aria-hidden="true" />
                  {busy
                    ? "Opening secure checkout…"
                    : paymentsEnabled
                    ? "Contribute " + contributionAmount(amount)
                      : "Test checkout not configured"}
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
                <p className="contribute-secure">
                  <ShieldCheck size={15} aria-hidden="true" />
                  Payment status is confirmed after verification.
                </p>
                <p className="contribute-policy">
                  By continuing, you agree to our{" "}
                  <a href="/donation-policy/">donation policy</a> and{" "}
                  <a href="/privacy/">privacy policy</a>.
                </p>
              </fieldset>
            </form>
          )}
        </section>
      </div>
    </div>
  );
}
