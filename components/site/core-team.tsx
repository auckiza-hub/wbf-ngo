"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Search, Users } from "@/components/icons";
import { profileTeam } from "@/lib/profile-2025";
import { foundationLinks } from "@/lib/foundation-pages";
import { useSite } from "./context";
import { CTABand } from "./shared";

const currentPortraits: Record<string, string> = {
  "saad-khan": "/images/saad-khan.jpeg",
  "farha-naaz": "/images/farha-naaz.jpeg",
  "shivam-mehrotra": "/images/shivam-mehrotra.jpeg",
  "zahid-khan": "/images/zahid-khan.jpeg",
};

const nameKey = (name: string) =>
  name.trim().toLocaleLowerCase().replace(/\s+/g, " ");
const tabs = ["All members", "Current team"] as const;

export function CoreTeam() {
  const { content } = useSite();
  const [filter, setFilter] = useState<(typeof tabs)[number]>("Current team");
  const [search, setSearch] = useState("");
  const current = content.filter((entry) => entry.kind === "team");
  const members = profileTeam.map((name, index) => {
    const entry = current.find(
      (person) => nameKey(person.title) === nameKey(name),
    );
    return {
      id: entry?.id || `profile-team-${index}`,
      name: entry?.title || name,
      role: entry?.summary || "Team member",
      image:
        entry?.image ||
        (entry && currentPortraits[entry.slug]) ||
        `/images/team-profile-2025/member-${index + 1}.webp`,
      current: Boolean(entry),
      profile: true,
    };
  });
  const additional = current
    .filter(
      (entry) =>
        !members.some(
          (person) => nameKey(person.name) === nameKey(entry.title),
        ),
    )
    .map((entry) => ({
      id: entry.id,
      name: entry.title,
      role: entry.summary || "Team member",
      image: entry.image || currentPortraits[entry.slug] || "",
      current: true,
      profile: false,
    }));
  const all = [...members, ...additional];
  const query = search.trim().toLocaleLowerCase();
  const visible = all.filter(
    (person) =>
      (filter === "All members" || person.current) &&
      `${person.name} ${person.role}`.toLocaleLowerCase().includes(query),
  );

  return (
    <div className="core-team-page">
      <section className="core-team-hero" aria-labelledby="core-team-title">
        <img
          className="core-team-hero-photo"
          src="/images/profile-2025/foundation-history.webp"
          alt="Well Being Foundation group at a community event"
          width={1200}
          height={549}
          fetchPriority="high"
        />
        <div className="core-team-hero-shade" aria-hidden="true" />
        <div className="core-team-poster-title">
          <p className="core-team-poster-label">
            WELL BEING FOUNDATION · OUR PEOPLE
          </p>
          <h1 id="core-team-title">
            <span className="core-team-built">Built on</span>{" "}
            <span className="core-team-word">Teamwork</span>
          </h1>
        </div>
        <div className="core-team-width core-team-poster-footer">
          <div>
            <p className="core-team-poster-kicker">CORE TEAM</p>
            <p>
              Meet the people behind Well Being Foundation.
              <br />
              Different strengths. One shared purpose.
            </p>
          </div>
          <a href="/get-involved/">
            Join our team <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
      </section>
      <nav
        className="foundation-topic-nav core-team-navigation"
        aria-label="Explore the foundation"
      >
        <div className="core-team-width">
          {foundationLinks.map(([label, href]) => (
            <a
              key={href}
              href={href}
              aria-current={href === "/our-team/" ? "page" : undefined}
            >
              {label}
            </a>
          ))}
        </div>
      </nav>
      <section
        className="core-team-directory core-team-width"
        aria-label="Core team directory"
      >
        <div className="core-team-tools">
          <div
            className="core-team-filters"
            role="group"
            aria-label="Filter team members"
          >
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={filter === tab}
                onClick={() => setFilter(tab)}
              >
                <Users size={17} aria-hidden="true" />
                {tab}
              </button>
            ))}
          </div>
          <label className="core-team-search">
            <Search size={19} aria-hidden="true" />
            <input
              aria-label="Search team members"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search team members…"
            />
          </label>
        </div>
        {visible.length > 0 && (
          <TeamCarousel key={`${filter}-${query}`} members={visible} />
        )}
        {!visible.length && (
          <div className="core-team-empty">
            <h2>No matching members</h2>
            <p>Try another name or view all team members.</p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setFilter("All members");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
      <CTABand />
    </div>
  );
}

