export const termsTopics = [
  {
    id: "accounts-and-access",
    title: "Accounts And Access",
    text: "You are responsible for keeping login details accurate and confidential. If you suspect unauthorized access, contact the foundation immediately using the phone or email details listed on the contact page.",
  },
  {
    id: "site-content",
    title: "Site Content",
    text: "Articles, reports, images, media, and public pages are provided for awareness, transparency, and community engagement. Please do not copy, alter, or redistribute content in a misleading way.",
  },
  {
    id: "donations-and-requests",
    title: "Donations And Requests",
    text: "Donation actions, support tickets, volunteer applications, and other submissions should include accurate information. We may decline or review submissions that appear incomplete, abusive, or fraudulent.",
  },
  {
    id: "acceptable-use",
    title: "Acceptable Use",
    text: "Do not attempt to disrupt the site, gain unauthorized access, scrape private data, or misuse forms, forms data, or administrative systems. Respect the work and safety of our team and community.",
  },
  {
    id: "third-party-services",
    title: "Third-Party Services",
    text: "The site may use external services for maps, social embeds, media hosting, and payments. Those services are governed by their own terms and privacy policies.",
  },
  { id: "terms-contact", title: "Contact", text: null },
];

export function TermsOfUse() {
  return (
    <article aria-label="Terms of Use">
      <section className="legal-overview" id="policy-overview" tabIndex={-1}>
        <span className="legal-eyebrow">AT A GLANCE</span>
        <h2>Terms of Use</h2>
        <p>
          By using the site, you agree to provide accurate information, keep
          your account credentials private, and use our services lawfully. For
          questions, reach us at{" "}
          <a href="mailto:wbfngo@gmail.com">wbfngo@gmail.com</a> or call{" "}
          <a href="tel:+919891129635">+91 9891 129 635</a> /{" "}
          <a href="tel:+919555822425">+91 9555 822 425</a>.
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
      {termsTopics.map((topic, index) => (
        <section
          className="legal-section"
          id={topic.id}
          key={topic.id}
          tabIndex={-1}
        >
          <span className="legal-section-number">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <h2>{topic.title}</h2>
            {topic.text ? (
              <p>{topic.text}</p>
            ) : (
              <>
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
                  <strong>Hours:</strong> Mon - Sat, 10 AM - 6 PM IST.
                </p>
              </>
            )}
          </div>
        </section>
      ))}
    </article>
  );
}
