"use client";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  UserRound,
  Mail,
  LockKeyhole,
  Phone,
} from "@/components/icons";
import { api } from "@/lib/client";
import { Field, Notice } from "../site/shared";
import { useSite } from "../site/context";
import { registrationTypes } from "@/lib/content";
import { PartnerLoginLayout } from "./partner-login-layout";
export function AuthForm({
  mode,
  initialRegistrationType,
  partnerLogin = false,
}: {
  mode: string;
  initialRegistrationType?: string;
  partnerLogin?: boolean;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [success, setSuccess] = useState(""),
    [show, setShow] = useState(false),
    [showConfirm, setShowConfirm] = useState(false);
  const [loginType, setLoginType] = useState("student");
  const [registrationReference, setRegistrationReference] = useState("");
  const { refreshUser } = useSite();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    setReady(true);
    const type = new URLSearchParams(location.search).get("type");
    if (
      !partnerLogin &&
      type &&
      ["student", "employee", "admin"].includes(type)
    )
      setLoginType(type);
  }, [partnerLogin]);
  const register = mode === "register",
    forgot = mode === "forgot-password",
    reset = mode === "reset-password",
    verify = mode === "verify-email";
  const title = register
    ? "Register"
    : forgot
      ? "Reset password"
      : reset
        ? "New password"
        : verify
          ? "Verify email"
          : partnerLogin
            ? "Partner Login"
            : "Sign in";
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const data = Object.fromEntries(new FormData(e.currentTarget)) as any;
    try {
      if (reset && data.password !== data.confirm)
        throw new Error("Your passwords do not match.");
      let result;
      if (verify || reset) {
        const token = new URLSearchParams(location.search).get("token");
        if (!token)
          throw new Error("Open the link from your email to continue.");
        result = await api("auth/" + (verify ? "verify" : "reset"), "POST", {
          token,
          password: data.password,
        });
        setSuccess(
          verify
            ? "Your email is verified. You can now submit applications."
            : "Your password has been updated. You can sign in now.",
        );
        await refreshUser();
      } else {
        result = await api(
          "auth/" + (register ? "register" : forgot ? "forgot" : "login"),
          "POST",
          { ...data, loginType, consent: data.consent === "on" },
        );
        if (forgot || register) {
          setSuccess(result.message);
          if (register) setRegistrationReference(result.reference);
          await refreshUser();
        } else {
          const signedIn = await refreshUser();
          const staffHome =
            signedIn?.account_type === "employee" ||
            signedIn?.account_type === "admin"
              ? signedIn.permissions.length === 1 &&
                signedIn.permissions.includes("products")
                ? "/admin/products/"
                : "/admin/"
              : "/user/";
          const next = new URLSearchParams(location.search).get("next");
          location.assign(
            next &&
              next.startsWith("/") &&
              !next.startsWith("//") &&
              !next.includes("\\")
              ? signedIn?.roles?.includes("store_employee") &&
                !signedIn?.roles?.includes("admin") &&
                next.startsWith("/admin")
                ? "/admin/products/"
                : next
              : staffHome,
          );
        }
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  const panel = (
    <div className="emerald-auth-panel">
      <h2>{title}</h2>
      <p className="emerald-auth-subtitle">
        {register
          ? "Choose how you’d like to join. Admin will review your registration and provide login credentials after approval."
          : forgot
            ? "We’ll send you a password reset link."
            : reset
              ? "Choose a strong password for your account."
              : verify
                ? "Activate your account to continue."
                : partnerLogin
                  ? "Welcome back. Sign in with the WBF account you use for your partnership."
                  : loginType === "employee"
                    ? "Use the Employee ID and password provided by Admin."
                    : loginType === "admin"
                      ? "Sign in with your authorized administrator account."
                      : "Use your existing Student account. No new signup is needed for extra access."}
      </p>
      {mode === "login" && !partnerLogin && (
        <div
          className="auth-account-types"
          role="group"
          aria-label="Account type"
        >
          {[
            ["student", "Student"],
            ["employee", "Employee"],
            ["admin", "Admin"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={loginType === id}
              disabled={busy}
              onClick={() => {
                setLoginType(id);
                setError("");
                setShow(false);
              }}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      {error && <Notice error>{error}</Notice>}
      {success ? (
        <div className="emerald-auth-success">
          <Notice>{success}</Notice>
          {registrationReference && (
            <p className="registration-reference">
              Your reference: <strong>{registrationReference}</strong>
              <br />
              Keep this reference for follow-up. No password is needed at this
              stage.
            </p>
          )}
          <a
            className="emerald-auth-submit"
            href={
              verify ? "/user/" : partnerLogin ? "/partner-login/" : "/login/"
            }
          >
            {verify
              ? "Go to my account"
              : register
                ? "Already received credentials? Log in"
                : "Back to sign in"}
            <ArrowRight size={20} />
          </a>
        </div>
      ) : (
        <form
          method="post"
          onSubmit={submit}
          key={mode === "login" ? loginType : mode}
        >
          {register && (
            <fieldset className="registration-types">
              <legend>
                Register as <span aria-hidden="true">*</span>
              </legend>
              {registrationTypes.map(([value, label], index) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="registrationType"
                    value={value}
                    defaultChecked={value === initialRegistrationType}
                    required
                  />
                  <span>
                    <small>0{index + 1}</small>
                    {label}
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          {register && (
            <div className="emerald-auth-field">
              <UserRound aria-hidden="true" size={21} />
              <Field
                label="Full name"
                name="name"
                placeholder="Your name"
                autoComplete="name"
                required
                maxLength={100}
              />
            </div>
          )}
          {!verify && !reset && (
            <div className="emerald-auth-field">
              <Mail aria-hidden="true" size={21} />
              <Field
                label={
                  mode === "login" && loginType === "employee"
                    ? "Employee ID"
                    : "Email address"
                }
                name={
                  mode === "login" && loginType === "employee"
                    ? "employeeId"
                    : "email"
                }
                placeholder={
                  mode === "login" && loginType === "employee"
                    ? "WBF-…"
                    : "Your email"
                }
                type={
                  mode === "login" && loginType === "employee"
                    ? "text"
                    : "email"
                }
                autoComplete={mode === "login" ? "username" : "email"}
                required
              />
            </div>
          )}
          {register && (
            <div className="emerald-auth-field">
              <Phone aria-hidden="true" size={21} />
              <Field
                label="Phone number (optional)"
                name="phone"
                type="tel"
                placeholder="Phone number (optional)"
                autoComplete="tel"
                maxLength={30}
              />
            </div>
          )}
          {!verify && !forgot && !register && (
            <div className="emerald-auth-field">
              <LockKeyhole aria-hidden="true" size={21} />
              <Field
                label={reset ? "New password" : "Password"}
                name="password"
                placeholder={
                  register
                    ? "Create password"
                    : reset
                      ? "New password"
                      : "Your password"
                }
                type={show ? "text" : "password"}
                autoComplete={
                  register || reset ? "new-password" : "current-password"
                }
                required
                minLength={register || reset ? 12 : 1}
                maxLength={72}
                aria-describedby={
                  register || reset ? "password-guidance" : undefined
                }
              />
              <button
                className="emerald-password-toggle"
                type="button"
                onClick={() => setShow(!show)}
                aria-label={show ? "Hide password" : "Show password"}
                aria-pressed={show}
              >
                {show ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
          )}
          {reset && (
            <>
              <p id="password-guidance" className="emerald-auth-help">
                Use at least 12 characters.
              </p>
              <div className="emerald-auth-field">
                <LockKeyhole aria-hidden="true" size={21} />
                <Field
                  label="Confirm password"
                  name="confirm"
                  placeholder="Repeat password"
                  type={showConfirm ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={12}
                  maxLength={72}
                />
                <button
                  className="emerald-password-toggle"
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  aria-label={
                    showConfirm
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  aria-pressed={showConfirm}
                >
                  {showConfirm ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>
            </>
          )}
          {register && (
            <label className="emerald-auth-consent">
              <input type="checkbox" name="consent" required />
              <span>
                I agree to the <a href="/terms/">terms</a> and{" "}
                <a href="/privacy/">privacy notice</a>.
              </span>
            </label>
          )}
          {!register && !forgot && !verify && !reset && (
            <a
              className="emerald-auth-forgot"
              href={
                partnerLogin
                  ? "/forgot-password/?context=partner"
                  : "/forgot-password/"
              }
            >
              Forgot your password?
            </a>
          )}
          <button className="emerald-auth-submit" disabled={busy || !ready}>
            {busy
              ? "Please wait…"
              : register
                ? "Submit registration"
                : forgot
                  ? "Send reset link"
                  : verify
                    ? "Verify my email"
                    : reset
                      ? "Update password"
                      : partnerLogin
                        ? "Partner sign in"
                        : "Sign in"}
            <ArrowRight size={22} aria-hidden="true" />
          </button>
        </form>
      )}
      {!success && !verify && !reset && !partnerLogin && (
        <p className="emerald-auth-switch">
          {register
            ? "Already have an account?"
            : partnerLogin
              ? "New here?"
              : "New student?"}{" "}
          <a href={register ? "/login/" : "/register/"}>
            {register ? "Sign in" : "Create Account"}
          </a>
        </p>
      )}
      {partnerLogin && forgot && (
        <p className="emerald-auth-switch">
          <a href="/partner-login/">Back to partner login</a>
        </p>
      )}
      <p className="emerald-auth-security">
        <ShieldCheck size={15} aria-hidden="true" /> Your information is kept
        private.
      </p>
    </div>
  );
  if (partnerLogin) return <PartnerLoginLayout>{panel}</PartnerLoginLayout>;
  return (
    <section className="emerald-auth" aria-labelledby="auth-heading">
      <div className="emerald-auth-layout">
        <div className="emerald-auth-story">
          <p className="emerald-auth-eyebrow">WELL BEING FOUNDATION</p>
          <h1 id="auth-heading">
            {register ? (
              <>
                Let’s Get
                <br />
                <span>Started</span>
              </>
            ) : forgot || reset ? (
              <>
                A Fresh
                <br />
                <span>Start</span>
              </>
            ) : verify ? (
              <>
                One Last
                <br />
                <span>Step</span>
              </>
            ) : (
              <>
                Welcome
                <br />
                <span>Back</span>
              </>
            )}
          </h1>
          <p>
            {register
              ? "Create your account and be a part of something meaningful. Together, we can make a positive change."
              : forgot || reset
                ? "A little help to get you back to the community. Reset your password and continue your journey."
                : verify
                  ? "Confirm your email and take the next step towards making a positive change."
                  : partnerLogin
                    ? "Shared purpose brings us together. Sign in to your WBF account and stay connected with the foundation."
                    : "Your next step towards meaningful change starts here. Sign in and reconnect with your community."}
          </p>
          <span className="emerald-auth-accent" aria-hidden="true" />
        </div>
        {panel}
      </div>
    </section>
  );
}
