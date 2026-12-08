import { foundationPages } from "./foundation-pages";

export const resourcePages = [
  {
    id: "annual-report",
    title: "Annual Report",
    headline: "A year of work. A clearer view.",
    summary:
      "Explore annual publications made available by the foundation to understand its work and reporting in context.",
    image: "/images/resources/annual-report.webp",
    alt: "Illustration of nonprofit team members reviewing an open report and organised folders beside a small sapling",
    introduction:
      "Browse published annual reports and open the source documents for their complete contents and reporting periods.",
    emptyTitle: "No annual reports published yet",
    emptyText:
      "Annual reports will appear here once published by the foundation. Contact the team if you need information for a particular year.",
    guideTitle: "Read the year in context.",
    points: [
      {
        title: "Check the reporting period",
        text: "Look at the year and period covered by each publication. An annual report describes the activities and information within its stated scope.",
      },
      {
        title: "Explore the full document",
        text: "Read the report alongside its explanations, sources and limitations. A short listing or headline cannot replace the complete publication.",
      },
      {
        title: "Request a particular year",
        text: "If a publication you need is not listed, contact the foundation with the year and the information you are looking for.",
      },
    ],
  },
  {
    id: "certificates",
    title: "Certificate",
    headline: "Published records. Information you can check.",
    summary:
      "Find certificates published by the foundation and open the available documents to read their details.",
    image: "/images/resources/certificates.webp",
    alt: "Illustration of blank document papers and an unmarked folder beside a notebook and botanical leaves, without official seals",
    introduction:
      "Browse available certificate records. Refer to the document itself for its issuing body, dates and scope.",
    emptyTitle: "No certificates published yet",
    emptyText:
      "Certificates will appear here when the foundation publishes them. You can contact the team to request a specific record.",
    guideTitle: "Find the details that matter.",
    points: [
      {
        title: "Open the original record",
        text: "Use the document link to read the certificate in full, including the name, reference details and issuing body shown on it.",
      },
      {
        title: "Check dates & scope",
        text: "Read any dates, conditions and stated purpose within the record. A listing alone does not confirm current validity or eligibility for a particular use.",
      },
      {
        title: "Ask for clarification",
        text: "Include the certificate title and your question when contacting the team, so they can help identify the relevant information.",
      },
    ],
  },
  {
    id: "license",
    title: "License",
    headline: "Organised records. Clearer understanding.",
    summary:
      "Browse registration records made available by the foundation and find the documents relevant to your enquiry.",
    image: "/images/resources/license.webp",
    alt: "Illustration of an administrator organising blank registration documents and file folders at a desk beside a plant",
    introduction:
      "This collection contains published registration documents. Open each record to understand its purpose, dates and stated terms.",
    emptyTitle: "No registration documents published yet",
    emptyText:
      "Available registration records will appear here once published. Contact the foundation if you need a particular document.",
    guideTitle: "Understand the record you are reading.",
    points: [
      {
        title: "Identify the document",
        text: "Check the organisation name, registration reference and issuing authority recorded in the source document.",
      },
      {
        title: "Read the stated terms",
        text: "Different records have different purposes. Refer to the dates, conditions and scope in the document rather than inferring a broader approval from its title.",
      },
      {
        title: "Explore related information",
        text: "The Credentials page brings together the foundation’s supplied registration details. Ask the team if you need supporting information or clarification.",
      },
    ],
  },
  {
    id: "policies",
    title: "Policies",
    headline: foundationPages.policies.title,
    summary: foundationPages.policies.description,
    image: "/images/foundation/policies.webp",
    alt: foundationPages.policies.alt,
    introduction:
      "Read the website’s notices and terms, and contact the foundation about a specific organisational policy.",
    emptyTitle: "Policy information",
    emptyText:
      "Contact the foundation for information about a particular policy.",
    guideTitle: "Clarity helps everyone.",
    points: [],
  },
  {
    id: "testimonials",
    title: "Testimonials",
    headline: "Listen to experiences. Understand the context.",
    summary:
      "Explore testimonials published by the foundation, with the descriptions and context provided alongside each account.",
    image: "/images/resources/testimonials.webp",
    alt: "Illustration of a community listening respectfully to a woman sharing an experience, with a volunteer taking notes",
    introduction:
      "Read published accounts by opening the full story. Each experience reflects its own circumstances and perspective.",
    emptyTitle: "Community experiences, coming soon",
    emptyText:
      "Testimonials will appear here once they are published by the foundation. Contact the team if you would like to share an experience.",
    guideTitle: "Make space for individual voices.",
    points: [
      {
        title: "Read the complete account",
        text: "Open a testimonial to understand the experience as presented, including any background and context supplied with it.",
      },
      {
        title: "Respect each perspective",
        text: "An individual experience can offer insight without representing everyone’s experience. Published reports provide a separate source of programme information.",
      },
      {
        title: "Share your experience",
        text: "Contact the team about an activity you took part in, the context and what you would like to share. Discuss consent and publication arrangements directly with the foundation.",
      },
    ],
  },
] as const;
export type ResourceTopic = (typeof resourcePages)[number]["id"];
export const resourceTopicLinks: [string, string][] = resourcePages.map(
  ({ title, id }) => [title, `/${id}/`],
);
