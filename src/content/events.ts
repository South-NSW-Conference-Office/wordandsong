export type Event = {
  slug: string;
  title: string;
  dates: string;
  location: string;
  description: string;
  body: string[]; // paragraphs for the event's own page
  registrationUrl?: string;
  registrationLabel?: string;
  image?: string;
};

export const events: Event[] = [
  {
    slug: "sabbatical-2026",
    title: "Word & Song Sabbatical",
    dates: "June 8–18, 2026",
    location: "Koivikko, Finland",
    description:
      "A 10-day retreat to rest, renew and encounter Jesus — worship, Scripture, nature, and unhurried community.",
    body: [
      "Set beside the lakes and forests of Mikkeli, Finland, the Word & Song Sabbatical is ten days of intentional rest: morning Bible study, afternoon nature walks, evening singalongs, plant-based meals, and space simply to be with Jesus.",
      "Applications are open now. Visit the Sabbatical page for the full details, pricing, and handbook.",
    ],
    registrationUrl: "/sabbatical",
    registrationLabel: "Explore the Sabbatical",
    image: "/images/banner.jpeg",
  },
  // PLACEHOLDER EVENTS — replace with real engagements as they are confirmed.
  {
    slug: "sabbath-rest-weekend",
    title: "Sabbath Rest Weekend",
    dates: "To be announced",
    location: "To be announced",
    description:
      "A weekend gathering of worship and teaching on the gift of Sabbath. Details coming soon.",
    body: [
      "We are planning a weekend of shared worship, teaching, and rest — a taste of the Sabbatical experience closer to home.",
      "Dates and location will be announced soon. Join the newsletter to be the first to hear.",
    ],
    image: "/images/banner.jpeg",
  },
  {
    slug: "speaking-engagements",
    title: "Speaking & Worship Visits",
    dates: "By arrangement",
    location: "Your church or event",
    description:
      "Invite Word & Song to share worship and teaching on rest, Sabbath, and the invitation of Jesus.",
    body: [
      "Word & Song regularly visits churches, camps, and conferences to lead worship and share biblical teaching on rest and Sabbath.",
      "If you would like to invite the ministry to your gathering, we would love to hear from you.",
    ],
    registrationUrl: "/contact",
    registrationLabel: "Get in Touch",
    image: "/images/banner.jpeg",
  },
];

export const getEvent = (slug: string) => events.find((e) => e.slug === slug);
