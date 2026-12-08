type TopicSection = { title: string; text: string };
type ThematicPage = {
  id: string;
  title: string;
  shortLabel: string;
  headline: string;
  summary: string;
  alt: string;
  introduction: TopicSection;
  priorities: TopicSection[];
  practice: TopicSection & { points: string[] };
  resources: (TopicSection & { href: string })[];
};

const topics: ThematicPage[] = [
  {
    id: "thematic-focus",
    title: "Thematic Focus",
    shortLabel: "Thematic Focus",
    headline: "Connected needs. Shared possibilities.",
    summary:
      "Education, health, livelihoods, rights and the environment together shape a community’s well-being.",
    alt: "Illustration of learning, community care, artisan livelihoods and environmental action in an Indian community",
    introduction: {
      title: "A wider view of well-being.",
      text: "Well Being Foundation’s thematic focus brings together the conditions that help people learn, earn, participate and live with dignity. Each area responds to a different need, while recognising how those needs connect in everyday life.",
    },
    priorities: [
      {
        title: "Learning & opportunity",
        text: "Educational access, practical skills and entrepreneurship support help children, young people and adults build pathways towards greater independence.",
      },
      {
        title: "Dignity & participation",
        text: "Women’s empowerment, healthcare awareness, legal awareness, culture and sport create space for people to participate and make informed choices.",
      },
      {
        title: "Resilient communities",
        text: "Environmental responsibility, disaster preparedness and livelihood development connect immediate needs with the longer-term well-being of communities.",
      },
    ],
    practice: {
      title: "Start with people. Connect the areas.",
      text: "A learning challenge may also involve access to technology, health or household livelihoods. Looking across themes helps identify where different kinds of support can work together.",
      points: [
        "Listen to local priorities and barriers to participation.",
        "Consider how age, gender, access and opportunity shape each need.",
        "Connect education and skills with livelihoods and enterprise.",
        "Include community knowledge, culture and environmental responsibility.",
        "Use programme learning to revisit priorities over time.",
      ],
    },
    resources: [
      {
        title: "Explore programmes",
        text: "Read the foundation’s programme areas and their individual objectives.",
        href: "/programmes/",
      },
      {
        title: "Our approach",
        text: "Understand how community participation informs the work.",
        href: "/our-approach/",
      },
      {
        title: "Mission & vision",
        text: "See the purpose that connects these thematic priorities.",
        href: "/mission-vision/",
      },
    ],
  },
  {
    id: "programmes",
    title: "Programmes",
    shortLabel: "Programmes",
    headline: "Purpose into practical action.",
    summary:
      "Explore the foundation’s programme areas, from learning and livelihoods to health, inclusion and sustainability.",
    alt: "Illustration of community volunteers and families planning activities around a table beside a learning space and garden",
    introduction: {
      title: "Discover the work behind each theme.",
      text: "Programme pages explain the foundation’s objectives and the activities associated with each area. They provide a starting point for communities, volunteers and partners to understand where their interests and experience may fit.",
    },
    priorities: [
      {
        title: "Understand the purpose",
        text: "Explore each programme’s focus, the needs it addresses and its intended contribution to community well-being.",
      },
      {
        title: "Find a connection",
        text: "Consider how your skills, community priorities or organisation’s experience relate to the activities described.",
      },
      {
        title: "Discuss participation",
        text: "Contact the foundation about current availability, locations and ways to take part. Programme descriptions are not enrolment confirmations.",
      },
    ],
    practice: {
      title: "Make participation meaningful.",
      text: "The right contribution begins with a clear understanding of the programme and the people it is intended to support. Share your interests with the team so that the next step can be discussed in context.",
      points: [
        "Choose a programme area that matches your interest.",
        "Read its objectives and activities on the dedicated detail page.",
        "Share your location, experience and preferred involvement.",
        "Confirm current opportunities and any participation requirements with the team.",
      ],
    },
    resources: [
      {
        title: "Volunteer with us",
        text: "Explore ways to contribute your time and experience.",
        href: "/become-a-volunteer/",
      },
      {
        title: "Partner with the foundation",
        text: "Discuss how your organisation can support community priorities.",
        href: "/partners/",
      },
      {
        title: "Programme monitoring",
        text: "Explore how planning, feedback and review support programme learning.",
        href: "/programme-monitoring-impact/",
      },
    ],
  },
  {
    id: "capacity-building",
    title: "Capacity Building",
    shortLabel: "Capacity Building",
    headline: "Build skills. Grow confidence.",
    summary:
      "Practical learning, mentorship and shared experience help people strengthen their capabilities and take their next step.",
    alt: "Illustration of a woman trainer supporting young adults and an artisan with digital and practical skills at a workshop",
    introduction: {
      title: "Learning that people can use.",
      text: "Capacity building connects knowledge with practice. The foundation’s skills, women’s empowerment and entrepreneurship focus includes digital literacy, vocational learning, financial awareness and mentorship to support participation and livelihoods.",
    },
    priorities: [
      {
        title: "Practical & digital skills",
        text: "Vocational learning, digital literacy and communication skills support workforce readiness, self-employment and adaptation to changing opportunities.",
      },
      {
        title: "Enterprise & livelihoods",
        text: "Business planning, financial literacy and mentorship help aspiring entrepreneurs, artisans and women-led enterprises develop their ideas.",
      },
      {
        title: "Confidence & leadership",
        text: "Learning with others helps participants ask questions, share experience and build confidence in personal, economic and community decisions.",
      },
    ],
    practice: {
      title: "Recognise experience. Support further learning.",
      text: "People bring valuable skills gained through work, traditional occupations and informal learning. The foundation’s skills focus includes Recognition of Prior Learning pathways, with assessment and certification where eligible, alongside opportunities for further upskilling.",
      points: [
        "Understand participants’ existing skills and learning goals.",
        "Connect practical exercises with real-life tasks.",
        "Provide space for questions, peer learning and feedback.",
        "Identify gaps that may benefit from bridge training or mentorship.",
        "Discuss eligibility and availability before any training or assessment.",
      ],
    },
    resources: [
      {
        title: "Skills & upskilling",
        text: "Explore practical training, digital learning and recognition of existing skills.",
        href: "/focus-areas/skills-upskilling/",
      },
      {
        title: "Women empowerment",
        text: "Read about financial literacy, leadership and livelihood opportunities.",
        href: "/focus-areas/women-empowerment/",
      },
      {
        title: "Entrepreneurship",
        text: "Explore business skills, mentorship and enterprise development.",
        href: "/focus-areas/entrepreneurship/",
      },
    ],
  },
  {
    id: "research-knowledge-management",
    title: "Research & Knowledge Management",
    shortLabel: "Research & Knowledge",
    headline: "Listen carefully. Learn together.",
    summary:
      "Community experience, thoughtful documentation and shared learning help turn information into better-informed action.",
    alt: "Illustration of community facilitators listening to a participant and documenting learning with notebooks and organised folders",
    introduction: {
      title: "Make learning useful and accessible.",
      text: "Research and knowledge management connect questions, evidence and practical experience. This focus describes how community perspectives, programme observations and published information can support reflection, planning and knowledge sharing.",
    },
    priorities: [
      {
        title: "Listen & understand",
        text: "Begin with clear questions about community needs and barriers. Include local experience and recognise where more information is needed.",
      },
      {
        title: "Document & organise",
        text: "Keep context, sources and dates alongside information so that observations can be understood, checked and found again.",
      },
      {
        title: "Share & apply learning",
        text: "Translate useful insights into accessible resources and discussion. Consider what a finding means for a specific programme before applying it elsewhere.",
      },
    ],
    practice: {
      title: "Keep evidence in context.",
      text: "An individual story, a programme observation and a research finding offer different kinds of insight. Clear documentation makes those distinctions visible and helps avoid overstating what the available information shows.",
      points: [
        "Define the question and the intended use of information.",
        "Record sources, dates, context and limitations.",
        "Handle personal information with care and appropriate permission.",
        "Distinguish activities and participation from evidence of outcomes.",
        "Use feedback to refine resources and identify further questions.",
      ],
    },
    resources: [
      {
        title: "Resources",
        text: "Browse published articles and learning material available on the website.",
        href: "/resources/",
      },
      {
        title: "Reports",
        text: "Find reports made available by the foundation.",
        href: "/reports/",
      },
      {
        title: "Downloads",
        text: "Access uploaded documents and preview available PDFs.",
        href: "/downloads/",
      },
    ],
  },
];

export const thematicPages = topics.map((page) => ({
  ...page,
  href: `/${page.id}/`,
  image: `/images/thematic/${page.id}.webp`,
}));
export const thematicLinks: [string, string][] = thematicPages.map(
  ({ title, href }) => [title, href],
);
