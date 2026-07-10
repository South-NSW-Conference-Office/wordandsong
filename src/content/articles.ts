export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
};

// PLACEHOLDER CONTENT — replace with the ministry's real written teaching.
export const articles: Article[] = [
  {
    slug: "sabbath-more-than-a-day",
    title: "Sabbath Is More Than a Day",
    excerpt:
      "God's invitation to stop striving, delight in His presence, and rediscover the life Jesus offers.",
    category: "Written Teaching",
  },
  {
    slug: "come-to-me",
    title: "“Come to Me”",
    excerpt:
      "Jesus still invites weary people. A reflection on Matthew 11:28 and what it means to answer.",
    category: "Reflection",
  },
  {
    slug: "singing-the-word",
    title: "Singing the Word",
    excerpt:
      "How Scripture set to song shapes the heart — and why Word & Song pairs the two.",
    category: "Bible Study",
  },
];

export type SabbathResource = {
  title: string;
  description: string;
  href: string; // PLACEHOLDER — replace with real PDFs/guides
  type: "Guide" | "Reading Plan" | "PDF";
};

export const sabbathResources: SabbathResource[] = [
  {
    title: "Sabbatical Participant Handbook 2026",
    description: "The full handbook for the Word & Song Sabbatical in Koivikko, Finland.",
    href: "/documents/sabbatical-participant-handbook-2026.pdf",
    type: "PDF",
  },
  {
    title: "A Simple Guide to Keeping Sabbath",
    description: "Practical first steps for welcoming a day of rest into your week.",
    href: "#", // PLACEHOLDER
    type: "Guide",
  },
  {
    title: "Rest in the Word — Reading Plan",
    description: "Two weeks of Scripture readings on rest, from Genesis to Revelation.",
    href: "#", // PLACEHOLDER
    type: "Reading Plan",
  },
];

export type Book = {
  title: string;
  author: string;
  blurb: string;
};

// PLACEHOLDER CONTENT — replace with the ministry's recommendations.
export const recommendedReading: Book[] = [
  {
    title: "The Rest of God",
    author: "Mark Buchanan",
    blurb: "Restoring your soul by restoring Sabbath.",
  },
  {
    title: "Sabbath as Resistance",
    author: "Walter Brueggemann",
    blurb: "Saying no to the culture of now.",
  },
  {
    title: "Emotionally Healthy Spirituality",
    author: "Peter Scazzero",
    blurb: "Slowing down to be with Jesus.",
  },
];
