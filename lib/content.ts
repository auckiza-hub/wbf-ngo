import {
  educationalAccess,
  skillsUpskilling,
  womenEmpowerment,
  entrepreneurship,
  healthcare,
  artCultureHeritage,
  environmentSustainability,
  disasterResponse,
  legalAidHumanRights,
  sportsDevelopment,
} from "./thematic-content";
export type Entry = {
  id: string;
  kind: string;
  slug: string;
  title: string;
  summary: string;
  body: string;
  image: string;
  category: string;
  status: string;
  sort: number;
  data: Record<string, any>;
  source: string;
  published_at?: string;
  created_at?: string;
  updated_at?: string;
};
export const focusAreas = [
  [
    "education-skill",
    educationalAccess.title,
    educationalAccess.summary,
    educationalAccess.body,
    "BookOpen",
    "education",
  ],
  [
    skillsUpskilling.slug,
    skillsUpskilling.title,
    skillsUpskilling.summary,
    skillsUpskilling.body,
    "BookOpen",
    "education",
  ],
  [
    "women-empowerment",
    womenEmpowerment.title,
    womenEmpowerment.summary,
    womenEmpowerment.body,
    "HeartHandshake",
    "women",
  ],
  [
    entrepreneurship.slug,
    entrepreneurship.title,
    entrepreneurship.summary,
    entrepreneurship.body,
    "Sprout",
    "women",
  ],
  [
    "health-hygiene",
    healthcare.title,
    healthcare.summary,
    healthcare.body,
    "HeartPulse",
    "health",
  ],
  [
    artCultureHeritage.slug,
    artCultureHeritage.title,
    artCultureHeritage.summary,
    artCultureHeritage.body,
    "Palette",
    "women",
  ],
  [
    environmentSustainability.slug,
    environmentSustainability.title,
    environmentSustainability.summary,
    environmentSustainability.body,
    "Sprout",
    "environment",
  ],
  [
    disasterResponse.slug,
    disasterResponse.title,
    disasterResponse.summary,
    disasterResponse.body,
    "HeartHandshake",
    "community",
  ],
  [
    legalAidHumanRights.slug,
    legalAidHumanRights.title,
    legalAidHumanRights.summary,
    legalAidHumanRights.body,
    "Scale",
    "community",
  ],
  [
    sportsDevelopment.slug,
    sportsDevelopment.title,
    sportsDevelopment.summary,
    sportsDevelopment.body,
    "Trophy",
    "hero",
  ],
  [
    "sustainable-development-goals",
    "Sustainable development goals",
    "Progress, connected.",
    "Connecting community priorities with the wider goals of inclusive, sustainable development.",
    "Globe2",
    "environment",
  ],
] as const;
export const navigation = [
  ["Home", "/"],
  ["Foundation", "/about/"],
  ["Governance", "/governance/"],
  ["Thematic Area", "/our-work/"],
  ["Impact", "/our-impact/"],
  ["Initiatives", "/focus-areas/"],
  ["Events", "/events/"],
  ["Media", "/blog/"],
  ["Resources", "/resources/"],
  ["Get Involved", "/get-involved/"],
  ["E-Store", "/store/"],
] as const;
export const governanceAreas = [
  {
    id: "board-governance",
    title: "Board Governance",
    description:
      "The governing body provides strategic direction, approves policies and budgets, oversees the leadership, and ensures the organisation fulfils its mission.",
  },
  {
    id: "legal-regulatory-compliance",
    title: "Legal & Regulatory Compliance",
    description:
      "Maintaining registrations, statutory filings, tax compliance, applicable FCRA requirements, and other legal obligations relevant to the NGO.",
  },
  {
    id: "financial-governance",
    title: "Financial Governance",
    description:
      "Transparent budgeting, proper accounting, internal controls, audits, fund utilisation, and financial reporting to donors and stakeholders.",
  },
  {
    id: "ethics-accountability",
    title: "Ethics & Accountability",
    description:
      "Preventing corruption, managing conflicts of interest, protecting whistleblowers, and establishing grievance-redressal mechanisms.",
  },
  {
    id: "policies-internal-systems",
    title: "Policies & Internal Systems",
    description:
      "Maintaining written policies on child protection, POSH, data privacy, HR, procurement, safeguarding, and document retention.",
  },
  {
    id: "programme-monitoring-impact",
    title: "Programme Monitoring & Impact",
    description:
      "Tracking project outcomes, beneficiary feedback, programme quality, fund utilisation, and social impact.",
  },
] as const;
export const contentKinds = [
  "page",
  "program",
  "post",
  "event",
  "team",
  "partner",
  "metric",
  "report",
  "job",
  "gallery",
  "video",
  "product",
  "document",
] as const;
export const roleNames = [
  "student",
  "member",
  "volunteer",
  "staff",
  "editor",
  "store_employee",
  "donation_manager",
  "volunteer_manager",
  "admin",
] as const;
export const employeeRoles = [
  "store_employee",
  "staff",
  "editor",
  "donation_manager",
  "volunteer_manager",
] as const;
export const studentAccessRoles = [
  "member",
  "volunteer",
  "internship",
  "apprenticeship",
] as const;
export const registrationTypes = [
  ["volunteer", "Volunteer"],
  ["internship", "Internship"],
  ["apprenticeship", "Apprenticeship"],
] as const;
export const money = (paise: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
export const niceDate = (date?: string) =>
  date
    ? new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata",
      }).format(new Date(date))
    : "Date to be confirmed";
