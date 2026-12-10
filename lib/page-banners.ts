import { editorialImages } from "./editorial-images";
export type PageBanner = { image: string; alt: string };

// Related aliases share their page banner; unrelated pages get their own image.
const banners: Record<string, PageBanner> = {
  governance: { image: "/images/foundation/credentials.webp", alt: "Documents and books — illustrative artwork" },
  "our-work": { image: "/images/community-landscape-banner.png", alt: "A community gathering in a green landscape — illustrative artwork" },
  "focus-areas": { image: "/images/community-landscape-banner.png", alt: "A community gathering in a green landscape — illustrative artwork" },
  events: { image: "/images/community.jpg", alt: "Children at a community activity — illustrative photograph" },
  profile: { image: "/images/foundation/about.webp", alt: "People gathering around a table — illustrative artwork" },
  store: { image: "/images/e-store-banner.png", alt: "Green shopping artwork with product displays and shopping bags" },
};
const editorialBanners = {
  "get-involved": "get-involved",
  contact: "contact-workspace",
  membership: "membership-support",
  resources: "resources-library",
  reports: "reports-library",
  financials: "financial-planning",
  "tax-exemptions": "tax-documents",
  content: "publication-library",
  document: "document-library",
  search: "search-library",
  accessibility: "accessibility-path",
  faq: "terms-notebooks",
  "donation-policy": "refund-planner",
} as const;
for (const [page, key] of Object.entries(editorialBanners)) {
  const photo = editorialImages[key];
  banners[page] = { image: photo.src, alt: photo.alt };
}
export function pageBanner(path: string): PageBanner {
  const page = path.split("/").filter(Boolean)[0] || "home";
  return banners[page === "product" ? "store" : page === "faq-2" ? "faq" : page] || {
    image: editorialImages["recovery-path"].src,
    alt: editorialImages["recovery-path"].alt,
  };
}
