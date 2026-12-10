"use client";
import { MessageCircle } from "@/components/icons";
import { mediaPages, type MediaTopic } from "@/lib/media-pages";
import { SectionTitle } from "./shared";

export function MediaPoster({ topic }: { topic: MediaTopic }) {
  const page = mediaPages.find((item) => item.id === topic)!;
  return (
    <>
      <section
        className="foundation-poster media-poster"
        data-topic={topic}
        aria-labelledby={`${topic}-title`}
      >
        <img
          src={`/images/media/${page.id}.webp`}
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
              <span>Media</span>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{page.title}</span>
            </nav>
            <p className="eyebrow">WELL BEING FOUNDATION · {page.title}</p>
            <h1 id={`${topic}-title`}>{page.headline}</h1>
            <p>{page.summary}</p>
          </div>
        </div>
      </section>
      <nav className="foundation-topic-nav" aria-label="Explore media">
        <div className="container">
          {mediaPages.map((item) => (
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

export function MediaGuide({ topic }: { topic: MediaTopic }) {
  const page = mediaPages.find((item) => item.id === topic)!;
  return (
    <section className="foundation-band">
      <div className="container media-topic-guide">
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
        <div className="foundation-contact-strip media-contact-strip">
          <div>
            <MessageCircle size={28} aria-hidden="true" />
            <h2>Have a media enquiry?</h2>
            <p>
              Share the article, image or video title and the information you
              need with the foundation.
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