type TeamMember = {
  id: string;
  name: string;
  role: string;
  image: string;
};

function TeamCarousel({ members }: { members: TeamMember[] }) {
  const track = useRef<HTMLDivElement>(null);
  const initial = members.length > 2 ? 1 : 0;
  const [active, setActive] = useState(initial);
  const activeRef = useRef(initial);
  const drag = useRef<{ x: number; scroll: number } | null>(null);

  function goTo(index: number, smooth = true) {
    const element = track.current;
    const card = element?.children[index] as HTMLElement | undefined;
    if (!element || !card) return;
    element.scrollTo({
      left: card.offsetLeft - (element.clientWidth - card.offsetWidth) / 2,
      behavior:
        smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "smooth"
          : "instant",
    });
  }

  function syncActive() {
    const element = track.current;
    if (!element) return;
    const centre = element.scrollLeft + element.clientWidth / 2;
    let nearest = 0;
    let distance = Infinity;
    Array.from(element.children).forEach((child, index) => {
      const card = child as HTMLElement;
      const next = Math.abs(card.offsetLeft + card.offsetWidth / 2 - centre);
      if (next < distance) {
        nearest = index;
        distance = next;
      }
    });
    activeRef.current = nearest;
    setActive(nearest);
  }

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    goTo(activeRef.current, false);
    const observer = new ResizeObserver(() => goTo(activeRef.current, false));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className="core-team-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Team portraits"
    >
      <div
        className="core-team-cards"
        ref={track}
        tabIndex={0}
        aria-label="Team members. Use left and right arrow keys to browse."
        onScroll={syncActive}
        onKeyDown={(event) => {
          const next =
            event.key === "ArrowRight"
              ? Math.min(active + 1, members.length - 1)
              : event.key === "ArrowLeft"
                ? Math.max(active - 1, 0)
                : event.key === "Home"
                  ? 0
                  : event.key === "End"
                    ? members.length - 1
                    : null;
          if (next !== null) {
            event.preventDefault();
            goTo(next);
          }
        }}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse" || event.button !== 0) return;
          drag.current = {
            x: event.clientX,
            scroll: event.currentTarget.scrollLeft,
          };
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.dataset.dragging = "true";
        }}
        onPointerMove={(event) => {
          if (drag.current)
            event.currentTarget.scrollLeft =
              drag.current.scroll - (event.clientX - drag.current.x);
        }}
        onLostPointerCapture={(event) => {
          drag.current = null;
          delete event.currentTarget.dataset.dragging;
          goTo(activeRef.current);
        }}
        onPointerUp={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId);
        }}
      >
        {members.map((person, index) => (
          <article
            className="core-team-card"
            key={person.id}
            data-active={index === active}
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${members.length}: ${person.name}`}
          >
            <div className="core-team-avatar">
              {person.image ? (
                <img
                  src={person.image}
                  alt={person.name}
                  width={600}
                  height={600}
                  loading={Math.abs(index - active) < 2 ? "eager" : "lazy"}
                  draggable={false}
                />
              ) : (
                <span>
                  {person.name
                    .split(/\s+/)
                    .map((part) => part[0])
                    .slice(0, 2)
                    .join("")}
                </span>
              )}
            </div>
            <div className="core-team-person">
              <h3>{person.name}</h3>
              <p>{person.role}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="core-team-carousel-controls">
        <button
          type="button"
          className="core-team-arrow"
          aria-label="Previous team member"
          disabled={active === 0}
          onClick={() => goTo(active - 1)}
        >
          <ArrowLeft size={20} />
        </button>
        <div className="core-team-dots" aria-label="Choose a team member">
          {members.map((person, index) => (
            <button
              key={person.id}
              type="button"
              aria-label={`Show ${person.name}`}
              aria-current={index === active ? "true" : undefined}
              onClick={() => goTo(index)}
            >
              <span />
            </button>
          ))}
        </div>
        <button
          type="button"
          className="core-team-arrow"
          aria-label="Next team member"
          disabled={active === members.length - 1}
          onClick={() => goTo(active + 1)}
        >
          <ArrowRight size={20} />
        </button>
      </div>
      <p
        className="core-team-slide-status"
        aria-live="polite"
        aria-atomic="true"
      >
        {active + 1} / {members.length} · {members[active].name}
      </p>
    </div>
  );
}
