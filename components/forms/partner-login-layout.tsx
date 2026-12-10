"use client";

import type { ReactNode } from "react";
import { ArrowUpRight } from "@/components/icons";

export function PartnerLoginLayout({ children }: { children: ReactNode }) {
  return (
    <div className="partner-portal">
      <a className="partner-skip" href="#partner-sign-in">
        Skip to sign in
      </a>
      <div className="partner-portal-layout">
        <section
          className="partner-portal-story"
          aria-labelledby="partner-heading"
        >
          <p className="partner-portal-eyebrow">GROWING TOGETHER</p>
          <h1 id="partner-heading">
            Well Being<span>Foundation</span>
          </h1>
          <p className="partner-portal-intro">
            Shared purpose. Lasting change.
          </p>
        </section>
        <section
          className="partner-portal-access"
          id="partner-sign-in"
          tabIndex={-1}
          aria-label="Partner account sign in"
        >
          <div className="partner-form-shell">
            {children}
            <p className="partner-join">
              New to WBF?{" "}
              <a href="/csr-partnerships/#partner-form">
                Become a partner <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </p>
            <div className="partner-regular-login">
              <span>Other WBF accounts</span>
              <a href="/login/">
                Go to regular login{" "}
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>
      <footer className="partner-portal-footer">
        <span>Well Being Foundation · Growing together.</span>
        <nav aria-label="Partner help">
          <a href="/contact/">Need help?</a>
          <a href="/privacy/">Privacy</a>
          <a href="/terms/">Terms</a>
        </nav>
      </footer>
    </div>
  );
}
