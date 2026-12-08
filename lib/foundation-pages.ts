export const foundationPages = {
  about: {
    label: "About Us",
    href: "/about/",
    image: "about",
    title: "People at the heart of change.",
    description:
      "Get to know Well Being Foundation: our story, our community roots and the work that brings us together.",
    alt: "Illustration of an Indian community learning and working together beneath a tree",
  },
  mission: {
    label: "Mission | Vision",
    href: "/mission-vision/",
    image: "mission",
    title: "A shared purpose. A brighter tomorrow.",
    description:
      "Our mission guides what we do today. Our vision keeps dignity, inclusion and opportunity at the centre of tomorrow.",
    alt: "Illustration of a green path connecting learning, community and a hopeful sunrise",
  },
  people: {
    label: "People",
    href: "/our-team/",
    image: "people",
    title: "Built on Teamwork",
    description:
      "Meet the people behind Well Being Foundation.",
    alt: "Illustration of diverse community volunteers collaborating, representing teamwork rather than actual staff portraits",
  },
  partners: {
    label: "Partner",
    href: "/partners/",
    image: "partners",
    title: "Together, we can do more.",
    description:
      "Bring your ideas, expertise and resources to practical work shaped by the priorities of communities.",
    alt: "Illustration of hands building a green bridge together beside a growing sapling",
  },
  credentials: {
    label: "Credentials",
    href: "/credentials/",
    image: "credentials",
    title: "Clear information. Shared confidence.",
    description:
      "Find the foundation’s registration details and the routes to its published records, certificates and documents.",
    alt: "Guests seated together at a Well Being Foundation event",
  },
  policies: {
    label: "Policies",
    href: "/policies/",
    image: "policies",
    title: "Care in every decision.",
    description:
      "Understand the guidance for using our website, sharing information and taking part in the foundation’s work.",
    alt: "Attendees seated in the audience at a Well Being Foundation gathering",
  },
} as const;
export type FoundationTopic = keyof typeof foundationPages;
export const foundationLinks: [string, string][] = Object.values(
  foundationPages,
).filter(({ href }) => href !== "/mission-vision/")
  .map(({ label, href }) => [label, href]);
