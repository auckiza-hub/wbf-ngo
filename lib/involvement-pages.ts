export const involvementPages = [
  {
    id: "careers",
    title: "Career",
    headline: "Bring your skills. Work with purpose.",
    summary:
      "Explore roles published by Well Being Foundation and find opportunities connected to people, communities and shared purpose.",
    alt: "Illustration of a diverse nonprofit team collaborating with notebooks and a laptop in a community workspace",
    introduction:
      "Browse published roles and open a listing for its responsibilities, location and application information. Confirm current availability with the team.",
    emptyTitle: "No career opportunities published yet",
    emptyText:
      "Roles will appear here when published by the foundation. You can explore volunteering and learning opportunities or contact the team about your interests.",
    guideTitle: "Find the right fit for your experience.",
    points: [
      {
        title: "Read the role",
        text: "Review the responsibilities, location, employment type and any requirements listed. Each opportunity has its own scope.",
      },
      {
        title: "Prepare your application",
        text: "Explain the experience and skills relevant to the role. Follow the application instructions provided on the opportunity page.",
      },
      {
        title: "Confirm the details",
        text: "Ask the team about current availability, selection steps or information not covered in the listing before making plans.",
      },
    ],
  },
  {
    id: "internships",
    title: "Internship",
    headline: "Learn with purpose. Grow through action.",
    summary:
      "Express your interest in practical learning and contributing your time and skills to the foundation’s work.",
    alt: "Illustration of two young adult interns learning with a woman mentor, a laptop and an open notebook",
    introduction:
      "Share your interests, existing skills and availability through the internship application. The team can discuss suitable opportunities and the expectations of a possible placement.",
    emptyTitle: "Internship opportunities",
    emptyText:
      "Contact the foundation to discuss current internship opportunities.",
    guideTitle: "Start with a clear learning goal.",
    points: [
      {
        title: "Share what interests you",
        text: "Describe the programme areas you would like to explore, your skills and any relevant study or experience.",
      },
      {
        title: "Discuss practical arrangements",
        text: "Confirm availability, duration, location, supervision and any placement requirements with the team. Arrangements depend on the opportunity.",
      },
      {
        title: "Apply through your account",
        text: "Sign in and verify your email to complete the application. Include your availability and motivation so the foundation can understand your interest.",
      },
    ],
  },
  {
    id: "apprenticeship",
    title: "Apprenticeship",
    headline: "Learn through practice. Build your capabilities.",
    summary:
      "Register your interest in practical learning with the foundation and discuss opportunities suited to your goals.",
    alt: "Illustration of an adult learner receiving hands-on guidance from an experienced mentor at a craft workbench",
    introduction:
      "Apprenticeship enquiries begin with your learning interests and existing experience. Contact the team to understand current opportunities, requirements and next steps.",
    emptyTitle: "Apprenticeship enquiries",
    emptyText:
      "Contact the foundation to discuss practical learning opportunities.",
    guideTitle: "Discuss a learning pathway that fits.",
    points: [
      {
        title: "Identify your learning goals",
        text: "Share the practical skills you want to develop and any experience gained through work, education or informal learning.",
      },
      {
        title: "Confirm the opportunity",
        text: "Ask about eligibility, duration, location, supervision and any assessment arrangements. Confirm terms directly with the team before joining.",
      },
      {
        title: "Register or use your account",
        text: "New applicants can select Apprenticeship when registering. Existing account holders can contact the foundation to discuss their interest without creating another account.",
      },
    ],
  },
  {
    id: "become-a-volunteer",
    title: "Volunteer",
    headline: "Your time and skills can make a difference.",
    summary:
      "Share your interests and availability, and explore how you can contribute to community-focused work with the foundation.",
    alt: "Illustration of adult volunteers preparing books and learning materials for a welcoming community activity",
    introduction:
      "Use the application below to tell the team about your skills, interests and availability. Sign in to save your progress and track your application.",
    emptyTitle: "Volunteer with the foundation",
    emptyText: "Share your interest through the volunteer application.",
    guideTitle: "Make your contribution meaningful.",
    points: [
      {
        title: "Choose your interests",
        text: "Tell the foundation which areas of work matter to you and how your experience or skills could contribute.",
      },
      {
        title: "Be clear about availability",
        text: "Share the time you can offer, your location and preferred mode of participation. Discuss suitable roles and arrangements with the team.",
      },
      {
        title: "Review before submitting",
        text: "Check your details, explain your motivation and provide consent before sending your application. The team will review the information you share.",
      },
    ],
  },
  {
    id: "fellowship",
    title: "Fellowship",
    headline: "Fellowship",
    summary: "Explore fellowship opportunities with Well Being Foundation.",
    alt: "Illustration of young adult learners working with a mentor in a community workspace",
    introduction: "Contact the foundation to discuss fellowship opportunities, your interests and how you would like to contribute. The team can share current availability and programme details.",
    emptyTitle: "Fellowship enquiries",
    emptyText: "Connect with the team for information about available opportunities.",
    guideTitle: "Start a conversation about your next step.",
    points: [
      { title: "Share your interests", text: "Tell us about your background, experience and the community issues you would like to work on." },
      { title: "Explore the opportunity", text: "Ask the team about eligibility, duration, location, mentorship and any financial support associated with an available fellowship." },
      { title: "Confirm how to apply", text: "Request the application process and deadlines directly from the foundation before submitting an application." },
    ],
  },
  {
    id: "rfps-and-announcements",
    title: "RFPs and Announcements",
    headline: "Open notices. Clear next steps.",
    summary:
      "Browse requests for proposals, notices and announcements published by the foundation.",
    alt: "Illustration of nonprofit coordinators reviewing blank proposal folders and a notebook in a sunlit office",
    introduction:
      "Open a notice to read its full scope and any published eligibility, submission instructions or deadlines. Check the details of each notice before responding.",
    emptyTitle: "No RFPs or announcements published yet",
    emptyText:
      "Requests for proposals and announcements will appear here once published. Contact the foundation if you are looking for a particular notice.",
    guideTitle: "Respond to the right information.",
    points: [
      {
        title: "Read the complete notice",
        text: "Review the stated purpose, scope and requirements. A listing summary does not replace the instructions in the full announcement.",
      },
      {
        title: "Check dates & instructions",
        text: "Confirm any deadline, submission channel and required documents. Published notices can remain available after their response period has ended.",
      },
      {
        title: "Clarify before responding",
        text: "Use the contact details in the notice or ask the foundation about missing information. Include the notice title or reference in your enquiry.",
      },
    ],
  },
] as const;
export type InvolvementTopic = (typeof involvementPages)[number]["id"];
export const involvementLinks: [string, string][] = involvementPages.map(
  ({ title, id }) => [title, `/${id}/`],
);
involvementLinks.push(["Appointment", "/appointment/"]);
