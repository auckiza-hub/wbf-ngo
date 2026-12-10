"use client";

import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronRight,
  Cookie,
  FileText,
  Mail,
  RotateCcw,
  ShieldCheck,
} from "@/components/icons";
import { PrivacyPolicy, privacyTopics } from "./privacy-policy";
import { TermsOfUse, termsTopics } from "./terms-of-use";
import { RefundPolicy, refundTopics } from "./refund-policy";

type PolicyKind = "privacy" | "terms" | "refund" | "cookies";

const policies = {
  privacy: {
    title: "Privacy Policy",
    icon: ShieldCheck,
    label: "PRIVACY",
    description:
      "Your information matters. Here’s how we collect, use and care for the details you share with us.",
    question: "your privacy",
    overview: "Your details. Handled with care.",
    summary: "",
    next: "terms",
  },
  terms: {
    title: "Terms of Use",
    icon: FileText,
    label: "WEBSITE TERMS",
    description:
      "A shared understanding. Here’s what to know when using our website and connecting with the foundation.",
    question: "these terms",
    overview: "Using our website, together.",
    summary:
      "Information about accounts, applications, website content and transactions.",
    next: "refund",
  },
  refund: {
    title: "Refund Policy",
    icon: RotateCcw,
    label: "REFUNDS & DONATIONS",
    description:
      "Clarity at every step. Find information about donations, payment verification and how to raise a refund request.",
    question: "a refund",
    overview: "A clear path for your questions.",
    summary:
      "Donation refunds are reviewed case by case after payment verification and internal approval.",
    next: "cookies",
  },
  cookies: {
    title: "Cookie Preferences",
    icon: Cookie,
    label: "COOKIES & STORAGE",
    description:
      "Your browser, your choices. Understand the storage this website uses and manage your saved drafts and shopping cart.",
    question: "browser storage",
    overview: "Essential storage only.",
    summary:
      "No analytics or advertising cookies are installed by this application.",
    next: "privacy",
  },
} satisfies Record<
  PolicyKind,
  {
    title: string;
    icon: typeof FileText;
    label: string;
    description: string;
    question: string;
    overview: string;
    summary: string;
    next: PolicyKind;
  }
>;

const policySections = {
  cookies: [
    {
      id: "essential-storage",
      title: "Essential storage",
      text: "This build uses an essential session cookie for sign-in. Application drafts are stored in the current browser tab; your shopping cart is stored on this device.",
    },
    {
      id: "external-services",
      title: "External services",
      text: "External links and checkout providers have their own privacy practices.",
    },
    {
      id: "manage-saved-data",
      title: "Manage saved data",
      text: "Clear saved application drafts and your shopping cart from this browser.",
    },
  ],
};

function ClearSavedData() {
  const [status, setStatus] = useState("");
  return (
    <div className="legal-storage-controls">
      <button
        className="legal-clear-button"
        onClick={() => {
          try {
            Object.keys(sessionStorage)
              .filter((key) => key.startsWith("wbf-"))
              .forEach((key) => sessionStorage.removeItem(key));
            localStorage.removeItem("wbf-cart");
            setStatus(
              "Saved application drafts and the cart have been cleared from this browser.",
            );
          } catch {
            setStatus(
              "Browser storage could not be cleared. Check your browser’s storage settings and try again.",
            );
          }
        }}
      >
        <RotateCcw size={16} aria-hidden="true" />
        Clear saved drafts and cart
      </button>
      <p className="legal-storage-status" role="status">
        {status}
      </p>
    </div>
  );
}

