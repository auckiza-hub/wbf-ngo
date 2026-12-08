export const mediaPages = [
  {
    id: "news",
    title: "News",
    headline: "Updates from the work. Connections that matter.",
    summary:
      "Follow news published by the foundation about its activities, community engagement and organisational updates.",
    alt: "Illustration of a community volunteer listening to an organiser and documenting an update in a notebook",
    introduction:
      "Browse published news, search for a topic and open an article to read the full update.",
    emptyTitle: "No news published yet",
    emptyText:
      "News updates will appear here once the foundation publishes them. Explore other media sections or contact the team for information.",
    guideTitle: "Stay connected with the foundation.",
    points: [
      {
        title: "Read the full update",
        text: "Open a story for its complete description, publication date and any supporting information provided with it.",
      },
      {
        title: "Explore the context",
        text: "Visit programme and event pages to understand the activities connected with an update. Check current arrangements before planning to participate.",
      },
      {
        title: "Ask a question",
        text: "For clarification or a media enquiry, contact the foundation and include the title of the update you are referring to.",
      },
    ],
  },
  {
    id: "blog",
    title: "Blogs",
    headline: "Ideas, experiences and room to reflect.",
    summary:
      "Explore articles on learning, community life and the themes that connect the foundation’s work.",
    alt: "Illustration of a woman writing thoughtfully in a journal beside a laptop and plants overlooking a community courtyard",
    introduction:
      "Browse published articles or use search and category filters to find a subject that interests you.",
    emptyTitle: "No blog articles published yet",
    emptyText:
      "Articles will appear here when published by the foundation. Visit News for organisational updates or explore our programme areas.",
    guideTitle: "Take an idea further.",
    points: [
      {
        title: "Explore a perspective",
        text: "Read the full article to understand its context and the ideas it presents. Different topics offer different ways to think about community well-being.",
      },
      {
        title: "Connect with the work",
        text: "Use the foundation’s thematic and programme pages to explore related objectives, practical activities and participation opportunities.",
      },
      {
        title: "Share a relevant idea",
        text: "Contact the team with a topic, question or experience you would like to discuss. Publication and participation arrangements are handled by the foundation.",
      },
    ],
  },
  {
    id: "photos",
    title: "Image Gallery",
    headline: "See the moments. Explore the stories.",
    summary:
      "A visual space for photographs, captions and the context behind the foundation’s published images.",
    alt: "Illustration of a woman photographer respectfully documenting a community arts and learning gathering",
    introduction:
      "Select an image to open a larger preview and read its accompanying description.",
    emptyTitle: "No images published yet",
    emptyText: "Photographs will appear here once published by the foundation.",
    guideTitle: "Look at the story around the image.",
    points: [
      {
        title: "Open the preview",
        text: "Select a gallery image for a larger view, its title and the description supplied with it.",
      },
      {
        title: "Read the caption",
        text: "Captions provide context. Illustrative imagery is identified separately and should not be treated as documentation of a foundation activity.",
      },
      {
        title: "Ask about reuse",
        text: "For publication, media enquiries or permission to reuse an image, contact the team with the image title and intended use.",
      },
    ],
  },
  {
    id: "videos",
    title: "Video Gallery",
    headline: "Stories in motion. Perspectives to explore.",
    summary:
      "Browse videos published by the foundation and follow their source links to watch the full content.",
    alt: "Illustration of a community video storyteller recording an artisan demonstrating a craft with a camera on a tripod",
    introduction:
      "Select a video to read its description, then use “Watch at source” where a viewing link is available.",
    emptyTitle: "Videos will appear here",
    emptyText:
      "Videos will be available here once published by the foundation.",
    guideTitle: "Watch with the context in view.",
    points: [
      {
        title: "Choose a story",
        text: "Browse titles and thumbnails to find a topic, then open its preview to read the accompanying description.",
      },
      {
        title: "Watch at the source",
        text: "Available viewing links open the original video source in a new tab. Playback and caption options depend on that source.",
      },
      {
        title: "Explore films too",
        text: "The Films section keeps publications categorised as films in their own collection, separate from the general video gallery.",
      },
    ],
  },
  {
    id: "films",
    title: "Films",
    headline: "Shared stories. Time to look closer.",
    summary:
      "Explore films published by the foundation, with descriptions and links to their original viewing sources.",
    alt: "Illustration of an intergenerational community gathering for an outdoor film screening in a green courtyard at dusk",
    introduction:
      "Browse publications categorised as films. Open a title for its description and available viewing link.",
    emptyTitle: "Films will appear here",
    emptyText: "Films will be available here once published by the foundation.",
    guideTitle: "Make space for the full story.",
    points: [
      {
        title: "Read the introduction",
        text: "Each published entry provides a title and description to help you understand the film’s subject before viewing.",
      },
      {
        title: "Follow the viewing link",
        text: "Use “Watch at source” when available to open the original publication. Viewing options are provided by the hosting platform.",
      },
      {
        title: "Discuss a screening",
        text: "For screening enquiries, permissions or a conversation about a film, contact the foundation with its title and your intended use.",
      },
    ],
  },
] as const;
export type MediaTopic = (typeof mediaPages)[number]["id"];
export const mediaLinks: [string, string][] = mediaPages.map(
  ({ title, id }) => [title, `/${id}/`],
);