export const contentPath = (item: Entry) =>
  (({
    program: "/focus-areas/",
    post: "/blog/",
    event: "/events/",
    job: "/careers/",
  })[item.kind] || "/resources/") +
  item.slug +
  "/";
export const routeTitles: Record<string, string> = {
  about: "About Us",
  "mission-vision": "Mission & Vision",
  partners: "Our Partners",
  credentials: "Credentials",
  governance: "Governance",
  ...Object.fromEntries(governanceAreas.map(({ id, title }) => [id, title])),
  "our-work": "Thematic Area",
  "thematic-focus": "Thematic Focus",
  programmes: "Programmes",
  "capacity-building": "Capacity Building",
  "research-knowledge-management": "Research & Knowledge Management",
  "focus-areas": "Our Focus Areas",
  "our-approach": "Our Approach",
  "our-impact": "Our Impact",
  "impact-reports": "Impact Reports",
  "project-her": "Project HER",
  "skill-development": "Skill Development",
  "community-programmes": "Community Programmes",
  "upcoming-events": "Upcoming Events",
  workshops: "Workshops",
  "past-events": "Past Events",
  "our-team": "Our Team",
  "get-involved": "Get Involved",
  "become-a-volunteer": "Become a Volunteer",
  "volunteering-internships": "Volunteering & Internships",
  internships: "Internships",
  apprenticeship: "Apprenticeship",
  fellowship: "Fellowship",
  "rfps-and-announcements": "RFPs and Announcements",
  careers: "Careers",
  "csr-partnerships": "CSR Partnerships",
  membership: "Membership",
  donate: "Support Our Mission",
  "donate-now": "Support Our Mission",
  contact: "Contact Us",
  appointment: "Book an Appointment",
  news: "News",
  blog: "Blogs",
  events: "Events",
  photos: "Image Gallery",
  gallery: "Photo Gallery",
  videos: "Video Gallery",
  films: "Films",
  resources: "Resources",
  downloads: "Downloads",
  reports: "Reports",
  "annual-report": "Annual Report",
  certificates: "Certificate",
  testimonials: "Testimonials",
  financials: "Financial Reports",
  license: "Registrations & Licenses",
  "tax-exemptions": "Tax Information",
  policies: "Policies",
  privacy: "Privacy Policy",
  terms: "Terms of Use",
  refund: "Refund Policy",
  cookies: "Cookie Preferences",
  "faq-2": "Frequently Asked Questions",
  faq: "Frequently Asked Questions",
  accessibility: "Accessibility",
  profile: "Organization Profile",
  store: "E-Store · Made with Purpose",
  login: "Welcome Back",
  "partner-login": "Partner Login",
  register: "Join the Community",
  "forgot-password": "Reset Your Password",
  "reset-password": "Choose a New Password",
  "verify-email": "Verify Your Email",
  user: "My Dashboard",
  search: "Search WBF",
  content: "Community Updates",
  product: "Product Details",
  document: "Document Viewer",
  "donation-policy": "Donation Policy",
  "privacy-policy": "Privacy Policy",
  "terms-and-conditions": "Terms of Use",
  "refund-policy": "Refund Policy",
};
