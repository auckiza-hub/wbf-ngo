"use client";
import { editorialImages, editorialImageProps } from "@/lib/editorial-images";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin } from "@/components/icons";
import { niceDate } from "@/lib/content";
import { useSite } from "./context";
import { FocusCarousel } from "./focus-carousel";
import { StoriesMotion } from "./stories-motion";
import { HappyInterns } from "./happy-interns";
import {
  ButtonLink,
  SectionTitle,
  ProgramGrid,
  StoryCards,
  CTABand,
} from "./shared";

const pathways = [
  { value: "volunteer", label: "Give my time", href: "/become-a-volunteer/" },
  {
    value: "internship",
    label: "Build experience through an internship",
    href: "/volunteering-internships/",
  },
  {
    value: "partner",
    label: "Partner with the foundation",
    href: "/csr-partnerships/",
  },
  { value: "support", label: "Support the work", href: "/donate/" },
];

const bannerPhotos = [
  { image: "/images/home-community-pexels.jpg", width: 4608, height: 3072, alt: "A woman holding a young child among women and children at a gathering" },
  { image: "/images/home-sewing-pexels.jpg", width: 5472, height: 3648, alt: "A woman in a red sari seated at a sewing machine" },
];

export function Home() {
  const { content, organization: o, user } = useSite();
  const [pathway, setPathway] = useState(pathways[0].value);
  const [bannerIndex, setBannerIndex] = useState(0);
  useEffect(() => {
    // Start independently of image load events, which can precede hydration
    // when a banner photo is already cached.
    const timer = window.setInterval(() => {
      if (!document.hidden) setBannerIndex((index) => (index + 1) % bannerPhotos.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);
  const programs = content.filter((x) => x.kind === "program");
  const posts = content.filter((x) => x.kind === "post").slice(0, 3);
  const events = content
    .filter(
      (x) => x.kind === "event" && new Date(x.data.end).getTime() > Date.now(),
    )
    .sort(
      (a, b) =>
        new Date(a.data.start).getTime() - new Date(b.data.start).getTime(),
    )
    .slice(0, 2);
  const selectedPath = pathways.find((x) => x.value === pathway)!;
  const hero = {
    eyebrow: "PEOPLE. PURPOSE. POSSIBILITY.",
    title: o.heroTitle || "Empowering communities.\nFor a brighter tomorrow.",
    text:
      o.heroText ||
      "Together, we create opportunities for people to learn, thrive and build a better future.",
    link: "/our-work/",
    action: "Explore our work",
  };
  return (
    <>
      <section
        className="portal-hero"
        aria-label="Welcome to WBF"
        aria-roledescription="carousel"
        data-banner-slide={bannerIndex}
      >
        <div className="portal-hero-stage">
          {bannerPhotos.map((photo, index) => <img
            key={photo.image}
            className={"hero-photo portal-hero-photo portal-carousel-photo" + (bannerIndex === index ? " is-active" : "")}
            src={photo.image}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            aria-hidden={bannerIndex !== index}
            fetchPriority={index === 0 ? "high" : "auto"}
            loading="eager"
            decoding={index === 0 ? "auto" : "async"}
          />)}
          <div className="container portal-hero-inner">
            <div className="portal-hero-copy">
              <p className="eyebrow">{hero.eyebrow}</p>
              <h1>{hero.title}</h1>
              <p className="portal-hero-description">{hero.text}</p>
              <div className="portal-hero-actions">
                <ButtonLink href={hero.link} light>
                  {hero.action}
                </ButtonLink>
                <a
                  className="portal-hero-secondary"
                  href="/become-a-volunteer/"
                >
                  Become a volunteer <ArrowRight size={17} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className="portal-intro section"
        aria-label="About the foundation"
      >
        <div className="container">
          <article className="portal-intro-card">
            <img
              src={editorialImages["community-support"].src}
              {...editorialImageProps(editorialImages["community-support"].src)}
              alt={editorialImages["community-support"].alt}
              loading="lazy"
            />
            <div>
              <p className="eyebrow">WELL BEING FOUNDATION</p>
              <h2>Opportunity begins with people.</h2>
              <p>{o.about}</p>
              <a className="text-link" href="/about/">
                Get to know us <ArrowUpRight size={18} />
              </a>
            </div>
          </article>
          <article className="portal-intro-card portal-intro-reverse">
            <img
              src={editorialImages["shared-purpose"].src}
              {...editorialImageProps(editorialImages["shared-purpose"].src)}
              alt={editorialImages["shared-purpose"].alt}
              loading="lazy"
            />
            <div>
              <p className="eyebrow">OUR SHARED PURPOSE</p>
              <h2>Working together. Moving forward.</h2>
              <p>{o.mission}</p>
              <a className="text-link" href="/our-approach/">
                How we work <ArrowUpRight size={18} />
              </a>
            </div>
          </article>
        </div>
      </section>

      <section
        className="section container portal-opportunities"
        aria-label="Ways to participate and upcoming events"
      >
        <article className="portal-feature-card">
          <div>
            <p className="eyebrow">YOUR SKILLS CAN MAKE A DIFFERENCE</p>
            <h2>
              A place for you.
              <br />A purpose we share.
            </h2>
            <p>
              Bring your time, experience and ideas. Find a way to contribute to
              your community.
            </p>
            <ButtonLink href="/get-involved/">Find your opportunity</ButtonLink>
          </div>
          <img
            src="/images/volunteering.jpg"
            alt="People bringing their hands together — illustrative photograph"
            loading="lazy"
          />
        </article>
        <aside className="portal-events">
          <div className="portal-events-title">
            <h2>Coming together</h2>
            <a href="/events/" aria-label="Browse all events">
              <ArrowUpRight size={20} />
            </a>
          </div>
          <div className="portal-event-grid">
            {events.length ? (
              events.map((e) => (
                <a
                  key={e.id}
                  href={`/events/${e.slug}/`}
                  className="portal-event-card"
                >
                  <span className="portal-event-label">COMMUNITY EVENT</span>
                  <h3>{e.title}</h3>
                  <p>
                    <CalendarDays size={15} />
                    <time dateTime={e.data.start}>
                      {niceDate(e.data.start)}
                    </time>
                  </p>
                  <p>
                    <MapPin size={15} />
                    {e.data.location}
                  </p>
                  <span className="text-link">
                    View event <ArrowRight size={16} />
                  </span>
                </a>
              ))
            ) : (
              <p>
                New activities will appear here when dates are confirmed.
                Explore past events to see how communities come together.
              </p>
            )}
          </div>
          <a href="/events/" className="portal-all-link">
            Explore all events <ArrowRight size={16} />
          </a>
        </aside>
      </section>

      <section className="section portal-principles">
        <div className="container">
          <div className="portal-section-heading">
            <p className="eyebrow">BUILDING STRONGER COMMUNITIES</p>
            <h2>People at the heart of progress.</h2>
          </div>
          <div className="portal-principle-grid">
            {[
              [
                "01",
                "Community-led",
                "Listen to local priorities and work alongside the people involved.",
              ],
              [
                "02",
                "Opportunity-focused",
                "Connect learning, health and practical skills with everyday possibilities.",
              ],
              [
                "03",
                "Working together",
                "Bring communities, volunteers and partners around a shared purpose.",
              ],
            ].map(([number, title, copy]) => (
              <article key={number}>
                <span>{number}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
          <ButtonLink href="/our-approach/">Explore our approach</ButtonLink>
        </div>
      </section>

      <section
        className="portal-discovery section"
        aria-label="Find your next step"
      >
        <div className="container">
          <SectionTitle
            label="FIND YOUR WAY"
            title="Your next step starts here."
            description="Explore a focus area, contribute your time, or find the right opportunity for you."
            link="View careers"
            href="/careers/"
          />
          <div className="portal-discovery-grid">
            <article className="portal-discovery-card">
              <p className="eyebrow">I WANT TO EXPLORE</p>
              <h3>Our work</h3>
              <img
                src="/images/solar-training.jpeg"
                alt="Participants learning solar panel installation during a Well Being Foundation skills training session"
                width={1448}
                height={1086}
                loading="lazy"
                decoding="async"
              />
              <p>
                Education, skills, health and five more connected areas of
                community work.
              </p>
              <ButtonLink href="/our-work/">Find a focus area</ButtonLink>
            </article>
            <article className="portal-discovery-card">
              <p className="eyebrow">I WANT TO CONTRIBUTE</p>
              <h3>My time &amp; skills</h3>
              <img
                src={editorialImages["share-skills"].src}
                {...editorialImageProps(editorialImages["share-skills"].src)}
                alt={editorialImages["share-skills"].alt}
                loading="lazy"
              />
              <p>
                Explore volunteering, internships and partnerships with the
                foundation.
              </p>
              <ButtonLink href="/get-involved/">
                Explore opportunities
              </ButtonLink>
            </article>
            <article className="portal-pathfinder">
              <p className="eyebrow">A LITTLE GUIDANCE</p>
              <h3>
                Not sure
                <br />
                where to begin?
              </h3>
              <p>
                Choose what interests you. We’ll point you towards the right
                place.
              </p>
              <label htmlFor="wbf-interest">
                How would you like to take part?
              </label>
              <select
                id="wbf-interest"
                value={pathway}
                onChange={(e) => setPathway(e.target.value)}
              >
                {pathways.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>
              <ButtonLink href={selectedPath.href} light>
                Explore this option
              </ButtonLink>
              <a className="portal-pathfinder-contact" href="/contact/">
                Or speak with our team <ArrowRight size={16} />
              </a>
            </article>
          </div>
        </div>
      </section>

      <section className="section container portal-programmes" id="our-purpose">
        <SectionTitle
          label="EIGHT CONNECTED FOCUS AREAS"
          title="Many paths. One shared purpose."
          description="Practical work that connects learning, well-being, rights and the environment."
          link="View all focus areas"
          href="/our-work/"
        />
        <FocusCarousel><ProgramGrid items={programs} photographic /></FocusCarousel>
      </section>

      <section className="portal-account-band">
        <div className="container">
          <div>
            <p className="eyebrow">STAY CONNECTED TO YOUR JOURNEY</p>
            <h2>
              Your community.
              <br />
              Your next chapter.
            </h2>
            <p>
              Keep track of your applications and contributions, and stay
              connected with the foundation.
            </p>
          </div>
          <div className="portal-account-panel">
            <h3>{user ? "Welcome back." : "Start with a simple step."}</h3>
            <p>
              {user
                ? "Visit your account to follow your applications and updates."
                : "Create your account to start your journey with WBF."}
            </p>
            <ButtonLink href={user ? "/user/" : "/register/"} light>
              {user ? "Open my dashboard" : "Join the WBF community"}
            </ButtonLink>
            {!user && (
              <a href="/login/">
                Already a member? Sign in <ArrowRight size={16} />
              </a>
            )}
          </div>
        </div>
      </section>

      <HappyInterns />
      <StoriesMotion />
      <section className="section container portal-stories">
        <SectionTitle
          label="NEWS & STORIES"
          title="From our community."
          description="Read about the work, activities and people connected with the foundation."
          link="All stories"
          href="/blog/"
        />
        <StoryCards items={posts} editorial />
      </section>
      <CTABand />
    </>
  );
}
