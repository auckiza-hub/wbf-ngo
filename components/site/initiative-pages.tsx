"use client";
import { ArrowUpRight, BookOpen } from "@/components/icons";
import { initiativePages, type InitiativeTopic } from "@/lib/initiative-pages";
import { ButtonLink, SectionTitle } from "./shared";
import { useSite } from "./context";
import { contentPath } from "@/lib/content";
import { ProfileContent } from "./profile-content";

export function InitiativeDetail({ topic }: { topic: InitiativeTopic }) {
  const { content } = useSite();
  const workshop =
    topic === "project-her"
      ? content.find(
          (item) =>
            item.kind === "event" &&
            item.slug === "project-her-livelihood-generation-workshop",
        )
      : undefined;
  const page = initiativePages.find((item) => item.id === topic)!;
  return (
    <>
      <section
        className="foundation-poster initiative-poster"
        data-topic={topic}
        aria-labelledby={`initiative-${topic}-title`}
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
              <a href="/focus-areas/">Initiatives</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.title}</span>
            </nav>
            <p className="eyebrow">WELL BEING FOUNDATION · {page.title}</p>
            <h1 id={`initiative-${topic}-title`}>{page.headline}</h1>
            <p>{page.summary}</p>
          </div>
        </div>
      </section>
      <nav
        className="foundation-topic-nav initiative-topic-nav"
        aria-label="Explore initiatives"
      >
        <div className="container">
          {initiativePages.map((item) => (
            <a
              key={item.id}
              href={item.href}
              aria-label={item.title}
              aria-current={item.id === topic ? "page" : undefined}
            >
              {item.title}
            </a>
          ))}
        </div>
      </nav>
      <section className="section container initiative-topic-intro">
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
      {workshop && (
        <section className="section container initiative-workshop">
          <SectionTitle
            label="PUBLISHED ACTIVITY"
            title="Explore the Project HER workshop."
            description="See the published event record for its date, venue and details. Contact the team about future activities."
          />
          <a
            className="foundation-link-card initiative-workshop-card"
            href={contentPath(workshop)}
          >
            <BookOpen size={27} aria-hidden="true" />
            <div>
              <h3>{workshop.title}</h3>
              <p>{workshop.summary}</p>
            </div>
            <span>
              View workshop details{" "}
              <ArrowUpRight size={18} aria-hidden="true" />
            </span>
          </a>
        </section>
      )}
      <section className="foundation-band">
        <div className="container foundation-two-columns">
          <div>
            <p className="eyebrow">IN PRACTICE</p>
            <h2>{page.practice.title}</h2>
            <p>{page.practice.text}</p>
          </div>
          <div className="initiative-practice">
            <h3>Planning your participation</h3>
            <ul className="foundation-list">
              {page.practice.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="section container initiative-topic-resources">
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
      <section className="section container foundation-contact-strip initiative-contact-strip">
        <div>
          <h2>{page.contact.title}</h2>
          <p>{page.contact.text}</p>
        </div>
        <ButtonLink href="/contact/">Contact the foundation</ButtonLink>
      </section>
    </>
  );
}
