import { governanceAreas } from "./content";

export type GovernanceTopic = (typeof governanceAreas)[number]["id"];
type SectionItem = { title: string; text: string };
type GovernanceDetail = {
  shortLabel: string;
  headline: string;
  summary: string;
  alt: string;
  introduction: SectionItem;
  priorities: SectionItem[];
  practice: SectionItem & { points: string[] };
  resources: (SectionItem & { href: string })[];
  contact: SectionItem;
};

const details: Record<GovernanceTopic, GovernanceDetail> = {
  "board-governance": {
    shortLabel: "Board",
    headline: "Clear direction. Responsible leadership.",
    summary:
      "The role of the governing body in guiding the foundation’s purpose, considering key decisions and overseeing its work.",
    alt: "Illustration of a fictional governing group discussing plans around a shared table",
    introduction: {
      title: "Keeping the mission at the centre.",
      text: "Board governance connects the foundation’s long-term purpose with the decisions that shape its work. It brings together strategic direction, oversight of leadership and responsible consideration of policies, budgets and organisational priorities.",
    },
    priorities: [
      {
        title: "Strategic direction",
        text: "Consider how proposed programmes and partnerships relate to the mission. A clear direction helps balance immediate community needs with the foundation’s longer-term priorities and available capacity.",
      },
      {
        title: "Oversight & decisions",
        text: "Review significant plans, policies and resource decisions with the information needed to understand their implications. Oversight includes asking questions, identifying risks and following up on agreed actions.",
      },
      {
        title: "Roles & continuity",
        text: "Clear responsibilities help distinguish governance from day-to-day delivery. Recording decisions and keeping relevant organisational information accessible supports continuity when people or responsibilities change.",
      },
    ],
    practice: {
      title: "A clear trail from discussion to action.",
      text: "Useful governance records connect an issue, the decision made and the person responsible for following it through. They help the organisation revisit the reasoning behind a decision and review what happened next.",
      points: [
        "The purpose and background of a decision.",
        "Relevant proposals, risks and resource implications.",
        "Interests that need to be declared or considered.",
        "The decision, assigned responsibilities and follow-up actions.",
        "Progress updates and matters requiring further review.",
      ],
    },
    resources: [
      {
        title: "Mission & vision",
        text: "Read the purpose that guides the foundation’s direction.",
        href: "/mission-vision/",
      },
      {
        title: "Our people",
        text: "Meet the foundation’s core team and learn about its shared work.",
        href: "/our-team/",
      },
      {
        title: "Policies",
        text: "Explore the available notices and the route to policy information.",
        href: "/policies/",
      },
    ],
    contact: {
      title: "A question about governance?",
      text: "Contact the foundation for information about its governing arrangements or a particular governance document.",
    },
  },
  "legal-regulatory-compliance": {
    shortLabel: "Compliance",
    headline: "Careful records. Clear responsibilities.",
    summary:
      "Registration information, supporting documents and the review of requirements relevant to the foundation’s activities.",
    alt: "Illustration of organized registration folders and a magnifying glass for careful document review",
    introduction: {
      title: "Connecting records with responsible action.",
      text: "Legal and regulatory compliance concerns the requirements that apply to an organisation and its activities. For the foundation, this area brings attention to registration records, relevant reporting, the terms of agreements and the information needed for appropriate professional review.",
    },
    priorities: [
      {
        title: "Registration records",
        text: "Keep organisational identifiers and supporting records together so that a particular registration can be checked against its source document. The Credentials page brings the foundation-supplied registration information into one place.",
      },
      {
        title: "Reporting & review",
        text: "Identify the records and reporting relevant to an activity, the people responsible and any dates that require attention. Keeping a review trail helps distinguish a document on file from a matter that needs updating or clarification.",
      },
      {
        title: "Agreements & obligations",
        text: "Review the scope, responsibilities and conditions attached to a proposed activity or partnership. Questions about a specific requirement need to be considered in the context of the activity and its supporting documents.",
      },
    ],
    practice: {
      title: "Request the record that answers your question.",
      text: "A registration number is a useful reference, while its supporting document provides the relevant detail. When seeking information, identify the record and the purpose of your enquiry so the team can respond with the appropriate material.",
      points: [
        "Name of the registration, certificate or agreement.",
        "Reference number, where available.",
        "The specific information or document copy required.",
        "The activity, application or partnership the question relates to.",
        "A contact address for follow-up and clarification.",
      ],
    },
    resources: [
      {
        title: "Credentials",
        text: "View the foundation’s supplied registration details and identifiers.",
        href: "/credentials/",
      },
      {
        title: "Registrations & licenses",
        text: "Browse available supporting registration documents.",
        href: "/license/",
      },
      {
        title: "Certificates",
        text: "Find certificates published in the resource library.",
        href: "/certificates/",
      },
    ],
    contact: {
      title: "Need a registration document?",
      text: "Share the document name or reference with the team for information relevant to your enquiry.",
    },
  },
  "financial-governance": {
    shortLabel: "Finance",
    headline: "Resources managed with purpose.",
    summary:
      "Budgeting, accounting, financial controls and reporting that connect resources with the work they support.",
    alt: "Illustration of an open ledger, calculator and budget folders representing responsible financial records",
    introduction: {
      title: "A clearer journey from support to use.",
      text: "Financial governance brings planning, record-keeping and review together. Its purpose is to make resource decisions understandable, connect spending with programme needs and support appropriate reporting to the people involved in the foundation’s work.",
    },
    priorities: [
      {
        title: "Budgets & planning",
        text: "Relate planned activities to the resources they require. A useful budget identifies expected costs, available support and the decisions needed when plans or circumstances change.",
      },
      {
        title: "Accounting & controls",
        text: "Maintain a clear connection between a transaction, its purpose, supporting records and the relevant approval. Defined responsibilities and reconciliations help identify missing information and discrepancies that need attention.",
      },
      {
        title: "Review & reporting",
        text: "Bring together financial information for management review, reporting and audit processes. Reports are more useful when they explain the period covered, the work involved and differences between planned and actual use of resources.",
      },
    ],
    practice: {
      title: "What a useful financial record connects.",
      text: "Financial records support a shared understanding of where resources came from and how they were used. The following information helps make a transaction or programme account easier to review.",
      points: [
        "The programme, activity or purpose associated with the cost.",
        "The relevant budget and approval information.",
        "Invoices, receipts or other supporting records.",
        "Payment and reconciliation details.",
        "Reporting period, explanations and any follow-up needed.",
      ],
    },
    resources: [
      {
        title: "Financial publications",
        text: "Browse financial documents available in the resource library.",
        href: "/financials/",
      },
      {
        title: "Reports",
        text: "Read published reports about the foundation’s work.",
        href: "/reports/",
      },
      {
        title: "Contribution information",
        text: "Review the website’s donation information and contact route.",
        href: "/donation-policy/",
      },
    ],
    contact: {
      title: "Looking for a financial publication?",
      text: "Tell the team which document or reporting period you are interested in so it can help with the relevant information.",
    },
  },
  "ethics-accountability": {
    shortLabel: "Ethics",
    headline: "Trust begins with how we act.",
    summary:
      "Dignity, fair decisions and a clear way to raise questions about the foundation’s work.",
    alt: "Illustration of two community members listening respectfully and discussing a concern as equals",
    introduction: {
      title: "Responsibility to the people involved.",
      text: "Ethics and accountability concern everyday conduct as well as formal decisions. Respectful participation, consideration of conflicts of interest and attention to concerns help keep the foundation’s work centred on people rather than personal advantage.",
    },
    priorities: [
      {
        title: "Dignity & fair treatment",
        text: "Treat people with respect in communication, decisions and programme activities. Fair participation means listening to different perspectives and considering barriers that can make it harder for someone to be heard.",
      },
      {
        title: "Conflicts of interest",
        text: "Personal or organisational interests can affect how a decision is perceived or made. Identifying a relevant interest and bringing it to the appropriate review helps support decisions based on the purpose of the work.",
      },
      {
        title: "Concerns & accountability",
        text: "Questions, complaints and feedback can reveal issues that deserve attention. A clear account of what happened, when it happened and the activity involved helps the team understand a concern and identify the appropriate next step.",
      },
    ],
    practice: {
      title: "Raising a question or concern.",
      text: "Use the foundation’s contact page to describe the matter you want the team to consider. Include the information needed to understand the issue and the response you are seeking.",
      points: [
        "The programme, interaction or decision involved.",
        "A factual description and relevant dates.",
        "Any related application or correspondence reference.",
        "The clarification or action you are requesting.",
        "A suitable way for the team to contact you.",
      ],
    },
    resources: [
      {
        title: "Contact the foundation",
        text: "Send a question, feedback or a concern to the team.",
        href: "/contact/",
      },
      {
        title: "Privacy information",
        text: "Read the website notice before sharing personal information.",
        href: "/privacy/",
      },
      {
        title: "Mission & values",
        text: "Explore the purpose and principles behind the foundation’s work.",
        href: "/mission-vision/",
      },
    ],
    contact: {
      title: "Your question matters.",
      text: "For a concern about an activity, decision or interaction, contact the foundation with the relevant details.",
    },
  },
  "policies-internal-systems": {
    shortLabel: "Internal systems",
    headline: "Clear guidance. Consistent practice.",
    summary:
      "Written guidance, defined responsibilities and organised records that support everyday work.",
    alt: "Illustration of an open handbook and organized paper trays with a folder being passed between colleagues",
    introduction: {
      title: "Turning principles into workable processes.",
      text: "Policies and internal systems help people understand what is expected, who is responsible and where to find guidance. This area covers the way documents, responsibilities and everyday processes connect across the foundation’s work.",
    },
    priorities: [
      {
        title: "People & participation",
        text: "Guidance on working relationships, respectful conduct and safeguarding helps frame participation in an organisation. People need a clear route to ask about the guidance relevant to their role or activity.",
      },
      {
        title: "Resources & approvals",
        text: "Defined steps for requests, procurement and approvals make responsibilities easier to follow. Keeping the reason for a request alongside the decision helps support continuity and later review.",
      },
      {
        title: "Information & records",
        text: "Organised records help teams find the version of a document they need. Access responsibilities, privacy considerations and document retention are part of managing information through its useful life.",
      },
    ],
    practice: {
      title: "What clear internal guidance should explain.",
      text: "A useful document is more than a title. It explains when it applies, who needs to use it and how a question or exception should be handled. For a specific organisational policy, request the relevant document from the team.",
      points: [
        "The purpose of the policy or process and who it applies to.",
        "Roles, responsibilities and approval steps.",
        "The records or forms needed to complete the process.",
        "The document version and review information.",
        "The contact route for questions or clarification.",
      ],
    },
    resources: [
      {
        title: "Policy information",
        text: "Explore the available notices and request a particular policy.",
        href: "/policies/",
      },
      {
        title: "Privacy notice",
        text: "Read information about using the website and sharing personal details.",
        href: "/privacy/",
      },
      {
        title: "Published downloads",
        text: "Find documents uploaded and published by the foundation.",
        href: "/downloads/",
      },
    ],
    contact: {
      title: "Need guidance for your role?",
      text: "Tell the team which activity, role or process your question relates to and which document you need.",
    },
  },
  "programme-monitoring-impact": {
    shortLabel: "Monitoring & impact",
    headline: "Listen, learn and improve.",
    summary:
      "Understanding programme delivery, participant experience and the evidence of change over time.",
    alt: "Illustration of programme coordinators gathering community feedback and reviewing a map beside young seedlings",
    introduction: {
      title: "Look beyond the activity itself.",
      text: "Programme monitoring follows how work is delivered and what can be learned from it. Understanding impact also requires attention to the changes people experience, the context of those changes and the evidence available to explain them.",
    },
    priorities: [
      {
        title: "Planning & indicators",
        text: "Connect a programme’s purpose with the activities, resources and indicators that can be reviewed. Clear definitions help distinguish what was delivered from the changes the programme is intended to support.",
      },
      {
        title: "Participation & feedback",
        text: "Delivery records show who took part and what happened. Participant feedback adds context about accessibility, experience and what could improve, including perspectives that a simple attendance total cannot capture.",
      },
      {
        title: "Review & learning",
        text: "Consider progress, programme quality and resource use together. Reviewing what worked, what was difficult and what remains uncertain can inform changes to future activities and reporting.",
      },
    ],
    practice: {
      title: "Bring different kinds of evidence together.",
      text: "Attendance can show participation; it does not by itself demonstrate a lasting change in skills, access or well-being. A fuller account brings delivery information together with feedback and relevant follow-up.",
      points: [
        "Programme objectives and the period being reviewed.",
        "Activities delivered and participation records.",
        "Participant feedback and practical barriers encountered.",
        "Evidence of outcomes and the limits of what can be concluded.",
        "Resource use, lessons and proposed improvements.",
      ],
    },
    resources: [
      {
        title: "Our work",
        text: "Explore the foundation’s programme areas and their purpose.",
        href: "/our-work/",
      },
      {
        title: "Impact & progress",
        text: "Visit the foundation’s overview of progress and reporting.",
        href: "/our-impact/",
      },
      {
        title: "Programme reports",
        text: "Read available reports and the context behind published updates.",
        href: "/reports/",
      },
    ],
    contact: {
      title: "Have programme feedback to share?",
      text: "Contact the team with the activity, location and experience you would like to discuss.",
    },
  },
};

export const governancePages = governanceAreas.map((area) => ({
  ...area,
  ...details[area.id],
  href: `/${area.id}/`,
  image: `/images/governance/${area.id}.webp`,
}));
