"use client";
import { ArrowUpRight, BookOpen } from "@/components/icons";
import { thematicPages } from "@/lib/thematic-pages";
import { useSite } from "./context";
import { ProfileContent, ProfileProgrammeDirectory } from "./profile-content";
import { ButtonLink, ProgramGrid, SectionTitle } from "./shared";

export function ThematicNavigation({ active }: { active?: string }) {
  return (
    <nav className="foundation-topic-nav" aria-label="Explore thematic areas">
      <div className="container">
        {thematicPages.map((item) => (
          <a
            key={item.id}
            href={item.href}
            aria-label={item.title}
            aria-current={item.id === active ? "page" : undefined}
          >
            {item.shortLabel}
          </a>
        ))}
      </div>
    </nav>
  );
}

export function ThematicDetail({ topic }: { topic: string }) {
  const { content } = useSite();
  const page = thematicPages.find((item) => item.id === topic)!;
  const programmes = content.filter((item) => item.kind === "program");
  return (
    <>
      <section
        className="foundation-poster thematic-poster"
        data-topic={topic}
        aria-labelledby={`thematic-${topic}-title`}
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
              <a href="/our-work/">Thematic Area</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.title}</span>
            </nav>
            <p className="eyebrow">WELL BEING FOUNDATION · {page.title}</p>
            <h1 id={`thematic-${topic}-title`}>{page.headline}</h1>
            <p>{page.summary}</p>
          </div>
        </div>
      </section>
      <ThematicNavigation active={topic} />
      <section className="section container thematic-topic-intro">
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
      {topic === "programmes" && programmes.length > 0 && (
        <section
          className="section container thematic-programmes"
          aria-labelledby="thematic-programmes-title"
        >
          <p className="eyebrow">OUR PROGRAMME AREAS</p>
          <h2 id="thematic-programmes-title">Explore each area of work.</h2>
          <p className="muted">
            Choose an area to read its objectives and activities.
          </p>
          <ProgramGrid items={programmes} split useEntryImages />
        </section>
      )}
      <ProfileContent page={topic} />
      {topic === "programmes" && <ProfileProgrammeDirectory />}
      <section className="foundation-band">
        <div className="container foundation-two-columns">
          <div>
            <p className="eyebrow">IN PRACTICE</p>
            <h2>{page.practice.title}</h2>
            <p>{page.practice.text}</p>
          </div>
          <div className="thematic-practice">
            <h3>
              {topic === "programmes"
                ? "Plan your next step"
                : "What this involves"}
            </h3>
            <ul className="foundation-list">
              {page.practice.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="section container thematic-topic-resources">
        <SectionTitle label="RELATED INFORMATION" title="Take the next step." />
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
      <section className="section container foundation-contact-strip thematic-contact-strip">
        <div>
          <h2>Let’s explore the possibilities.</h2>
          <p>
            Contact the foundation about {page.title.toLowerCase()}, current
            opportunities or a relevant collaboration.
          </p>
        </div>
        <ButtonLink href="/contact/">Contact the foundation</ButtonLink>
      </section>
    </>
  );
}
