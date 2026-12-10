"use client";
import { MessageCircle } from "@/components/icons";
import {
  involvementPages,
  type InvolvementTopic,
} from "@/lib/involvement-pages";
import { SectionTitle } from "./shared";

export function InvolvementPoster({ topic }: { topic: InvolvementTopic }) {
  const page = involvementPages.find((item) => item.id === topic)!;
  return (
    <>
      <section
        className="foundation-poster involvement-poster"
        data-topic={topic}
        aria-labelledby={`${topic}-title`}
      >
        <img
          src={`/images/involvement/${topic === "fellowship" ? "internships" : page.id}.webp`}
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
              <a href="/get-involved/">Get Involved</a>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.title}</span>
            </nav>
            <p className="eyebrow">WELL BEING FOUNDATION · {page.title}</p>
            <h1 id={`${topic}-title`}>{page.headline}</h1>
            <p>{page.summary}</p>
          </div>
        </div>
      </section>
      <nav
        className="foundation-topic-nav"
        aria-label="Explore ways to get involved"
      >
        <div className="container">
          {involvementPages.map((item) => (
            <a
              key={item.id}
              href={`/${item.id}/`}
              aria-current={item.id === topic ? "page" : undefined}
            >
              {item.title}
            </a>
          ))}
        </div>
      </nav>
    </>
  );
}

export function InvolvementGuide({ topic }: { topic: InvolvementTopic }) {
  const page = involvementPages.find((item) => item.id === topic)!;
  return (
    <section className="foundation-band">
      <div className="container involvement-topic-guide">
        <SectionTitle label="GOOD TO KNOW" title={page.guideTitle} />
        <div className="foundation-content-grid">
          {page.points.map((point, index) => (
            <article key={point.title}>
              <span className="foundation-card-number">0{index + 1}</span>
              <h3>{point.title}</h3>
              <p>{point.text}</p>
            </article>
          ))}
        </div>
        <div className="foundation-contact-strip involvement-contact-strip">
          <div>
            <MessageCircle size={28} aria-hidden="true" />
            <h2>Let’s discuss your next step.</h2>
            <p>
              Tell the foundation about your interest and any questions you have
              about taking part.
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

export function Fellowship() {
  const page = involvementPages.find((item) => item.id === "fellowship")!;
  return (
    <>
      <InvolvementPoster topic="fellowship" />
      <section className="section container narrow">
        <SectionTitle label="FELLOWSHIP AT WBF" title="Learn, contribute and connect." description={page.introduction} />
        <a className="button" href="/contact/">Enquire about fellowship</a>
      </section>
      <InvolvementGuide topic="fellowship" />
    </>
  );
}
