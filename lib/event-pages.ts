import type { Entry } from "./content";

export const eventPages = [
  {
    id: "upcoming-events",
    title: "Upcoming Events",
    view: "upcoming",
    headline: "Come together. Be part of what’s next.",
    summary:
      "Explore upcoming and ongoing events, find the details and plan how you would like to take part.",
    alt: "Illustration of community volunteers preparing a welcoming outdoor gathering with chairs, books and a sapling",
    introduction:
      "Browse published events that have not yet ended. Open an event for its schedule, venue and participation details.",
    emptyTitle: "No upcoming events published yet",
    emptyText:
      "New events will appear here when the foundation publishes them. Explore past activities or contact the team about future opportunities.",
    guideTitle: "Plan your participation.",
    points: [
      {
        title: "Check the details",
        text: "Review the event date, time and venue. Contact the foundation to confirm arrangements before travelling.",
      },
      {
        title: "Understand how to join",
        text: "Open the event page for participation information and any available registration option. Availability can vary by activity.",
      },
      {
        title: "Ask what to prepare",
        text: "Speak with the team about accessibility, materials or any participation requirements relevant to the event.",
      },
    ],
  },
  {
    id: "workshops",
    title: "Workshops",
    view: "workshops",
    headline: "Learn together. Put ideas into practice.",
    summary:
      "Explore published workshops for practical learning, awareness and shared experience across the foundation’s areas of work.",
    alt: "Illustration of a facilitator guiding a small group through practical and digital learning at a workshop table",
    introduction:
      "Browse workshop listings, including earlier sessions. Check each date and open the details to understand the topic, venue and participation information.",
    emptyTitle: "No workshops published yet",
    emptyText:
      "Workshop listings will appear here once published. Contact the foundation to ask about learning opportunities or propose a relevant session.",
    guideTitle: "Find a session that fits your interests.",
    points: [
      {
        title: "Explore the topic",
        text: "Workshop titles and descriptions explain the session’s focus. Choose an area that connects with your interests or learning goals.",
      },
      {
        title: "Check timing & availability",
        text: "This collection includes past workshops. Review the listed dates and ask the team about current sessions before planning to attend.",
      },
      {
        title: "Learn through participation",
        text: "Ask about the session format, suitable experience levels and any materials needed. Share questions or learning needs with the team.",
      },
    ],
  },
  {
    id: "past-events",
    title: "Past Events",
    view: "past",
    headline: "Look back. Keep learning.",
    summary:
      "Browse earlier event listings to explore the foundation’s activities, topics and community connections over time.",
    alt: "Illustration of community members and volunteers reflecting together with an open scrapbook and learning materials in a green courtyard",
    introduction:
      "Explore published listings whose scheduled end date has passed, with the most recent first. These records preserve event information; they do not by themselves establish attendance or outcomes.",
    emptyTitle: "No past events available yet",
    emptyText:
      "Earlier event listings will appear here as their scheduled dates pass. Visit upcoming events to explore what is next.",
    guideTitle: "Explore the context behind each activity.",
    points: [
      {
        title: "Revisit event details",
        text: "Open a listing to see its published topic, schedule, location and description. Past listings are provided for reference.",
      },
      {
        title: "Follow the wider work",
        text: "Use programme pages and published reports to explore related objectives and available evidence beyond an event listing.",
      },
      {
        title: "Stay involved",
        text: "Ask the team about future sessions or share your interest in volunteering, learning or supporting a similar activity.",
      },
    ],
  },
] as const;
export type EventTopic = (typeof eventPages)[number]["id"];
export const eventLinks: [string, string][] = eventPages.map(
  ({ title, id }) => [title, `/${id}/`],
);

// An ongoing event stays upcoming until its end; a single-date entry uses its start.
export function eventMatchesView(entry: Entry, view: string, now = Date.now()) {
  if (entry.kind !== "event") return false;
  if (view === "All") return true;
  if (view === "Workshops")
    return /\bworkshops?\b/i.test(`${entry.title} ${entry.category}`);
  const end = new Date(entry.data.end || entry.data.start).getTime();
  if (!Number.isFinite(end)) return false;
  return view === "Upcoming Events"
    ? end >= now
    : view === "Past Events" && end < now;
}
