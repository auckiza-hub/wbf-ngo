"use client";

import { useState } from "react";
import { ArrowUpRight, BookOpen } from "@/components/icons";
import { profileSections, profileSourcePages } from "@/lib/profile-2025";
import { profilePagePreview } from "@/lib/profile-page-preview";
import {
  foundationRegistrations,
  foundationLocations,
} from "@/lib/about-content";

function ProfileSourcePages({ pages }: { pages: number[] }) {
  // Removed Brief, About/Vision and Commitment/Farha scans remain in the profile reader only.
  const inlinePages = pages.filter((number) => ![2, 3, 4].includes(number));
  if (!inlinePages.length) return null;
  return (
    <div className="profile-inline-pages">
      {inlinePages.map((number) => {
        const source = profileSourcePages[number - 1];
        const preview = profilePagePreview(number);
        return (
          <figure className="profile-inline-page" key={number}>
            <a
              href={preview.src}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open profile page ${number} at full size`}
            >
              <img
                src={preview.src}
                alt={source.title}
                width={preview.width}
                height={preview.height}
                loading="lazy"
              />
            </a>
          </figure>
        );
      })}
    </div>
  );
}

export function ProfileContent({
  page,
  showSourcePages = true,
}: {
  page: string;
  showSourcePages?: boolean;
}) {
  const sections = profileSections.filter((section) =>
    section.routes.includes(page),
  );
  const seenPages = new Set<number>();
  const sourcePagesBySection = new Map(
    sections.map((section) => [
      section.id,
      section.pages.filter((number) => {
        if (seenPages.has(number)) return false;
        seenPages.add(number);
        return true;
      }),
    ]),
  );
  if (!sections.length) return null;
  return (
    <section
      className="section container profile-content"
      aria-label="Foundation stories and programmes"
    >
      <header className="profile-section-heading">
        <h2>
          {page === "our-team"
            ? "People behind the journey."
            : page === "our-impact"
              ? "Progress, plans and the record behind them."
              : "The work behind our purpose."}
        </h2>
      </header>
      <div className="profile-content-list">
        {sections.map((section) => (
          <article
            className="profile-story"
            key={section.id}
            id={`profile-${section.id}`}
          >
            <div className={section.image ? "profile-story-layout" : undefined}>
              <div>
                <h3>{section.title}</h3>
                {section.paragraphs.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </div>
              {section.image && (
                <figure>
                  <img
                    src={`/images/profile-2025/${section.image}.webp`}
                    alt={section.alt || section.title}
                    loading="lazy"
                    width={1200}
                    height={800}
                  />
                </figure>
              )}
            </div>
            {section.items && (
              <ul
                className={`profile-item-list${["profile-team", "collaborations", "sustainable-development"].includes(section.id) ? " profile-directory" : ""}`}
              >
                {section.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
            {section.facts && (
              <dl className="profile-facts">
                {section.facts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {section.note && (
              <p className="profile-context-note">{section.note}</p>
            )}
            {showSourcePages && (
              <ProfileSourcePages pages={sourcePagesBySection.get(section.id) || []} />
            )}
          </article>
        ))}
      </div>
    </section>
  );
}

const programmeIds = [
  "open-pathshala",
  "vocational-learning",
  "professional-training",
  "feed-with-well-being",
  "naari-shakti",
  "legal-awareness",
  "health-hygiene",
  "school-development",
  "tree-plantation",
  "women-enterprise",
  "bag-of-bliss",
  "community-sports",
  "covid-response",
];

export function ProfileProgrammeDirectory() {
  return (
    <section
      className="section container profile-programmes"
      aria-labelledby="profile-programmes-title"
    >
      <h2 id="profile-programmes-title">
        Explore the initiatives and their stories.
      </h2>
      <p>
        Explore past activities and programme plans. Contact our team to find
        out how you can get involved.
      </p>
      <div className="profile-programme-grid">
        {programmeIds.map((id) => {
          const item = profileSections.find((section) => section.id === id)!;
          return (
            <a
              key={id}
              className="profile-programme-card"
              href={`/${item.routes[0]}/#profile-${id}`}
            >
              {item.image && (
                <img
                  src={`/images/profile-2025/${item.image}.webp`}
                  alt=""
                  loading="lazy"
                  width={600}
                  height={400}
                />
              )}
              <div>
                <h3>{item.title}</h3>
                <span className="text-link">
                  Read the programme story{" "}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}

export function ProfilePublicationLink() {
  return (
    <article className="profile-publication-link">
      <BookOpen size={30} aria-hidden="true" />
      <div>
        <h3>Well Being Foundation Profile</h3>
        <p>
          Organisation background, people, programmes, collaborations and the
          roadmap in a 20-page profile.
        </p>
      </div>
      <a className="button" href="/profile/#profile-source">
        Preview profile <ArrowUpRight size={17} aria-hidden="true" />
      </a>
    </article>
  );
}

export function ProfileArchive({ initialPage }: { initialPage?: string }) {
  const parsed = Number(initialPage);
  const [selected, setSelected] = useState(
    Number.isInteger(parsed) && parsed >= 1 && parsed <= 20 ? parsed : 1,
  );
  const source = profileSourcePages[selected - 1];
  const matching = profileSections.filter((section) =>
    section.pages.includes(selected),
  );
  return (
    <>
      <section
        className="section container profile-topic-index"
        aria-labelledby="profile-topic-index-title"
      >
        <p className="eyebrow">READ BY TOPIC</p>
        <h2 id="profile-topic-index-title">
          The profile, organised around your interests.
        </h2>
        <div className="profile-index-grid">
          {[
            ["About & journey", "/about/#profile-foundation-story"],
            ["Purpose & values", "/mission-vision/#profile-commitment"],
            ["People", "/our-team/"],
            ["Registrations", "/credentials/"],
            ["Programmes", "/programmes/#profile-programmes-title"],
            ["Impact & roadmap", "/our-impact/#profile-roadmap"],
            ["Collaborations", "/partners/"],
            ["Contact", "/contact/#profile-profile-contact"],
          ].map(([label, href]) => (
            <a href={href} key={href}>
              {label}
              <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
      <section
        id="profile-source"
        className="section container profile-source-preview"
        aria-labelledby="profile-source-title"
      >
        <h2 id="profile-source-title">Read the foundation profile.</h2>
        <p>
          Browse all 20 pages, including original photographs, posters and
          charts. Dates, course offers, team lists and figures reflect this
          publication. Targets remain plans; they are not presented as completed
          results.
        </p>
        <div className="profile-preview-controls">
          <label htmlFor="profile-page-select">
            Choose a page
            <select
              id="profile-page-select"
              value={selected}
              onChange={(event) => setSelected(Number(event.target.value))}
            >
              {profileSourcePages.map((item) => (
                <option key={item.number} value={item.number}>
                  {item.number}. {item.title}
                </option>
              ))}
            </select>
          </label>
          <div>
            <button
              type="button"
              onClick={() => setSelected(selected - 1)}
              disabled={selected === 1}
            >
              Previous page
            </button>
            <button
              type="button"
              onClick={() => setSelected(selected + 1)}
              disabled={selected === 20}
            >
              Next page
            </button>
          </div>
        </div>
        <p className="profile-preview-status" aria-live="polite">
          Page {selected} of 20 · {source.title}
        </p>
        <figure className="profile-source-figure">
          <a
            href={profilePagePreview(selected).src}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open profile page ${selected} at full size`}
          >
            <img
              key={selected}
              src={profilePagePreview(selected).src}
              alt={`Original profile page ${selected}: ${source.title}. A readable text version follows.`}
              width={profilePagePreview(selected).width}
              height={profilePagePreview(selected).height}
              loading="lazy"
            />
          </a>
        </figure>
        <div className="profile-readable-page" key={`text-${selected}`}>
          <h3>Page {selected}: readable content</h3>
          {selected === 2 ? (
            <>
              <dl className="profile-facts">
                {foundationRegistrations.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <h4>Geographic focus</h4>
              <p>{foundationLocations.join(", ")}.</p>
              <p>
                Education and skills, health and hygiene, women’s empowerment,
                sports, art, culture and heritage, environment, disaster
                response, livelihoods, and legal aid and human rights.
              </p>
            </>
          ) : (
            matching.map((section) => (
              <div key={section.id}>
                <h4>{section.title}</h4>
                {section.paragraphs.map((text) => (
                  <p key={text}>{text}</p>
                ))}
                {section.items && (
                  <ul>
                    {section.items.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                )}
                {section.facts && (
                  <dl className="profile-facts">
                    {section.facts.map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {section.note && (
                  <p className="profile-context-note">{section.note}</p>
                )}
              </div>
            ))
          )}
          <a className="text-link" href={`/${source.route}/`}>
            Explore the related page{" "}
            <ArrowUpRight size={17} aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}

export function ProfilePhotoCollection() {
  const photos = profileSections.filter((section) => section.image);
  return (
    <section
      className="section container profile-photo-collection"
      aria-labelledby="profile-photos-title"
    >
      <h2 id="profile-photos-title">Activities in pictures.</h2>
      <div className="profile-programme-grid">
        {photos.map((item) => (
          <a
            className="profile-programme-card"
            key={item.id}
            href={`/${item.routes[0]}/#profile-${item.id}`}
          >
            <img
              src={`/images/profile-2025/${item.image}.webp`}
              alt={item.alt}
              loading="lazy"
              width={600}
              height={400}
            />
            <div>
              <h3>{item.title}</h3>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
