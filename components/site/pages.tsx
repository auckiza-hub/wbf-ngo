"use client";
import { useState } from "react";
import { CoreTeam } from "./core-team";
import { ProfileContent, ProfileArchive, ProfilePublicationLink, ProfilePhotoCollection } from "./profile-content";
import {
  ArrowUpRight,
  ArrowRight,
  Download,
  MapPin,
  CalendarDays,
  Clock,
  Search,
  Leaf,
  Sprout,
  HeartHandshake,
  ShieldCheck,
  BookOpen,
  HeartPulse,
  Users,
  Mail,
  Play,
  CheckCircle2,
  FileText,
  X,
} from "lucide-react";
import { RealisticIcon, type RealisticIconName } from "./realistic-icons";
import { useSite } from "./context";
import { ThematicNavigation } from "./thematic-pages";
import { ImpactPoster, ImpactContext, ImpactResources } from "./impact-pages";
import { EventPoster, EventGuide } from "./event-pages";
import { eventPages, eventMatchesView, type EventTopic } from "@/lib/event-pages";
import { MediaPoster, MediaGuide } from "./media-pages";
import { mediaPages, type MediaTopic } from "@/lib/media-pages";
import { ResourcePoster, ResourceGuide } from "./resource-pages";
import { resourcePages } from "@/lib/resource-pages";
import { InvolvementPoster, InvolvementGuide } from "./involvement-pages";
import { involvementPages } from "@/lib/involvement-pages";
import {
  PageHero,
  SectionTitle,
  ProgramGrid,
  StoryCards,
  ButtonLink,
  CTABand,
  Empty,
  ContactDetails,
  Notice,
} from "./shared";
import { foundationMission, foundationVision } from "@/lib/about-content";
import { LegalPage } from "./legal-page";
import {
  AboutValues,
  AboutWork,
  AboutCredentials,
  AboutPeople,
} from "./about-details";
import { FoundationPoster } from "./foundation-pages";
import { governancePages } from "@/lib/governance-pages";
import { ContactForm } from "../forms/contact";
import { PartnerApplication } from "../forms/partner-application";
import { ApplicationForm } from "../forms/application";
import {
  niceDate,
  contentPath,
  type Entry,
  routeTitles,
} from "@/lib/content";
export function Governance() {
  return (
    <>
      <PageHero
        eyebrow="GOVERNANCE & ACCOUNTABILITY"
        title="Governance"
        description="Strategic direction, transparent systems and accountability across the foundation’s work."
        compact
      />
      <section
        className="section container governance-grid"
        aria-label="Governance framework"
      >
        {governancePages.map(({ id, title, summary, href }, index) => (
          <article
            className="governance-card"
            id={id}
            key={id}
            aria-labelledby={`${id}-title`}
          >
            <span className="governance-number" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <h2 id={`${id}-title`}>{title}</h2>
            <p>{summary}</p>
            <a className="text-link governance-topic-link" href={href} aria-label={`Explore ${title}`}>
              Explore topic <ArrowUpRight size={18} aria-hidden="true" />
            </a>
          </article>
        ))}
      </section>
      <section className="section container tight-top">
        <ButtonLink href="/resources/" secondary>
          View published documents
        </ButtonLink>
      </section>
    </>
  );
}
export function About() {
  return (
    <>
      <FoundationPoster topic="about" />
      <section id="our-purpose" className="about-overview" aria-labelledby="about-overview-title">
        <div className="container about-overview-grid">
          <div className="about-overview-copy">
            <h2 id="about-overview-title">About WBF</h2>
            <p>
              Well Being Foundation is a non-governmental, non-profit
              organisation working alongside underserved communities to improve
              access to education, healthcare, skills and essential support.
            </p>
            <p>
              We believe that education can change lives and open doors to
              opportunity. By connecting individuals and families with practical
              resources, training and care, we help them build greater
              independence and a more secure future.
            </p>
            <p>
              Our work brings education, health, women’s empowerment,
              livelihoods, rights, sports, culture and the environment into one
              connected view of well-being. We listen to local priorities and
              work with communities, volunteers and institutions to turn shared
              goals into action.
            </p>
            <p className="field-help">
              Registered on 1 June 2015 · Registration No. 1018
            </p>
            <ButtonLink href="/profile/">
              Know More
            </ButtonLink>
            <nav
              className="about-quick-links"
              aria-label="Explore the foundation"
            >
              <a href="/our-team/">Meet the team</a>
              <a href="/our-approach/">Our approach</a>
              <a href="/our-impact/">Our impact</a>
            </nav>
          </div>
          <div id="mission-vision" className="about-overview-purpose" role="group" aria-label="Mission and vision">
            <article className="about-overview-vision">
              <h3>Vision</h3>
              <p>{foundationVision}</p>
            </article>
            <article className="about-overview-mission">
              <h3>Mission</h3>
              <p>{foundationMission}</p>
            </article>
          </div>
        </div>
      </section>
      <section className="container about-overview-commitment" aria-labelledby="about-commitment-title">
        <h3 id="about-commitment-title">Our commitment</h3>
        <p>Practical support today. Greater opportunity tomorrow. We aim to build trust through community participation, responsible use of resources and a clearer journey from support to outcome.</p>
      </section>
      <ProfileContent page="about" />
      <AboutValues />
      <AboutWork />
      <AboutPeople />
      <AboutCredentials />
      <CTABand />
    </>
  );
}
export function Work({ showThematicNavigation = true }: { showThematicNavigation?: boolean }) {
  const { content } = useSite();
  return (
    <>
      <PageHero
        eyebrow="THEMATIC AREAS"
        title="Many ways to make a difference."
        description="Connected thematic areas. Practical action. People at the centre."
        image="/images/education.jpg"
        imageAlt="Students learning in a classroom — illustrative photograph"
      >
        <div className="page-hero-topics">
          <span>Education</span>
          <span>Health</span>
          <span>Livelihood</span>
        </div>
        <a className="button light" href="#work-focus-areas">
          Explore Our Work <ArrowRight size={18} aria-hidden="true" />
        </a>
      </PageHero>
      {showThematicNavigation && <ThematicNavigation />}
      <section
        className="section work-focus-areas"
        id="work-focus-areas"
        aria-labelledby="work-focus-title"
      >
        <div className="work-focus-heading">
          <div className="work-focus-intro">
            <p className="eyebrow">OUR FOCUS AREAS</p>
            <h2 id="work-focus-title">
              A more complete picture
              <br />
              of <em>well-being.</em>
            </h2>
            <p className="work-focus-description">
              Learning, health, rights, culture and the environment all shape a
              community’s future.
            </p>
          </div>
        </div>
        <ProgramGrid
          items={content.filter((x) => x.kind === "program")}
          split
        />
      </section>
      <CTABand />
    </>
  );
}
export function Approach() {
  return (
    <>
      <section className="approach-banner" aria-labelledby="approach-title">
        <h1 id="approach-title" className="approach-banner-title">
          Our Approach
        </h1>
        <img
          src="/images/our-approach-banner.png"
          alt="A woman and children sharing a conversation"
          width={2048}
          height={768}
          fetchPriority="high"
        />
      </section>
      <div className="approach-intro container">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <a href="/">Home</a>
          <span aria-hidden="true">/</span>
          <span aria-current="page">Our Approach</span>
        </nav>
        <div className="approach-intro-copy">
          <h2>With people. For lasting change.</h2>
          <p>Listen first. Build together. Learn as we go.</p>
        </div>
      </div>
      <section className="section container approach-layout">
        <div>
          <p className="eyebrow">COMMUNITY COMES FIRST</p>
          <h2>
            Good work begins
            <br />
            with a good
            <br />
            <em>conversation.</em>
          </h2>
          <p>
            Local priorities shape meaningful action. WBF’s published approach
            connects participation, collaboration and sustainable development.
          </p>
          <img
            src="/images/volunteering.jpg"
            alt="Hands joined in collaboration — illustrative photograph"
          />
        </div>
        <div className="approach-steps">
          {[
            [
              "Listen",
              "Understand people’s priorities through conversation and local knowledge.",
            ],
            [
              "Co-create",
              "Bring communities, volunteers and partners into planning practical responses.",
            ],
            [
              "Act",
              "Connect skills and resources to community activities with care and dignity.",
            ],
            [
              "Learn & strengthen",
              "Review progress, listen to feedback and use what we learn to improve the work.",
            ],
          ].map(([title, text], i) => (
            <div key={title}>
              <span>0{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <ProfileContent page="our-approach" />
      <CTABand />
    </>
  );
}
export function Impact() {
  const { content } = useSite();
  const metrics = content.filter((x) => x.kind === "metric"),
    reports = content.filter((x) => x.kind === "report");
  return (
    <>
      <ImpactPoster topic="our-impact" />
      <ImpactContext />
      <ProfileContent page="our-impact" />
      <section className="section container">
        <SectionTitle
          label="ACCOUNTABILITY MATTERS"
          title="Meaningful change deserves a clear picture."
          description="We share published updates and make space for transparent reporting."
        />
        {metrics.length ? (
          <div className="metric-grid">
            {metrics.map((m) => (
              <div key={m.id}>
                <strong>{m.data.value}</strong>
                <h3>{m.title}</h3>
                <p>{m.data.period}</p>
                <a href={m.source} target="_blank" rel="noreferrer">
                  View data source ↗
                </a>
              </div>
            ))}
          </div>
        ) : (
          <div className="impact-note">
            <ShieldCheck size={38} strokeWidth={1.2} />
            <div>
              <h3>Evidence before numbers.</h3>
              <p>
                Impact measures will appear here once they are published by the
                foundation. Contact the team for information about a particular
                programme, location or reporting period.
              </p>
            </div>
            <a className="text-link" href="/contact/">
              Request information <ArrowUpRight size={16} />
            </a>
          </div>
        )}
      </section>
      <section className="section container tight-top">
        <SectionTitle
          label="FROM THE FOUNDATION"
          title="Updates from the work."
        />
        <StoryCards
          items={content.filter((x) => x.kind === "post").slice(0, 3)}
        />
      </section>
      <section className="section resources-background">
        <div className="container">
          <SectionTitle
            label="OPEN & ACCOUNTABLE"
            title="Reports & publications."
            link="Explore impact reports"
            href="/impact-reports/"
          />
          {reports.length ? (
            <DocumentList items={reports} />
          ) : (
            <Empty
              title="Reports will be published here"
              text="Published reports will appear here when available. Contact the foundation to request information about its work."
              href="/contact/"
              label="Request a report"
            />
          )}
        </div>
      </section>
    </>
  );
}
export function ImpactReports() {
  const { content } = useSite();
  const reports = content.filter((item) => item.kind === "report");
  return <>
    <ImpactPoster topic="impact-reports" />
    <section className="section container impact-publications" aria-labelledby="impact-publications-title">
      <p className="eyebrow">FROM THE FOUNDATION</p>
      <h2 id="impact-publications-title">Published reports.</h2>
      <p className="muted">Browse available reports for programme information, annual updates and supporting evidence. Each document opens in a new tab.</p>
      {reports.length ? <DocumentList items={reports} /> : <Empty title="No reports published yet" text="Reports will appear here once the foundation publishes them. For a specific programme or reporting period, contact the team." href="/contact/" label="Request a report" />}
    </section>
    <div className="container"><ProfilePublicationLink /></div>
    <div className="foundation-band impact-reading-band"><ImpactContext reports /></div>
    <ImpactResources />
    <section className="section container foundation-contact-strip">
      <div><h2>Looking for a particular report?</h2><p>Share the programme, year or information you need with the foundation.</p></div>
      <ButtonLink href="/contact/">Request information</ButtonLink>
    </section>
  </>;
}
export function Team() {
  return <CoreTeam />;
}

export function Involved({ internships = false }: { internships?: boolean }) {
  if (internships) {
    const topic = involvementPages.find((item) => item.id === "internships")!;
    return <>
      <InvolvementPoster topic="internships" />
      <section className="section container involvement-application-intro">
        <SectionTitle label="YOUR LEARNING JOURNEY" title="Tell us what you would like to learn." description={topic.introduction} />
        <div className="foundation-contact-strip">
          <div><h2>Ready to express your interest?</h2><p>The application covers your details, interests, skills, availability and motivation. You can review your answers before submitting.</p></div>
          <ButtonLink href="/internships/apply/">Apply for an internship</ButtonLink>
        </div>
      </section>
      <InvolvementGuide topic="internships" />
    </>;
  }
  return (
    <>
      <PageHero
        eyebrow={internships ? "INTERNSHIPS" : "GET INVOLVED"}
        title={
          internships
            ? "Learn with purpose. Grow through action."
            : "There’s a place for you here."
        }
        description="Bring your time, your skills, and your belief in a better tomorrow."
        image="/images/volunteering.jpg"
      />
      <section className="section container">
        <div className="opportunity-grid">
          {(
            [
              [
                "handshake",
                "Volunteer",
                "Offer your time and skills to community-focused work.",
                "/become-a-volunteer/",
              ],
              [
                "book-open",
                "Internships",
                "Learn through practical experience and shared purpose.",
                "/internships/apply/",
              ],
              [
                "users",
                "Careers",
                "Build a career connected to people and possibility.",
                "/careers/",
              ],
              [
                "leaf",
                "Partner with us",
                "Explore a thoughtful collaboration with your organization.",
                "/csr-partnerships/",
              ],
            ] as [RealisticIconName, string, string, string][]
          ).map(([icon, title, text, href]) => (
            <a className="opportunity-card" href={href} key={title}>
              <RealisticIcon name={icon} size={34} />
              <h2>{title}</h2>
              <p>{text}</p>
              <span className="text-link">
                Explore opportunities <ArrowUpRight size={18} />
              </span>
            </a>
          ))}
        </div>
      </section>
      <CTABand />
    </>
  );
}
export function Apprenticeship() {
  const { user } = useSite();
  return (
    <>
      <InvolvementPoster topic="apprenticeship" />
      <section className="section container narrow">
        <h2>
          {user
            ? "Continue with your existing account."
            : "Register your interest."}
        </h2>
        <p className="lead">
          {user
            ? "Contact the foundation to discuss apprenticeship opportunities and access on your existing account."
            : "Select Apprenticeship when registering. The admin team reviews your request and provides login credentials after approval."}
        </p>
        <ButtonLink href={user ? "/contact/" : "/register/?as=apprenticeship"}>
          {user ? "Contact the team" : "Register for Apprenticeship"}
        </ButtonLink>
      </section>
      <InvolvementGuide topic="apprenticeship" />
    </>
  );
}
export function Membership() {
  const { user } = useSite();
  const isMember =
    user?.account_type === "student" && user.roles.includes("member");
  return (
    <>
      <PageHero
        eyebrow="GROW WITH OUR COMMUNITY"
        title="Membership"
        description="Connect with the foundation and express your interest in becoming a member."
        compact
      />
      <section className="section container contact-layout">
        <div>
          <p className="eyebrow">YOUR NEXT STEP</p>
          <h2>
            {isMember
              ? "Your Member access is active."
              : "Become part of the community."}
          </h2>
          <p>
            {isMember
              ? "You can view your access in My Account. For membership questions or updates, contact our team using this form."
              : "Send a membership request to our team. Admin reviews your request and can enable Member access on your existing Student account."}
          </p>
          <p>
            Your base role stays Student. If you already have an account, use
            the same login—there’s no need to sign up again.
          </p>
          <ButtonLink href={user ? "/user/" : "/login/"}>
            {user ? "My account" : "Log in to your account"}
          </ButtonLink>
          {!user && (
            <p style={{ marginTop: 18 }}>
              New here?{" "}
              <a href="/register/" style={{ textDecoration: "underline" }}>
                Create a Student account
              </a>
              .
            </p>
          )}
        </div>
        <ContactForm subject="Membership request" />
      </section>
    </>
  );
}
export function Contact({ partnership = false }: { partnership?: boolean }) {
  if (partnership) return <PartnerApplication />;
  return (
    <>
      <PageHero
        eyebrow={partnership ? "PARTNER WITH US" : "CONTACT US"}
        title={
          partnership
            ? "Shared purpose. Greater possibility."
            : "Good things start with a conversation."
        }
        description={
          partnership
            ? "Let’s explore a collaboration rooted in community priorities."
            : "Questions, ideas, or a willingness to help. We’re here to listen."
        }
        compact
      />
      <section
        id="office-location"
        className="section container contact-layout"
      >
        <div>
          <h2>
            {partnership ? "Build something meaningful." : "Come say hello."}
          </h2>
          {partnership && (
            <p>
              Tell us about your organization, your areas of interest, and how
              you’d like to contribute. The team can discuss a suitable approach
              with you.
            </p>
          )}
          <ContactDetails />
          <a
            href="https://www.google.com/maps/search/?api=1&query=White+House+Business+Tower+Khizrabad+New+Delhi"
            className="map-link"
            target="_blank"
            rel="noreferrer"
          >
            <MapPin size={24} />
            <span>
              Find our New Delhi office<small>Open in Google Maps</small>
            </span>
            <ArrowUpRight size={20} />
          </a>
        </div>
        <ContactForm
          partnership={partnership}
          subject={partnership ? "Partnership inquiry" : ""}
        />
      </section>
      <ProfileContent page="contact" />
    </>
  );
}
export function Listings({
  kind,
  news = false,
  announcements = false,
  eventView,
  eventTopic,
}: {
  kind: string;
  news?: boolean;
  announcements?: boolean;
  eventView?: string;
  eventTopic?: EventTopic;
}) {
  const { content } = useSite();
  const eventPage = eventTopic ? eventPages.find((item) => item.id === eventTopic) : undefined;
  const mediaTopic: MediaTopic | undefined = kind === "post" && !announcements ? (news ? "news" : "blog") : undefined;
  const mediaPage = mediaPages.find((item) => item.id === mediaTopic);
  const involvementPage = involvementPages.find((item) => item.id === (kind === "job" ? "careers" : announcements ? "rfps-and-announcements" : ""));
  const [q, setQ] = useState(""),
    [filter, setFilter] = useState(
      kind === "event"
        ? eventView === "past"
          ? "Past Events"
          : eventView === "workshops"
            ? "Workshops"
            : "Upcoming Events"
        : "All",
    ),
    [page, setPage] = useState(1);
  const items = content.filter((x) => {
    if (x.kind !== kind) return false;
    if (kind !== "post") return true;
    const isAnnouncement = /\b(rfps?|announcements?)\b/i.test(x.category);
    if (announcements) return isAnnouncement;
    if (isAnnouncement) return false;
    const isNews = /^news$/i.test(x.category.trim());
    return news
      ? isNews
      : !isNews && !/^testimonials?$/i.test(x.category.trim());
  });
  const cats =
    kind === "event"
      ? ["Upcoming Events", "Workshops", "Past Events", "All"]
      : ["All", ...new Set(items.map((x) => x.category).filter(Boolean))];
  const filtered = items
    .filter((x) =>
      (x.title + " " + x.summary).toLowerCase().includes(q.toLowerCase()),
    )
    .filter((x) =>
      kind === "event"
        ? eventMatchesView(x, filter)
        : filter === "All" || x.category === filter,
    )
    .sort((a, b) =>
      kind === "event"
        ? (filter === "Past Events" ? -1 : 1) *
          (new Date(a.data.start).getTime() - new Date(b.data.start).getTime())
        : 0,
    );
  const paged = filtered.slice((page - 1) * 6, page * 6);
  return (
    <>
      {eventTopic ? <EventPoster topic={eventTopic} /> : mediaTopic ? <MediaPoster topic={mediaTopic} /> : involvementPage ? <InvolvementPoster topic={involvementPage.id} /> : <PageHero
        eyebrow={
          kind === "event"
            ? "COME TOGETHER"
            : kind === "job"
              ? "WORK WITH PURPOSE"
              : announcements
                ? "GET INVOLVED"
                : "MEDIA"
        }
        title={
          kind === "event"
            ? filter === "All"
              ? "Events"
              : filter
            : kind === "job"
              ? "Meaningful work starts with you."
              : announcements
                ? "RFPs and Announcements"
                : news
                  ? "News"
                  : "Blogs"
        }
        description={
          kind === "job"
            ? "Explore roles published by WBF. Confirm current availability with the team."
            : announcements
              ? "Published requests for proposals, notices and announcements from the foundation."
              : "Ideas, activities and updates that bring our shared purpose to life."
        }
        image={kind === "event" ? "/images/community.jpg" : undefined}
        compact={kind !== "event"}
      />}
      <section className="section container" aria-label={eventPage ? `${eventPage.title} listings` : mediaPage ? `${mediaPage.title} listings` : involvementPage ? `${involvementPage.title} listings` : undefined}>
        {eventPage && <SectionTitle label="PUBLISHED EVENTS" title={eventPage.title} description={eventPage.introduction} />}
        {mediaPage && <SectionTitle label="FROM THE FOUNDATION" title={mediaPage.title} description={mediaPage.introduction} />}
        {involvementPage && <SectionTitle label="PUBLISHED OPPORTUNITIES & NOTICES" title={involvementPage.title} description={involvementPage.introduction} />}
        <div className="listing-toolbar">
          {!eventTopic && <div className="filter-tabs">
            {cats.map((c) => (
              <button
                key={c}
                className={filter === c ? "active" : ""}
                aria-pressed={filter === c}
                onClick={() => {
                  setFilter(c);
                  setPage(1);
                }}
              >
                {c}
              </button>
            ))}
          </div>}
          <label className="search-field">
            <Search size={18} />
            <input
              aria-label="Search listings"
              placeholder="Search…"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
            />
          </label>
        </div>
        {paged.length ? (
          kind === "post" ? (
            <StoryCards items={paged} />
          ) : (
            <div className="event-list">
              {paged.map((p) => (
                <article className="event-card" key={p.id}>
                  {kind === "event" ? (
                    <div className="date-tile">
                      <strong>{new Date(p.data.start).getDate()}</strong>
                      <span>
                        {new Date(p.data.start).toLocaleDateString("en-IN", {
                          month: "short",
                        })}
                      </span>
                    </div>
                  ) : (
                    <div className="job-icon">
                      <BookOpen size={25} />
                    </div>
                  )}
                  <div className="event-info">
                    <p className="eyebrow">{p.category}</p>
                    <h3>
                      <a href={contentPath(p)}>{p.title}</a>
                    </h3>
                    <p>{p.summary}</p>
                    <div className="event-meta">
                      <span>
                        <MapPin size={14} />
                        {p.data.location || "Contact for details"}
                      </span>
                      {kind === "event" ? (
                        <span>
                          <Clock size={14} />
                          {niceDate(p.data.start)} – {niceDate(p.data.end)}
                        </span>
                      ) : (
                        <span>{p.data.employmentType}</span>
                      )}
                    </div>
                  </div>
                  <ButtonLink href={contentPath(p)} secondary>
                    {kind === "job" ? "View role" : "View event"}
                  </ButtonLink>
                </article>
              ))}
            </div>
          )
        ) : (
          <Empty
            title={eventPage && !q.trim() ? eventPage.emptyTitle : (mediaPage || involvementPage) && !items.length && !q.trim() ? (mediaPage || involvementPage)!.emptyTitle : "No matches yet"}
            text={eventPage && !q.trim() ? eventPage.emptyText : (mediaPage || involvementPage) && !items.length && !q.trim() ? (mediaPage || involvementPage)!.emptyText : "Try a different search or check back for new updates."}
          />
        )}
        {filtered.length > 6 && (
          <div className="pagination">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span>
              Page {page} of {Math.ceil(filtered.length / 6)}
            </span>
            <button
              disabled={page * 6 >= filtered.length}
              onClick={() => setPage(page + 1)}
            >
              Next
            </button>
          </div>
        )}
      </section>
      {eventTopic === "past-events" && <ProfileContent page="past-events" />}
      {eventTopic && <EventGuide topic={eventTopic} />}
      {mediaTopic && <MediaGuide topic={mediaTopic} />}
      {involvementPage && <InvolvementGuide topic={involvementPage.id} />}
    </>
  );
}
export function Detail({ item }: { item: Entry }) {
  const { content } = useSite();
  const [apply, setApply] = useState(false),
    [share, setShare] = useState("");
  const event = item.kind === "event",
    job = item.kind === "job",
    program = item.kind === "program";
  return (
    <>
      <PageHero
        eyebrow={item.category || item.kind}
        title={item.title}
        description={item.summary}
        image={item.image || undefined}
      />
      <section className="section container detail-layout">
        <article className="prose">
          <p className="eyebrow">
            {program
              ? "OUR FOCUS"
              : event
                ? "EVENT DETAILS"
                : job
                  ? "OPPORTUNITY"
                  : niceDate(item.published_at)}
          </p>
          {item.body.split("\n\n").map((paragraph, i) => {
            if (program && paragraph.startsWith("### "))
              return <h3 key={i}>{paragraph.slice(4)}</h3>;
            if (program && paragraph.startsWith("## "))
              return (
                <h2
                  key={i}
                  id={
                    paragraph.includes("Recognition of Prior Learning")
                      ? "recognition-of-prior-learning"
                      : undefined
                  }
                >
                  {paragraph.slice(3)}
                </h2>
              );
            if (
              program &&
              paragraph.split("\n").every((line) => line.startsWith("- "))
            )
              return (
                <ul key={i} className="program-outcomes">
                  {paragraph.split("\n").map((line) => (
                    <li key={line}>{line.slice(2)}</li>
                  ))}
                </ul>
              );
            return <p key={i}>{paragraph}</p>;
          })}
          {event && (
            <div className="event-facts">
              <p>
                <CalendarDays size={19} />
                <span>
                  {niceDate(item.data.start)} – {niceDate(item.data.end)}
                </span>
              </p>
              <p>
                <Clock size={19} />
                <span>
                  {new Date(item.data.start).toLocaleTimeString("en-IN", {
                    hour: "numeric",
                    minute: "2-digit",
                    timeZone: "Asia/Kolkata",
                  })}{" "}
                  IST
                </span>
              </p>
              <p>
                <MapPin size={19} />
                {item.data.location}
              </p>
            </div>
          )}
          {item.source && (
            <a
              className="text-link"
              href={item.source}
              target="_blank"
              rel="noreferrer"
            >
              View the foundation’s source <ArrowUpRight size={16} />
            </a>
          )}
          {!program && (
            <button
              className="button secondary share-button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(location.href);
                  setShare("Link copied");
                } catch {
                  setShare("Copy this page’s address from your browser.");
                }
              }}
            >
              {share || "Copy page link"}
            </button>
          )}
        </article>
        <aside className="detail-aside">
          <HeartHandshake size={32} strokeWidth={1.2} />
          <h3>
            {event
              ? "Be part of the day."
              : job
                ? "Bring your experience."
                : "Be part of the change."}
          </h3>
          <p>
            {event
              ? "Register your interest. The team will confirm attendance details."
              : job
                ? "Share your interests and availability with the team."
                : "Your time and care can help turn possibility into progress."}
          </p>
          {event || job ? (
            <button
              className="button"
              onClick={() => setApply(!apply)}
              disabled={event && new Date(item.data.end).getTime() < Date.now()}
            >
              {event && new Date(item.data.end).getTime() < Date.now()
                ? "Registration closed"
                : apply
                  ? "Close application"
                  : "Apply / register interest"}
              <ArrowUpRight size={16} />
            </button>
          ) : (
            <ButtonLink href="/become-a-volunteer/">Get involved</ButtonLink>
          )}
        </aside>
      </section>
      {program && <ProfileContent page={`focus-areas/${item.slug}`} />}
      {apply && (
        <section className="section container tight-top">
          <ApplicationForm kind={event ? "event" : "job"} opportunity={item} />
        </section>
      )}
      {program && (
        <section className="section container tight-top">
          <SectionTitle
            label="CONNECTED WORK"
            title="Explore another focus area."
          />
          <ProgramGrid
            items={content
              .filter((x) => x.kind === "program" && x.id !== item.id)
              .slice(0, 4)}
          />
        </section>
      )}
      <CTABand />
    </>
  );
}
function documentTitle(document: Entry) {
  return document.category === "Profile"
    ? document.title.replace(/\s+2025\b/g, "")
    : document.title;
}
export function DocumentList({ items }: { items: Entry[] }) {
  return (
    <div className="document-grid">
      {items.map((d) => (
        <a
          href={d.data.url || d.source}
          target="_blank"
          rel="noreferrer"
          key={d.id}
          className="document-card"
        >
          <FileText size={30} strokeWidth={1.1} />
          <div>
            <h3>{documentTitle(d)}</h3>
            <p>{d.summary}</p>
            <small>
              {d.data.fileType || "Document"} · Opens source document
            </small>
          </div>
          <Download size={19} />
        </a>
      ))}
    </div>
  );
}
const resourceLinks = [
  ["Annual Report", "Annual updates from the foundation.", "/annual-report/"],
  [
    "Certificate",
    "Certificates published by the foundation.",
    "/certificates/",
  ],
  ["License", "Registrations and licensing documents.", "/license/"],
  ["Policies", "Governance and website policies.", "/policies/"],
  ["Testimonials", "Experiences shared by our community.", "/testimonials/"],
  ["Organization profile", "The foundation in one place.", "/profile/"],
  ["Reports", "Program and annual reporting.", "/reports/"],
  ["Financials", "Financial publications.", "/financials/"],
  [
    "Tax information",
    "Source certificates and donor information.",
    "/tax-exemptions/",
  ],
  ["Photos", "A visual introduction to our purpose.", "/photos/"],
  ["Videos", "Stories in motion.", "/videos/"],
];
export function Resources({ page, sourcePage }: { page: string; sourcePage?: string }) {
  const { content, organization: o } = useSite();
  const resourcePage = resourcePages.find((item) => item.id === page);
  let docs = content.filter(
    (x) => x.kind === "document" || x.kind === "report",
  );
  if (page === "profile") docs = docs.filter((x) => x.category === "Profile");
  if (page === "license")
    docs = docs.filter((x) => x.category === "Registration");
  if (page === "certificates")
    docs = docs.filter((x) =>
      /\bcertificates?\b/i.test(`${x.title} ${x.category}`),
    );
  if (page === "annual-report")
    docs = docs.filter((x) => /\bannual\b/i.test(`${x.title} ${x.category}`));
  if (page === "reports" || page === "financials")
    docs = docs.filter(
      (x) =>
        x.kind === "report" &&
        (page !== "financials" || x.category === "Financial"),
    );
  if (page === "tax-exemptions")
    docs = docs.filter((x) => /12A|80G/.test(x.title));
  if (page === "profile")
    return (
      <div className="organization-profile-page">
        <PageHero
          eyebrow="RESOURCES & TRANSPARENCY"
          title="Organization Profile"
          description="A clearer view of the foundation, its work, and its publicly available information."
          image="/images/volunteering.jpg"
          compact
        />
        <section
          className="profile-overview container"
          aria-labelledby="profile-overview-title"
        >
          <div className="profile-overview-grid">
            <div className="profile-overview-copy">
              <p className="eyebrow">ABOUT US</p>
              <h2 id="profile-overview-title">Well Being Foundation</h2>
              <p className="profile-about">{o.about}</p>
              <p className="profile-registration">{o.registration}</p>
              <ContactDetails />
            </div>
            <img
              className="profile-community-portrait"
              src="/images/women-skill-training.jpeg"
              alt="Women working at sewing machines in a WBF training session"
              loading="lazy"
            />
          </div>
          <div className="profile-publications">
            <ProfilePublicationLink />
            {docs.length ? (
              docs.map((d) => (
                <article className="profile-publication" key={d.id}>
                  <FileText size={40} strokeWidth={1.3} aria-hidden="true" />
                  <div>
                    <h3>{documentTitle(d)}</h3>
                    <p>{d.summary}</p>
                    <small>
                      {d.data.fileType || "PDF"} · Opens source document
                    </small>
                  </div>
                  <a
                    className="button"
                    href={d.data.url || d.source}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Download size={19} /> Download PDF
                  </a>
                </article>
              ))
            ) : null}
          </div>
        </section>
        <ProfileArchive initialPage={sourcePage} />
        <section
          className="profile-purpose"
          aria-labelledby="profile-purpose-title"
        >
          <div className="container">
            <p className="eyebrow">OUR PURPOSE</p>
            <h2 id="profile-purpose-title">
              People, communities
              <br />
              and <em>a better tomorrow.</em>
            </h2>
            <p>
              We continue to work towards a more inclusive, equitable and
              sustainable future for all.
            </p>
            <ButtonLink href="/our-work/">Learn more about our work</ButtonLink>
          </div>
        </section>
      </div>
    );
  return (
    <>
      {resourcePage ? <ResourcePoster topic={resourcePage.id} /> : <PageHero
        eyebrow="RESOURCES & TRANSPARENCY"
        title={routeTitles[page] || "Resources"}
        description="A clearer view of the foundation, its work, and its publicly available information."
        compact
      />}
      <section className="section container" aria-label={resourcePage ? `${resourcePage.title} collection` : undefined}>
        {resourcePage && <SectionTitle label={page === "testimonials" ? "PUBLISHED EXPERIENCES" : "PUBLISHED RECORDS"} title={resourcePage.title} description={resourcePage.introduction} />}
        {page === "resources" || page === "content" ? (
          <div className="resource-links">
            {resourceLinks.map(([title, text, href]) => (
              <a href={href} key={href}>
                <FileText size={26} strokeWidth={1.3} />
                <h3>{title}</h3>
                <p>{text}</p>
                <ArrowUpRight size={18} />
              </a>
            ))}
          </div>
        ) : (
          <>
            {page === "profile" && (
              <div className="profile-intro">
                <h2>Well Being Foundation</h2>
                <p className="lead">{o.about}</p>
                <p>{o.registration}</p>
                <ContactDetails />
              </div>
            )}
            {page === "tax-exemptions" && (
              <Notice>
                The foundation publishes the certificates linked below. Current
                eligibility and any benefit for a specific contribution must be
                confirmed with the organization. This preview makes no tax
                benefit claims.
              </Notice>
            )}
            {page === "testimonials" ? (
              content.some(
                (x) => x.kind === "post" && /^testimonials?$/i.test(x.category),
              ) ? (
                <StoryCards
                  items={content.filter(
                    (x) =>
                      x.kind === "post" && /^testimonials?$/i.test(x.category),
                  )}
                />
              ) : (
                <Empty
                  title={resourcePage?.emptyTitle || "Community experiences, coming soon"}
                  text={resourcePage?.emptyText || "Testimonials will appear here once they are published by the foundation."}
                  href="/contact/"
                  label="Share your experience"
                />
              )
            ) : page === "policies" ? (
              <>
                <Notice>
                  The source governance document links were unavailable during
                  review. Website notices and source policy links are available
                  below.
                </Notice>
                <div className="resource-links">
                  {[
                    ["Privacy", "/privacy/"],
                    ["Terms", "/terms/"],
                    ["Refunds", "/refund/"],
                    ["Cookies", "/cookies/"],
                  ].map(([title, href]) => (
                    <a href={href} key={href}>
                      <h3>{title}</h3>
                      <ArrowUpRight size={20} />
                    </a>
                  ))}
                </div>
              </>
            ) : docs.length ? (
              <DocumentList items={docs} />
            ) : (
              <Empty
                title={resourcePage?.emptyTitle || "No publications available yet"}
                text={resourcePage?.emptyText || "Documents will appear here once the foundation has published them."}
                href="/contact/"
                label="Request information"
              />
            )}
          </>
        )}
      </section>
      {["resources", "reports", "content"].includes(page) && <div className="container"><ProfilePublicationLink /></div>}
      {resourcePage && <ResourceGuide topic={resourcePage.id} />}
    </>
  );
}
export function Gallery({
  video = false,
  films = false,
}: {
  video?: boolean;
  films?: boolean;
}) {
  const { content } = useSite();
  const [active, setActive] = useState<Entry | null>(null);
  const mediaTopic = films ? "films" : video ? "videos" : "photos";
  const mediaPage = mediaPages.find((item) => item.id === mediaTopic)!;
  const published = content.filter(
    (x) =>
      x.kind === (video ? "video" : "gallery") &&
      (!video || /^films?$/i.test(x.category.trim()) === films),
  );
  const items = published.length
    ? published
    : video
      ? []
      : [
          ["education", "Learning together"],
          ["women", "Possibility and dignity"],
          ["community", "Community connection"],
          ["environment", "Our shared environment"],
          ["hero", "A brighter tomorrow"],
          ["volunteering", "Stronger together"],
        ].map(
          ([slug, title]) =>
            ({
              id: slug,
              title,
              image: "/images/" + slug + ".jpg",
              summary:
                "Illustrative stock photography. Not a documented WBF activity.",
              data: {},
            }) as Entry,
        );
  return (
    <>
      <MediaPoster topic={mediaTopic} />
      <section className="section container" aria-label={`${mediaPage.title} collection`}>
        <SectionTitle label="EXPLORE THE COLLECTION" title={mediaPage.title} description={mediaPage.introduction} />
        {!video && !published.length && <p className="media-illustration-note">These introductory photographs are illustrative stock images, not documented WBF activities. Published gallery photographs will appear here when available.</p>}
        {items.length ? (
          <div className="gallery-grid">
            {items.map((p) => (
              <button onClick={() => setActive(p)} key={p.id}>
                <img
                  src={p.image || "/images/community.jpg"}
                  alt={String(p.data.alt || p.title)}
                  loading="lazy"
                />
                <span>
                  {video && <Play size={18} />} {p.title}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <Empty
            title={mediaPage.emptyTitle}
            text={mediaPage.emptyText}
          />
        )}
      </section>
      {!video && <ProfilePhotoCollection />}
      <MediaGuide topic={mediaTopic} />
      {active && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setActive(null)}
        >
          <div className="gallery-modal" onClick={(e) => e.stopPropagation()}>
            <button
              className="modal-close"
              autoFocus
              onClick={() => setActive(null)}
              aria-label="Close image"
            >
              <X />
            </button>
            <img
              src={active.image || "/images/community.jpg"}
              alt={String(active.data.alt || active.title)}
            />
            <h3>{active.title}</h3>
            <p>{active.summary}</p>
            {video && active.data.url && (
              <a
                className="button"
                href={active.data.url}
                target="_blank"
                rel="noreferrer"
              >
                Watch at source <ArrowUpRight size={17} />
              </a>
            )}
          </div>
        </div>
      )}
    </>
  );
}
export function Utility({ page }: { page: string }) {
  const isPrivacy = page === "privacy" || page === "privacy-policy";
  const { content } = useSite();
  const cms = content.find((x) => x.kind === "page" && x.slug === page);
  if (isPrivacy || page === "terms" || page === "terms-and-conditions") {
    return <LegalPage kind={isPrivacy ? "privacy" : "terms"} cmsBody={cms?.body} />;
  }
  if (page === "refund" || page === "refund-policy" || page === "cookies") {
    return <LegalPage kind={page === "cookies" ? "cookies" : "refund"} cmsBody={cms?.body} />;
  }
  const faqs = [
    [
      "How can I volunteer?",
      "Create an account, verify your email, and complete the four-step volunteer application. You can track its progress in your account.",
    ],
    [
      "Can I make a donation here?",
      "This preview supports Razorpay test checkout only when merchant test credentials are configured. Live payments are disabled.",
    ],
    [
      "Where can I find my application?",
      "Sign in and open My Account. Your application reference, current status and updates are listed there.",
    ],
    [
      "How do I access reports?",
      "Visit Resources and Reports. Publications appear only when they are available. You can contact the foundation to request further information.",
    ],
    [
      "Are these photographs WBF beneficiaries?",
      "The initial photographs are licensed stock images used to illustrate the site’s themes. They are not presented as documented WBF activities.",
    ],
  ];
  return (
    <>
      <PageHero
        eyebrow={isPrivacy ? "Policy" : "HELP & INFORMATION"}
        title={routeTitles[page] || "Information"}
        compact
      />
      <section className="section container narrow">
        {cms ? (
          <article className="prose">
            {cms.body.split("\n\n").map((x, i) => (
              <p key={i}>{x}</p>
            ))}
          </article>
        ) : page === "faq" || page === "faq-2" ? (
          <div className="faq-list">
            {faqs.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        ) : page === "accessibility" ? (
          <article className="prose">
            <h2>Designed for participation.</h2>
            <p>
              The site includes keyboard navigation, labelled form controls,
              visible focus states, responsive layouts and reduced-motion
              support. We welcome feedback on barriers you encounter.
            </p>
            <ButtonLink href="/contact/">
              Report an accessibility issue
            </ButtonLink>
          </article>
        ) : (
          <article className="prose">
            <Notice>
              This preview notice describes the implemented website. Formal
              organization policies require review and publication by the
              foundation.
            </Notice>
            {page.includes("refund") || page === "donation-policy" ? (
              <>
                <h2>Donation information</h2>
                <p>
                  Live payments are disabled. When configured, checkout uses
                  Razorpay test mode. No paid receipt is issued until a captured
                  payment is verified on the server.
                </p>
                <h2>Refund requests</h2>
                <p>
                  Contact the organization with the transaction reference to
                  discuss an actual refund. This preview does not promise refund
                  eligibility, timelines or tax treatment.
                </p>
              </>
            ) : (
              <>
                <h2>Using this website</h2>
                <p>
                  Provide accurate account and application information. Keep
                  your sign-in details private and use the site respectfully.
                  Submitted applications and inquiries require review and do not
                  guarantee participation or fulfillment.
                </p>
                <h2>Content and transactions</h2>
                <p>
                  Reference information reflects the publicly available WBF site
                  at the time of the audit. Confirm event dates, vacancies and
                  product availability with the team. This preview does not
                  accept live payments.
                </p>
              </>
            )}
            <a
              className="text-link"
              href={
                "https://wbfngo.org/" +
                (page.includes("privacy")
                  ? "privacy"
                  : page.includes("refund")
                    ? "refund"
                    : "terms") +
                "/"
              }
              target="_blank"
              rel="noreferrer"
            >
              Read the foundation’s published policy <ArrowUpRight size={16} />
            </a>
          </article>
        )}
      </section>
    </>
  );
}
export function SearchPage({ initialQuery = "" }: { initialQuery?: string }) {
  const { content } = useSite();
  const [q, setQ] = useState(initialQuery);
  const matches = q.trim()
    ? content
        .filter((x) =>
          (x.title + " " + x.summary + " " + x.category)
            .toLowerCase()
            .includes(q.toLowerCase()),
        )
        .slice(0, 30)
    : [];
  return (
    <>
      <PageHero
        title="What would you like to discover?"
        eyebrow="SEARCH WBF"
        compact
      />
      <section className="section container narrow">
        <label className="search-field large">
          <Search size={22} />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search programs, stories, events…"
            aria-label="Search all website content"
          />
        </label>
        {q && (
          <p className="muted">
            {matches.length} result{matches.length !== 1 ? "s" : ""}
          </p>
        )}
        <div className="search-results">
          {matches.map((p) => (
            <a
              href={
                p.kind === "product"
                  ? "/product/?slug=" + p.slug
                  : p.kind === "document"
                    ? p.data.url
                    : p.kind === "team"
                      ? "/our-team/"
                      : contentPath(p)
              }
              key={p.id}
            >
              <span className="eyebrow">{p.kind}</span>
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <ArrowUpRight size={18} />
            </a>
          ))}
        </div>
        {q && !matches.length && (
          <Empty
            title="No matches found"
            text="Try a broader search, such as education or community."
          />
        )}
      </section>
    </>
  );
}
