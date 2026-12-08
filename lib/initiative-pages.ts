type Section = { title: string; text: string };
export type InitiativeTopic =
  "project-her" | "skill-development" | "community-programmes";
type InitiativePage = {
  id: InitiativeTopic;
  title: string;
  headline: string;
  summary: string;
  alt: string;
  introduction: Section;
  priorities: Section[];
  practice: Section & { points: string[] };
  resources: (Section & { href: string })[];
  contact: Section;
};

const topics: InitiativePage[] = [
  {
    id: "project-her",
    title: "Project HER",
    headline: "Skills, confidence and possibilities for her.",
    summary:
      "Explore Project HER’s livelihood focus and its connection to the foundation’s work on women’s empowerment.",
    alt: "Illustration of women learning sewing and craft skills together at a supportive livelihood workshop",
    introduction: {
      title: "A starting point for livelihood conversations.",
      text: "The foundation’s published Project HER workshop focuses on livelihood generation. This page brings that activity together with related information on women’s empowerment, skills and entrepreneurship, so participants and partners can explore the wider context.",
    },
    priorities: [
      {
        title: "Practical learning",
        text: "Livelihood learning can build on existing abilities and introduce new ways to practise a skill. Explore the foundation’s skills work for its broader training objectives.",
      },
      {
        title: "Confidence & participation",
        text: "The foundation’s women’s empowerment focus includes financial literacy, digital inclusion and leadership, supporting women to make informed choices and participate in community life.",
      },
      {
        title: "Enterprise connections",
        text: "Related entrepreneurship work includes business skills, mentorship and market access. These areas provide useful context for discussions about self-employment and livelihoods.",
      },
    ],
    practice: {
      title: "Find the right next step for you.",
      text: "Read the published workshop information and speak with the foundation about future Project HER activities. Dates, locations, availability and participation requirements should be confirmed with the team.",
      points: [
        "Share the skills or livelihood area you would like to explore.",
        "Mention any existing work, craft or enterprise experience.",
        "Ask about current activities, learning formats and participation requirements.",
        "Discuss how mentoring, volunteering or partnership support could contribute.",
      ],
    },
    resources: [
      {
        title: "Women empowerment",
        text: "Explore the foundation’s wider focus on inclusion, leadership and economic independence.",
        href: "/focus-areas/women-empowerment/",
      },
      {
        title: "Skills & upskilling",
        text: "Read about practical learning, digital skills and recognition of existing experience.",
        href: "/focus-areas/skills-upskilling/",
      },
      {
        title: "Entrepreneurship",
        text: "Explore business capabilities, mentoring and enterprise development.",
        href: "/focus-areas/entrepreneurship/",
      },
    ],
    contact: {
      title: "Connect with Project HER.",
      text: "Ask about current activities or share how you would like to support women’s livelihood learning.",
    },
  },
  {
    id: "skill-development",
    title: "Skill Development",
    headline: "Learn by doing. Build your next step.",
    summary:
      "Practical, digital and professional skills to support employability, self-employment and lifelong learning.",
    alt: "Illustration of a trainer supporting young adults with digital and hands-on learning at a practical skills workshop",
    introduction: {
      title: "Connect learning with everyday opportunities.",
      text: "Well Being Foundation’s skills focus supports youth, women, artisans and underserved communities in strengthening their capabilities. Vocational learning, digital literacy, communication and enterprise skills connect personal development with livelihood goals.",
    },
    priorities: [
      {
        title: "Hands-on capabilities",
        text: "Practical and vocational learning help participants develop skills through use, feedback and further practice, with attention to changing work and market needs.",
      },
      {
        title: "Digital & professional confidence",
        text: "Digital literacy and communication development help people navigate information, collaborate and prepare for opportunities in work or enterprise.",
      },
      {
        title: "Experience that counts",
        text: "Recognition of Prior Learning aims to recognise skills acquired through work, traditional occupations and informal learning, with assessment and certification where eligible.",
      },
    ],
    practice: {
      title: "Build on what you already know.",
      text: "A useful learning pathway starts with existing experience and a clear goal. Bridge training, further upskilling and mentorship can help address gaps; the team can clarify which opportunities are currently available.",
      points: [
        "Identify your learning goals and existing abilities.",
        "Discuss suitable training and any eligibility requirements.",
        "Connect practical exercises with tasks relevant to work or enterprise.",
        "Use feedback to identify areas for further practice.",
        "Confirm assessment arrangements and any certification eligibility before enrolling.",
      ],
    },
    resources: [
      {
        title: "Skills programme details",
        text: "Read the full skills and upskilling focus, including Recognition of Prior Learning.",
        href: "/focus-areas/skills-upskilling/",
      },
      {
        title: "Capacity building",
        text: "Explore how learning, mentorship and shared experience strengthen capabilities.",
        href: "/capacity-building/",
      },
      {
        title: "Entrepreneurship",
        text: "Connect skills with business planning, financial literacy and enterprise goals.",
        href: "/focus-areas/entrepreneurship/",
      },
    ],
    contact: {
      title: "Discuss your learning goals.",
      text: "Tell the team about your location, experience and the skills you would like to develop.",
    },
  },
  {
    id: "community-programmes",
    title: "Community Programmes",
    headline: "Local voices. Shared action.",
    summary:
      "Learning, awareness and participation shaped around the priorities and everyday experiences of communities.",
    alt: "Illustration of a community gathering with residents sharing ideas, children reading and volunteers tending a garden",
    introduction: {
      title: "Make room for community participation.",
      text: "Community programmes connect the foundation’s thematic areas with opportunities for people to learn and act together. Education, health awareness, livelihoods, culture, sport and environmental responsibility each contribute to a broader view of well-being.",
    },
    priorities: [
      {
        title: "Learning & awareness",
        text: "Educational support, digital learning and health awareness create opportunities to ask questions, share knowledge and make informed choices.",
      },
      {
        title: "Inclusion & connection",
        text: "Women’s empowerment, cultural engagement and sport encourage participation and recognise the experiences, abilities and traditions people bring.",
      },
      {
        title: "Shared responsibility",
        text: "Environmental awareness, responsible resource use and preparedness connect individual actions with the well-being of the wider neighbourhood.",
      },
    ],
    practice: {
      title: "Begin with the community’s priorities.",
      text: "Listening helps identify what is relevant in a particular place. Programme information, local feedback and collaboration can then guide discussions about suitable activities and participation.",
      points: [
        "Listen to local needs, interests and barriers to participation.",
        "Identify a relevant programme area and discuss it with the team.",
        "Confirm current activities, dates and locations before attending.",
        "Contribute time, experience or resources through an agreed role.",
        "Share feedback so that learning can inform future activities.",
      ],
    },
    resources: [
      {
        title: "Explore programmes",
        text: "Browse the foundation’s programme areas and individual objectives.",
        href: "/programmes/",
      },
      {
        title: "Community events",
        text: "View published events and their dates, locations and participation information.",
        href: "/events/",
      },
      {
        title: "Volunteer with us",
        text: "Explore ways to contribute your time and skills to the foundation’s work.",
        href: "/become-a-volunteer/",
      },
    ],
    contact: {
      title: "Bring a community priority to the conversation.",
      text: "Share your location, the need you have identified and how you would like to get involved.",
    },
  },
];

export const initiativePages = topics.map((page) => ({
  ...page,
  href: `/${page.id}/`,
  image: `/images/initiatives/${page.id}.webp`,
}));
export const initiativeLinks: [string, string][] = initiativePages.map(
  ({ title, href }) => [title, href],
);
