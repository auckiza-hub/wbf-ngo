"use client";
import { ArrowUpRight, BookOpen } from "@/components/icons";
import { governancePages, type GovernanceTopic } from "@/lib/governance-pages";
import { ButtonLink, SectionTitle } from "./shared";
import { ProfileContent } from "./profile-content";

export function GovernanceDetail({ topic }: { topic: GovernanceTopic }) {
  const page = governancePages.find((item) => item.id === topic)!;
  const isArtwork =
    topic === "board-governance" || topic === "legal-regulatory-compliance";
  return (
    <>
      {isArtwork ? (
        <section
          className="governance-artwork-banner"
          data-topic={topic}
          aria-labelledby={`governance-${topic}-title`}
        >
          <h1 id={`governance-${topic}-title`} className="governance-banner-title">
            {page.headline}
          </h1>
          <div className="governance-artwork-full-banner">
            <img
              src={`/images/governance/${topic}.webp`}
              alt={page.alt || `${page.title} — NGO leadership, accountability and impact`}
              width={2048}
              height={topic === "board-governance" ? 982 : 1152}
              fetchPriority="high"
            />
          </div>
        </section>
      ) : (
        <section
          className="foundation-poster governance-poster"
          data-topic={topic}
          aria-labelledby={`governance-${topic}-title`}
        >
          <img
            src={page.image}
            alt={page.alt}
            width={1536}
            height={1024}
            fetchPriority="high"
          />
          <div className="foundation-poster-shade" aria-hidden="true" />
          <div className="container foundation-poster-inner">
            <div className="foundation-poster-copy">
              <nav aria-label="Breadcrumb">
                <a href="/">Home</a>
                <span aria-hidden="true">/</span>
                <a href="/governance/">Governance</a>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{page.title}</span>
              </nav>
              <p className="eyebrow">WELL BEING FOUNDATION · {page.title}</p>
              <h1 id={`governance-${topic}-title`}>{page.headline}</h1>
              <p>{page.summary}</p>
            </div>
          </div>
        </section>
      )}
      <nav
        className="foundation-topic-nav governance-topic-nav"
        aria-label="Explore governance"
      >
        <div className="container">
          {governancePages.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-label={item.title}
              aria-current={item.id === topic ? "page" : undefined}
            >
              {item.shortLabel}
            </a>
          ))}
        </div>
      </nav>
      <section className="section container governance-topic-intro">
        <SectionTitle
          label={page.title.toUpperCase()}
          title={page.introduction.title}
          description={page.introduction.text}
        />
        <div className="foundation-content-grid">
          {page.priorities.map((item, index) => (
            <article key={item.title}>
              <span className="foundation-card-number">0{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>
      <ProfileContent page={topic} />
      <section className="foundation-band">
        <div className="container foundation-two-columns">
          <div>
            <p className="eyebrow">IN PRACTICE</p>
            <h2>{page.practice.title}</h2>
            <p>{page.practice.text}</p>
          </div>
          <div className="governance-practice">
            <h3>Information that supports this work</h3>
            <ul className="foundation-list">
              {page.practice.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="section container governance-topic-resources">
        <SectionTitle
          label="RELATED INFORMATION"
          title="Explore the relevant resources."
        />
        <div className="foundation-content-grid">
          {page.resources.map((item) => (
            <a
              className="foundation-link-card"
              key={item.href}
              href={item.href}
            >
              <BookOpen size={27} aria-hidden="true" />
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <span>
                Explore <ArrowUpRight size={18} aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>
      <section className="section container foundation-contact-strip governance-contact-strip">
        <div>
          <h2>{page.contact.title}</h2>
          <p>{page.contact.text}</p>
        </div>
        <ButtonLink href="/contact/">Contact the foundation</ButtonLink>
      </section>
    </>
  );
}
