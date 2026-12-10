"use client";
import { ArrowUpRight, BookOpen } from "@/components/icons";
import { impactPages, type ImpactTopic } from "@/lib/impact-pages";
import { SectionTitle } from "./shared";

export function ImpactPoster({ topic }: { topic: ImpactTopic }) {
  const page = impactPages.find((item) => item.id === topic)!;
  return (
    <>
      <section
        className="foundation-poster impact-poster"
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
              {topic !== "our-impact" && (
                <>
                  <a href="/our-impact/">Impact</a>
                  <span aria-hidden="true">/</span>
                </>
              )}
              <span aria-current="page">{page.title}</span>
            </nav>
            <p className="eyebrow">WELL BEING FOUNDATION · {page.title}</p>
            <h1 id={`${topic}-title`}>{page.headline}</h1>
            <p>{page.summary}</p>
          </div>
        </div>
      </section>
      <nav className="foundation-topic-nav" aria-label="Explore impact">
        <div className="container">
          {impactPages.map((item) => (
            <a
              key={item.id}
              href={item.href}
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

export function ImpactContext({ reports = false }: { reports?: boolean }) {
  const cards = reports
    ? [
        {
          title: "Scope & reporting period",
          text: "Look for the programme, location and period covered. A report describes a particular context and may not represent every area of the foundation’s work.",
        },
        {
          title: "Activities & outcomes",
          text: "Participation and completed activities describe what took place. Evidence of changes in learning, livelihoods or well-being answers a different question.",
        },
        {
          title: "Sources & learning",
          text: "Consider how information was collected, whose perspectives are included and what limitations remain. Learning can inform the next stage of work.",
        },
      ]
    : [
        {
          title: "Opportunity & participation",
          text: "Education, practical skills and enterprise support aim to help people build confidence and participate more fully in economic and community life.",
        },
        {
          title: "Dignity & well-being",
          text: "Health awareness, women’s empowerment and inclusive community engagement focus on informed choices, access and respect for people’s experiences.",
        },
        {
          title: "Learning & responsibility",
          text: "Feedback, programme review and published information help explain what the work involves, what is being learned and where further attention is needed.",
        },
      ];
  return (
    <section className="section container impact-topic-context">
      <SectionTitle
        label={reports ? "READING THE EVIDENCE" : "WHAT PROGRESS MEANS"}
        title={
          reports
            ? "Read the findings in context."
            : "Look beyond a single number."
        }
        description={
          reports
            ? "Use the information in each publication to understand its findings, scope and limitations."
            : "These are the areas of change the foundation works towards. Published measures and updates below provide the available evidence."
        }
      />
      <div className="foundation-content-grid">
        {cards.map((item, index) => (
          <article key={item.title}>
            <span className="foundation-card-number">0{index + 1}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ImpactResources() {
  const resources = [
    {
      title: "Annual reports",
      text: "Explore annual publications made available by the foundation.",
      href: "/annual-report/",
    },
    {
      title: "Financial information",
      text: "Find published financial reports and supporting information.",
      href: "/financials/",
    },
    {
      title: "Monitoring & learning",
      text: "Understand the role of planning, feedback and programme review.",
      href: "/programme-monitoring-impact/",
    },
  ];
  return (
    <section className="section container impact-topic-resources">
      <SectionTitle
        label="RELATED INFORMATION"
        title="A fuller picture of the work."
      />
      <div className="foundation-content-grid">
        {resources.map((item) => (
          <a className="foundation-link-card" key={item.href} href={item.href}>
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
  );
}