export function LegalPage({
  kind,
  cmsBody,
}: {
  kind: PolicyKind;
  cmsBody?: string;
}) {
  const policy = policies[kind];
  const Icon = policy.icon;
  const cmsTopic = {
    id: "published-policy",
    title: kind === "terms" ? "Website terms" : policy.title,
  };
  const topics =
    kind === "privacy"
      ? privacyTopics
      : kind === "terms"
        ? termsTopics
        : kind === "refund"
          ? refundTopics
          : cmsBody
            ? [cmsTopic]
            : policySections[kind];
  const next = policies[policy.next];

  return (
    <div className="legal-page">
      <header className="legal-hero">
        <div className="legal-container">
          <nav className="legal-breadcrumb" aria-label="Breadcrumb">
            <a href="/">Home</a>
            <ChevronRight size={13} aria-hidden="true" />
            <span>Policies & information</span>
          </nav>
          <div className="legal-hero-grid">
            <div>
              <span className="legal-eyebrow">
                <span /> TRANSPARENCY & TRUST
              </span>
              <h1>
                {kind === "terms" ? (
                  <>
                    Terms <em>of Use</em>
                  </>
                ) : kind === "cookies" ? (
                  <>
                    Cookie
                    <br />
                    <em>Preferences.</em>
                  </>
                ) : (
                  <>
                    {kind === "privacy" ? "Privacy" : "Refund"} <em>Policy.</em>
                  </>
                )}
              </h1>
              <p>{policy.description}</p>
            </div>
            <div className="legal-art" aria-hidden="true">
              <div className="legal-art-orbit" />
              <div className="legal-art-document">
                <span />
                <span />
                <Icon strokeWidth={1.2} />
                <span />
                <span />
              </div>
              <div className="legal-art-caption">
                <span /> PEOPLE. COMMUNITY. TRUST.
              </div>
            </div>
          </div>
          <nav className="legal-tabs" aria-label="Policy pages">
            {(Object.keys(policies) as PolicyKind[]).map((key) => {
              const TabIcon = policies[key].icon;
              return (
                <a
                  key={key}
                  href={`/${key}/`}
                  aria-current={kind === key ? "page" : undefined}
                >
                  <TabIcon size={18} aria-hidden="true" />
                  {policies[key].title}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              );
            })}
          </nav>
        </div>
      </header>
      <div className="legal-container legal-layout">
        <aside className="legal-sidebar">
          <nav aria-label="On this page">
            <span className="legal-eyebrow">ON THIS PAGE</span>
            <a href="#policy-overview">
              <span>00</span>Overview
            </a>
            {topics.map((topic, index) => (
              <a key={topic.id} href={`#${topic.id}`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {topic.title}
              </a>
            ))}
          </nav>
          <div className="legal-help">
            <Mail size={23} strokeWidth={1.5} aria-hidden="true" />
            <h2>Let’s make it clear.</h2>
            <p>
              Have a question about {policy.question}? Our team is here to help.
            </p>
            <a href="mailto:wbfngo@gmail.com">
              Get in touch <ArrowUpRight size={17} />
            </a>
            <small>Mon–Sat · 10 AM–6 PM IST</small>
          </div>
        </aside>
        <div className="legal-document">
          <div className="legal-document-label">
            <span>WELL BEING FOUNDATION</span>
            <span>{policy.label}</span>
          </div>
          {kind === "privacy" ? (
            <PrivacyPolicy />
          ) : kind === "terms" ? (
            <TermsOfUse />
          ) : kind === "refund" ? (
            <RefundPolicy />
          ) : (
            <article aria-label={policy.title}>
              <section
                className="legal-overview"
                id="policy-overview"
                tabIndex={-1}
              >
                <span className="legal-eyebrow">AT A GLANCE</span>
                <h2>{policy.overview}</h2>
                <p>{policy.summary}</p>
              </section>
              {cmsBody ? (
                <section
                  className="legal-section"
                  id={cmsTopic.id}
                  tabIndex={-1}
                >
                  <span className="legal-section-number">01</span>
                  <div>
                    <h2>{cmsTopic.title}</h2>
                    {cmsBody.split("\n\n").map((text, index) => (
                      <p key={index}>{text}</p>
                    ))}
                  </div>
                </section>
              ) : (
                policySections[kind].map((section, index) => (
                  <section
                    className="legal-section"
                    id={section.id}
                    key={section.id}
                    tabIndex={-1}
                  >
                    <span className="legal-section-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h2>{section.title}</h2>
                      <p>{section.text}</p>
                      {kind === "cookies" &&
                        section.id === "manage-saved-data" && (
                          <ClearSavedData />
                        )}
                    </div>
                  </section>
                ))
              )}
            </article>
          )}
          <div className="legal-next">
            <span>KEEP READING</span>
            <a href={`/${policy.next}/`}>
              {next.title}
              <ArrowRight size={22} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
