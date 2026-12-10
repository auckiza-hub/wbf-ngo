import {
  ArrowUpRight,
  HeartHandshake,
  Leaf,
  ShieldCheck,
  Users,
  BookOpen,
  Sprout,
} from "@/components/icons";
import {
  foundationValues,
  foundationWork,
  foundationRegistrations,
  foundationLocations,
} from "@/lib/about-content";
import { RealisticIcon, type RealisticIconName } from "./realistic-icons";
import { SectionTitle, ButtonLink } from "./shared";

export function AboutValues() {
  const icons: RealisticIconName[] = [
    "handshake",
    "users",
    "book-open",
    "shield-check",
    "sprout",
    "leaf",
  ];
  return (
    <section
      className="section container about-detail-section"
      aria-labelledby="about-values-title"
    >
      <p className="eyebrow">THE PRINCIPLES BEHIND OUR PURPOSE</p>
      <h2 id="about-values-title">What guides our work.</h2>
      <p className="about-section-lead">
        The way we work matters as much as what we do. These values keep people
        and their well-being at the centre of our decisions.
      </p>
      <div className="about-values-cards">
        {foundationValues.map(([title, text], index) => (
          <article key={title}>
            <RealisticIcon name={icons[index]} size={30} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function AboutWork() {
  return (
    <section
      className="section container about-detail-section"
      aria-labelledby="about-work-title"
    >
      <p className="eyebrow">CONNECTED NEEDS. PRACTICAL ACTION.</p>
      <h2 id="about-work-title">Our areas of work.</h2>
      <p className="about-section-lead">
        Well-being is shaped by many parts of everyday life. Our programmes
        connect learning, health, opportunity, rights and the environment
        through grassroots action.
      </p>
      <div className="about-work-cards">
        {foundationWork.map(([title, text], index) => (
          <article key={title}>
            <span className="about-work-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <ButtonLink href="/our-work/">Explore our programmes</ButtonLink>
    </section>
  );
}

export function AboutCredentials() {
  return (
    <section
      className="section container about-detail-section"
      aria-labelledby="about-facts-title"
    >
      <p className="eyebrow">KNOW THE FOUNDATION</p>
      <h2 id="about-facts-title">Key facts &amp; registrations.</h2>
      <p className="about-section-lead">
        Our organisation details, together in one place. Explore our published
        documents or contact the team for further information.
      </p>
      <dl className="about-registration-grid">
        {foundationRegistrations.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="about-content-actions">
        <ButtonLink href="/credentials/">View credentials</ButtonLink>
        <ButtonLink href="/policies/" secondary>
          Policies &amp; accountability
        </ButtonLink>
      </div>
      <div className="about-locations">
        <h3>Across communities in India.</h3>
        <p>
          Our geographic focus brings together communities across the following
          states and union territories. For local programmes and opportunities,
          connect with our team.
        </p>
        <ul>
          {foundationLocations.map((location) => (
            <li key={location}>{location}</li>
          ))}
        </ul>
        <a className="text-link" href="/contact/">
          Connect with the foundation{" "}
          <ArrowUpRight size={17} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

export function AboutPeople() {
  return (
    <section className="section container about-detail-section">
      <SectionTitle
        label="PEOPLE MAKE THE DIFFERENCE"
        title="A shared purpose. A collective effort."
        description="Our core team, volunteers, communities and institutional partners bring their skills and commitment to the foundation’s work. Get to know the people, the approach and the progress behind our programmes."
      />
      <div className="about-explore-cards">
        {[
          [
            "Our people",
            "Meet the Well Being Foundation core team.",
            "/our-team/",
          ],
          [
            "Our approach",
            "How community priorities shape practical support.",
            "/our-approach/",
          ],
          [
            "Our impact",
            "Explore updates, progress and accountability.",
            "/our-impact/",
          ],
        ].map(([title, text, href]) => (
          <a key={href} href={href}>
            <h3>{title}</h3>
            <p>{text}</p>
            <ArrowUpRight size={22} aria-hidden="true" />
          </a>
        ))}
      </div>
    </section>
  );
}
