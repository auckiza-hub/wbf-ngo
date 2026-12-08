export const impactPages = [
  {
    id: "our-impact",
    title: "Our Impact",
    href: "/our-impact/",
    headline: "People. Progress. Possibility.",
    summary:
      "Looking at the work through the communities it serves, the experiences people share and the evidence behind it.",
    image: "/images/impact/our-impact.webp",
    alt: "Illustration of a learner, artisan, volunteer and older community member gathered around a growing tree",
  },
  {
    id: "impact-reports",
    title: "Impact Reports",
    href: "/impact-reports/",
    headline: "Understand the work. Follow the evidence.",
    summary:
      "Explore published reports, programme information and the learning that helps put community progress in context.",
    image: "/images/impact/impact-reports.webp",
    alt: "Illustration of programme facilitators reviewing notebooks and reports while listening to a community participant",
  },
] as const;
export type ImpactTopic = (typeof impactPages)[number]["id"];
export const impactLinks: [string, string][] = impactPages.map(
  ({ title, href }) => [title, href],
);
