"use client";
import { BookOpen } from "@/components/icons";
import { resourcePages, type ResourceTopic } from "@/lib/resource-pages";
import { SectionTitle } from "./shared";

export function ResourceNavigation({ active }: { active: ResourceTopic }) {
  return (
    <nav className="foundation-topic-nav" aria-label="Explore resources">
      <div className="container">
        {resourcePages.map((item) => (
          <a
            key={item.id}
            href={`/${item.id}/`}
            aria-current={item.id === active ? "page" : undefined}
          >
            {item.title}
          </a>
        ))}
      </div>
    </nav>
  );
}

export function ResourcePoster({ topic }: { topic: ResourceTopic }) {
  const page = resourcePages.find((item) => item.id === topic)!;
  return (
    <>
      <section
        className="foundation-poster resource-poster"
        data-topic={topic}
        aria-labelledby={`${topic}-title`}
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
              <a href="/resources/">Resources</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.title}</span>
            </nav>
            <p className="eyebrow">WELL BEING FOUNDATION · {page.title}</p>
            <h1 id={`${topic}-title`}>{page.headline}</h1>
            <p>{page.summary}</p>
          </div>
        </div>
      </section>
      <ResourceNavigation active={topic} />
    </>
  );
}

export function ResourceGuide({ topic }: { topic: ResourceTopic }) {
  const page = resourcePages.find((item) => item.id === topic)!;
  return (
    <section className="foundation-band">
      <div className="container resource-topic-guide">
        <SectionTitle
          label={
            topic === "testimonials"
              ? "COMMUNITY PERSPECTIVES"
              : "USING THESE RESOURCES"
          }
          title={page.guideTitle}
        />
        <div className="foundation-content-grid">
          {page.points.map((point, index) => (
            <article key={point.title}>
              <span className="foundation-card-number">0{index + 1}</span>
              <h3>{point.title}</h3>
              <p>{point.text}</p>
            </article>
          ))}
        </div>
        <div className="foundation-contact-strip resource-contact-strip">
          <div>
            <BookOpen size={28} aria-hidden="true" />
            <h2>
              {topic === "testimonials"
                ? "Have an experience to share?"
                : "Looking for specific information?"}
            </h2>
            <p>
              {topic === "testimonials"
                ? "Tell the foundation about the activity and the experience you would like to discuss."
                : "Include the document title, year or reference and your question when contacting the foundation."}
            </p>
          </div>
          <a className="button" href="/contact/">
            Contact the team
          </a>
        </div>
      </div>
    </section>
  );
}
