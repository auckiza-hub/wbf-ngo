"use client";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  ShieldCheck,
  Eye,
} from "@/components/icons";
import { foundationPages, type FoundationTopic } from "@/lib/foundation-pages";
import {
  foundationMission,
  foundationVision,
  foundationValues,
  foundationRegistrations,
} from "@/lib/about-content";
import { ButtonLink, CTABand, SectionTitle } from "./shared";
import { PartnerLogos } from "./partner-logos";
import { PartnerApplication } from "../forms/partner-application";
import { ResourceNavigation } from "./resource-pages";
import { ProfileContent } from "./profile-content";
import { policyCovers } from "@/lib/policy-covers";

export function FoundationPoster({ topic }: { topic: FoundationTopic }) {
  const page = foundationPages[topic];
  const eventPhoto = topic === "credentials" || topic === "policies";
  const isAbout = topic === "about";
  const photo = isAbout
    ? { src: "/images/foundation/about-event.jpeg", alt: "Participants standing together at a Well Being Foundation event", width: 798, height: 985 }
    : topic === "partners"
      ? { src: "/images/foundation/partner-community.jpeg", alt: "Four Well Being Foundation team members walking together", width: 726, height: 638 }
      : null;

  if (isAbout) {
    return (
      <>
        <section
          className="about-cinematic-hero"
          aria-labelledby="foundation-about-title"
        >
          <img
            className="about-cinematic-hero-photo"
            src="/images/foundation/about-event.jpeg"
            alt="Participants standing together at a Well Being Foundation event"
            width={798}
            height={985}
            fetchPriority="high"
          />
          <div className="about-cinematic-hero-shade" aria-hidden="true" />
          <div className="about-cinematic-poster-title">
            <p className="about-cinematic-poster-label">
              WELL BEING FOUNDATION · ABOUT US
            </p>
            <h1 id="foundation-about-title">
              <span className="about-cinematic-built">People at the</span>{" "}
              <span className="about-cinematic-word">Heart of Change</span>
            </h1>
          </div>
          <div className="container about-cinematic-poster-footer">
            <div>
              <p className="about-cinematic-poster-kicker">OUR STORY</p>
              <p>
                Get to know Well Being Foundation.
                <br />
                Our community roots and the work that brings us together.
              </p>
            </div>
            <a href="/mission-vision/">
              Our Mission & Vision <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </div>
        </section>
        <nav className="foundation-topic-nav" aria-label="Explore the foundation">
          <div className="container">
            {Object.entries(foundationPages).filter(([key]) => key !== "mission").map(([key, item]) => (
              <a
                href={item.href}
                key={key}
                aria-current={key === topic ? "page" : undefined}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      </>
    );
  }

  return (
    <>
      <section
        className={photo ? "about-photo-hero" : "foundation-poster"}
        data-topic={topic}
        aria-labelledby={`foundation-${topic}-title`}
      >
        <img
          src={photo?.src ?? (eventPhoto ? `/images/foundation/${topic}-event.jpeg` : `/images/foundation/${page.image}.webp`)}
          alt={photo?.alt ?? page.alt}
          width={photo?.width ?? (eventPhoto ? 2400 : topic === "mission" ? 1672 : 1536)}
          height={photo?.height ?? (eventPhoto ? 1602 : topic === "mission" ? 941 : 1024)}
          fetchPriority="high"
        />
        {!photo && <div className="foundation-poster-shade" aria-hidden="true" />}
        <div className={photo ? "about-photo-hero-inner" : "container foundation-poster-inner"}>
          <div className={photo ? "about-photo-hero-copy" : "foundation-poster-copy"}>
            <nav aria-label="Breadcrumb">
              <a href="/">Home</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.label}</span>
            </nav>
            <p className="eyebrow">WELL BEING FOUNDATION · {page.label}</p>
            <h1 id={`foundation-${topic}-title`}>{page.title}</h1>
            <p>{page.description}</p>
          </div>
        </div>
      </section>
      <nav className="foundation-topic-nav" aria-label="Explore the foundation">
        <div className="container">
          {Object.entries(foundationPages).filter(([key]) => key !== "mission").map(([key, item]) => (
            <a
              href={item.href}
              key={key}
              aria-current={key === topic ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}

export function MissionVision() {
  return (
    <>
      <FoundationPoster topic="mission" />
      <section
        className="section container foundation-purpose-grid"
        aria-label="Our mission and vision"
      >
        <article>
          <Compass size={32} aria-hidden="true" />
          <p className="eyebrow">OUR WORK TODAY</p>
          <h2>Our mission</h2>
          <p>{foundationMission}</p>
        </article>
        <article>
          <Eye size={32} aria-hidden="true" />
          <p className="eyebrow">THE FUTURE WE WORK TOWARDS</p>
          <h2>Our vision</h2>
          <p>{foundationVision}</p>
        </article>
      </section>
      <section className="foundation-band">
        <div className="container">
          <SectionTitle
            label="FROM PURPOSE TO PRACTICE"
            title="How our purpose shapes our work."
            description="A shared direction becomes meaningful through everyday choices, local participation and practical support."
          />
          <div className="foundation-content-grid">
            {[
              [
                "Listen first",
                "Begin with the experiences, strengths and priorities of the people involved. Community participation helps identify the support that matters locally.",
              ],
              [
                "Connect opportunities",
                "Bring education, healthcare, skills and livelihood support into a connected view of well-being. Different needs often call for people and programmes to work together.",
              ],
              [
                "Build for the future",
                "Support confidence, knowledge and practical skills that people can continue to use. Long-term well-being includes dignity, inclusion and the ability to make informed choices.",
              ],
            ].map(([title, text], index) => (
              <article key={title}>
                <span className="foundation-card-number">0{index + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section container">
        <SectionTitle
          label="OUR VALUES"
          title="The principles behind our purpose."
        />
        <div className="foundation-content-grid">
          {foundationValues.map(([title, text]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="foundation-actions">
          <ButtonLink href="/our-work/">Explore our work</ButtonLink>
          <ButtonLink href="/our-approach/" secondary>
            How we work
          </ButtonLink>
        </div>
      </section>
      <ProfileContent page="mission-vision" />
      <CTABand />
    </>
  );
}

export function FoundationPartners() {
  return (
    <>
      <FoundationPoster topic="partners" />
      <nav className="container partners-page-actions" aria-label="Partnership sections">
        <ButtonLink href="#partner-form">Start a CSR Partnership</ButtonLink>
        <a href="#partner-logos">Our partners</a>
        <a href="#why-partner">Why partner with WBF?</a>
        <a href="#how-partnership-works">How it works</a>
      </nav>
      <PartnerLogos />
      <section className="foundation-band partners-benefits" id="why-partner">
        <div className="container">
          <SectionTitle label="SHARED PURPOSE" title="Why Partner With WBF NGO?" description="Bring your organisation’s strengths together with community priorities to shape a meaningful collaboration." />
          <div className="foundation-content-grid">
            {[
              ["Connect with community needs", "Explore opportunities in education, health, women’s empowerment, skills and livelihoods. Start with the people and priorities your contribution can support."],
              ["Contribute in a way that fits", "Discuss programme funding, employee volunteering, mentoring, technology or practical resources. Shape a contribution around your team’s capabilities."],
              ["Agree on a clear direction", "Define the proposed activities, responsibilities, timeline and intended outcomes together. Discuss how progress and learning will be shared before work begins."],
            ].map(([title, description], index) => (
              <article key={title}>
                <span className="foundation-card-number">0{index + 1}</span>
                <h3>{title}</h3><p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="section container" id="how-partnership-works">
        <SectionTitle label="FROM CONVERSATION TO COLLABORATION" title="How It Works" />
        <ol className="foundation-steps">
          <li><strong>Share your proposal</strong><p>Tell us about your organisation, preferred focus area and the support you have in mind using the form below.</p></li>
          <li><strong>Explore the fit</strong><p>The foundation reviews your proposal and can contact you to discuss community needs, resources and a suitable scope.</p></li>
          <li><strong>Plan the partnership</strong><p>If there is a mutual fit, agree on responsibilities, timelines and reporting before beginning the collaboration.</p></li>
        </ol>
      </section>
      <PartnerApplication embedded />
    </>
  );
}

export function FoundationCredentials() {
  return (
    <>
      <FoundationPoster topic="credentials" />
      <section className="section container">
        <SectionTitle
          label="KNOW THE FOUNDATION"
          title="Organisation details, in one place."
          description="Registration information supplied by Well Being Foundation. For copies of records or questions about a particular registration, use the document links below or contact the team."
        />
        <dl className="about-registration-grid">
          {foundationRegistrations.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="foundation-band">
        <div className="container">
          <SectionTitle
            label="PUBLISHED RECORDS"
            title="Explore the supporting documents."
          />
          <div className="foundation-content-grid">
            {[
              [
                "Registrations & licenses",
                "Browse the registration documents available in the resource library.",
                "/license/",
              ],
              [
                "Certificates",
                "View certificates published by the foundation and open the available source documents.",
                "/certificates/",
              ],
              [
                "Downloads",
                "Find files uploaded and published by the team, with PDF preview and download options.",
                "/downloads/",
              ],
            ].map(([title, text, href]) => (
              <a className="foundation-link-card" href={href} key={href}>
                <ShieldCheck size={28} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{text}</p>
                <span>
                  View documents <ArrowUpRight size={18} aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="section container foundation-contact-strip">
        <div>
          <h2>Need a particular record?</h2>
          <p>
            Tell us the document or registration you are looking for so the team
            can help with the relevant information.
          </p>
        </div>
        <ButtonLink href="/contact/">Request information</ButtonLink>
      </section>
    </>
  );
}

export function FoundationPolicies() {
  return (
    <>
      <FoundationPoster topic="policies" />
      <section className="section policy-library" aria-labelledby="policy-library-title">
        <div className="container">
          <div className="policy-library-heading">
            <div>
              <p className="eyebrow">OUR POLICY LIBRARY</p>
              <h2 id="policy-library-title">Principles that guide our work.</h2>
              <p>Explore the foundation’s policies. Open available PDFs below; for other full policy documents or a question, <Link href="/contact/">contact our team</Link>.</p>
            </div>
            <span className="policy-library-count">16 policies</span>
          </div>
          <div className="policy-cover-grid">
            {policyCovers.map(({ title, number, image, pdf }) => (
              <a
                className="policy-cover-card"
                href={pdf || image}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${title} ${pdf ? "PDF" : "cover"} (opens in a new tab)`}
                key={image}
              >
                <div className="policy-cover-image">
                  <img src={image} alt={`${title} original cover`} width={819} height={1024} loading="lazy" decoding="async" />
                </div>
                <div className="policy-cover-details">
                  <span className="policy-cover-number">POLICY {number}</span>
                  <h3>{title}</h3>
                  <span className="policy-cover-action">{pdf ? "View PDF" : "View cover"} <ArrowUpRight size={18} aria-hidden="true" /></span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section className="section container">
        <SectionTitle
          label="INFORMATION YOU CAN REFER TO"
          title="Understand how to take part."
          description="These pages explain the website’s notices and terms. Choose a topic to read the details before sharing information, submitting an application or making a contribution."
        />
        <div className="foundation-content-grid foundation-policy-grid">
          {[
            [
              "Privacy",
              "Understand the information shared through the website and find the contact route for privacy questions.",
              "/privacy/",
            ],
            [
              "Terms of use",
              "Read the terms for using the website and its information, forms and services.",
              "/terms/",
            ],
            [
              "Refunds & contributions",
              "Review the available refund information and the contact process for a contribution-related query.",
              "/refund/",
            ],
            [
              "Cookies",
              "Learn about the website’s cookie notice and information relevant to your browsing choices.",
              "/cookies/",
            ],
          ].map(([title, text, href]) => (
            <a className="foundation-link-card" href={href} key={href}>
              <BookOpen size={27} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
              <span>
                Read {title.toLowerCase()}{" "}
                <ArrowUpRight size={18} aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>
      <section className="foundation-band">
        <div className="container foundation-two-columns">
          <div>
            <p className="eyebrow">RESPONSIBLE PARTICIPATION</p>
            <h2>Clarity helps everyone.</h2>
            <p>
              Read the information relevant to your interaction with the
              foundation. If you need a specific organisational policy or
              clarification, contact the team with the policy name and the
              context of your request.
            </p>
          </div>
          <div>
            <h3>Useful information to include</h3>
            <ul className="foundation-list">
              <li>The policy or website notice you are asking about.</li>
              <li>The application, activity or contribution involved.</li>
              <li>Your question and a contact address for a response.</li>
            </ul>
            <ButtonLink href="/contact/">Ask a policy question</ButtonLink>
          </div>
        </div>
      </section>
      <section className="section container foundation-contact-strip">
        <div>
          <h2>Looking for governance information?</h2>
          <p>
            Explore the foundation’s governance framework and published records.
          </p>
        </div>
        <ButtonLink href="/governance/" secondary>
          Explore governance
        </ButtonLink>
      </section>
      <section className="resource-policy-links" aria-label="Related resources">
        <div className="container"><p className="eyebrow">RESOURCE LIBRARY</p><h2>Explore related information.</h2></div>
        <ResourceNavigation active="policies" />
      </section>
    </>
  );
}
