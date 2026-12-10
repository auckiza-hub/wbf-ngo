// Documentary photographs already supplied for this project. Crops remove
// surrounding report text, never alter the people or activities pictured.
export const programPhotos: Record<
  string,
  { src: string; alt: string; crop?: string; width?: number; height?: number }
> = {
  "education-skill": {
    src: "/images/profile-2025/school-programme.webp",
    alt: "Participants at a WBF school programme",
  },
  "skills-upskilling": {
    src: "/images/focus/youth-education.jpeg",
    alt: "Participants developing practical skills at a WBF training centre",
  },
  "women-empowerment": {
    src: "/images/women-skill-training.jpeg",
    alt: "Women practising sewing during a WBF skills session",
  },
  "disaster-response-humanitarian-relief": {
    src: "/images/profile-2025/covid-response.webp",
    alt: "Documentary photographs of WBF humanitarian support during COVID-19",
  },
  entrepreneurship: {
    src: "/images/profile-2025/women-enterprise.webp",
    alt: "Women taking part in a WBF enterprise activity",
  },
  "health-hygiene": {
    src: "/images/focus/community-healthcare.jpeg",
    alt: "Healthcare professionals assisting a visitor at a community health camp",
  },
  "legal-aid-human-rights": {
    src: "/images/profile-2025/legal-awareness.webp",
    alt: "Participants at a community legal-awareness meeting",
  },
  environment: {
    src: "/images/profile-2025/tree-plantation.webp",
    alt: "Community members planting a sapling",
  },
  sports: {
    src: "/images/focus/IMG_5870-3-1024x768.jpeg",
    alt: "A coach speaking with participants at a sports session",
  },
  "art-culture-heritage": {
    src: "/images/focus/ways4.jpg",
    alt: "Children sharing drawings at a community art activity",
  },
  "sustainable-development-goals": {
    src: "/images/focus/from-local-to.jpeg",
    alt: "Community outreach with women and families",
  },
};

const retiredArtwork: Record<string, string> = {
  "community-banner.png": "/images/hero.jpg",
  "community-learning-banner.png": "/images/education.jpg",
  "community-learning-banner-v2.png": "/images/education.jpg",
  "community-classroom.png": "/images/education.jpg",
  "focus-reference.png": "/images/education.jpg",
  "approach-reference.png": "/images/volunteering.jpg",
  "stories-events-reference.png": "/images/community.jpg",
  "involvement-reference.png": "/images/volunteering.jpg",
  "our-story-reference.png": "/images/community.jpg",
  "about-purpose-reference.png": "/images/women-skill-training.jpeg",
  "about-journey-reference.png": "/images/community.jpg",
  "profile-community.png": "/images/women-skill-training.jpeg",
  "profile-reference.png": "/images/volunteering.jpg",
  "womens-graduation.png": "/images/women-skill-training.jpeg",
};

export function authenticPhoto(
  src?: string,
  fallback = "/images/community.jpg",
) {
  if (!src) return fallback;
  const filename = src.split("?")[0].split("/").pop() || "";
  return retiredArtwork[filename] || src;
}
