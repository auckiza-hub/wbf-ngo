export const privacyTopics = [
  { id: "information-we-collect", title: "Information We Collect" },
  { id: "how-we-use-it", title: "How We Use It" },
  { id: "how-we-protect-it", title: "How We Protect It" },
  { id: "retention-and-sharing", title: "Retention And Sharing" },
  { id: "your-choices", title: "Your Choices" },
  { id: "privacy-requests", title: "Contact For Privacy Requests" },
];

export function PrivacyPolicy() {
  return (
    <article aria-label="Privacy Policy">
      <section className="legal-overview" id="policy-overview" tabIndex={-1}>
        <span className="legal-eyebrow">AT A GLANCE</span>
        <h2>Your details. Handled with care.</h2>
        <p>
          We use personal information only to manage donations, volunteer and
          contact forms, user accounts, and support requests. For privacy
          questions, contact us at{" "}
          <a href="mailto:wbfngo@gmail.com">wbfngo@gmail.com</a>,{" "}
          <a href="tel:+919891129635">+91 9891 129 635</a>, or{" "}
          <a href="tel:+919555822425">+91 9555 822 425</a> during Mon-Sat, 10 AM
          - 6 PM IST.
        </p>
        <p>
          <a
            href="https://wbfngo.org/uploads/images/IMG_0892.jpg"
            target="_blank"
            rel="noreferrer"
          >
            Well Being Foundation contact and outreach
          </a>
        </p>
      </section>
      <section
        className="legal-section"
        id="information-we-collect"
        tabIndex={-1}
      >
        <span className="legal-section-number">01</span>
        <div>
          <h2>Information We Collect</h2>
          <p>
            We may collect your name, email address, phone number, organization
            name, message content, account credentials, donation details, and
            any information you send through forms on the site.
          </p>
        </div>
      </section>
      <section className="legal-section" id="how-we-use-it" tabIndex={-1}>
        <span className="legal-section-number">02</span>
        <div>
          <h2>How We Use It</h2>
          <p>
            We use this information to respond to inquiries, process donations,
            manage volunteer and user accounts, deliver receipts, and keep
            records required for transparency and operations.
          </p>
        </div>
      </section>
      <section className="legal-section" id="how-we-protect-it" tabIndex={-1}>
        <span className="legal-section-number">03</span>
        <div>
          <h2>How We Protect It</h2>
          <p>
            We limit access to authorized staff, keep sensitive data behind
            authenticated systems, and store configuration and data in
            controlled locations outside public-facing content where possible.
          </p>
        </div>
      </section>
      <section
        className="legal-section"
        id="retention-and-sharing"
        tabIndex={-1}
      >
        <span className="legal-section-number">04</span>
        <div>
          <h2>Retention And Sharing</h2>
          <p>
            We keep records only as long as needed for administration, legal
            compliance, reporting, or follow-up. We do not sell personal data.
            We only share it with trusted service providers or when required by
            law.
          </p>
        </div>
      </section>
      <section className="legal-section" id="your-choices" tabIndex={-1}>
        <span className="legal-section-number">05</span>
        <div>
          <h2>Your Choices</h2>
          <p>
            You may ask us to review, correct, or delete contact details that we
            hold about you, subject to legal and operational requirements.
          </p>
        </div>
      </section>
      <section className="legal-section" id="privacy-requests" tabIndex={-1}>
        <span className="legal-section-number">06</span>
        <div>
          <h2>Contact For Privacy Requests</h2>
          <p>
            <strong>Address:</strong> E-26 White House Business Tower,
            Khizrabad, New Friends Colony, New Delhi 110025.
          </p>
          <p>
            <strong>Phone:</strong>{" "}
            <a href="tel:+919891129635">+91 9891 129 635</a> /{" "}
            <a href="tel:+919555822425">+91 9555 822 425</a>
          </p>
          <p>
            <strong>Email:</strong>{" "}
            <a href="mailto:wbfngo@gmail.com">wbfngo@gmail.com</a> /{" "}
            <a href="mailto:info@wbfngo.org">info@wbfngo.org</a>
          </p>
          <p>
            <strong>Hours:</strong> Mon - Sat, 10 AM - 6 PM IST. We usually
            respond within 24 hours.
          </p>
        </div>
      </section>
    </article>
  );
}
