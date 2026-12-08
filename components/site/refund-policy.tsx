export const refundTopics = [
  {
    id: "refund-eligibility",
    title: "Eligibility",
    text: "Refunds are generally considered for duplicate payments, technical payment failures, or other exceptional situations where a donation was made in error and can still be verified.",
  },
  { id: "how-to-request", title: "How To Request", text: null },
  {
    id: "review-process",
    title: "Review Process",
    text: "We confirm the transaction details, check the payment status, and review any internal records before deciding whether a refund can be approved.",
  },
  {
    id: "processing-time",
    title: "Processing Time",
    text: "If approved, refunds are normally sent back through the original payment method when possible. Timing depends on the payment provider and bank processing windows.",
  },
  {
    id: "non-refundable-cases",
    title: "Non-Refundable Cases",
    text: "Completed donations used for ongoing programs, disbursed funds, or requests that cannot be verified may not qualify for a refund.",
  },
  {
    id: "refund-contact",
    title: "Contact",
    text: "Refund support is available from E-26 White House Business Tower, Khizrabad, New Friends Colony, New Delhi 110025, Mon - Sat, 10 AM - 6 PM IST.",
  },
];

export function RefundPolicy() {
  return (
    <article aria-label="Refund Policy">
      <section className="legal-overview" id="policy-overview" tabIndex={-1}>
        <span className="legal-eyebrow">AT A GLANCE</span>
        <h2>Refund Policy</h2>
        <p>
          Donation refunds are reviewed case by case after payment verification
          and internal approval. If you need support, our team can be reached at
          the New Delhi office by phone or email during business hours.
        </p>
        <p>
          <a
            href="https://wbfngo.org/uploads/images/IMG_0892.jpg"
            target="_blank"
            rel="noreferrer"
          >
            Refund Policy
          </a>
        </p>
      </section>
      {refundTopics.map((topic, index) => (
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
              <p>
                Send the payment reference, donor name, amount, payment date,
                and a short explanation to{" "}
                <a href="mailto:wbfngo@gmail.com">wbfngo@gmail.com</a> or{" "}
                <a href="mailto:info@wbfngo.org">info@wbfngo.org</a>, or call{" "}
                <a href="tel:+919891129635">+91 9891 129 635</a> or{" "}
                <a href="tel:+919555822425">+91 9555 822 425</a>.
              </p>
            )}
          </div>
        </section>
      ))}
    </article>
  );
}
