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
  href: string; // must be a real, working link — never "#"
  type: "Guide" | "Reading Plan" | "PDF";
};

// Only resources that actually exist and download. Two placeholder entries
// ("A Simple Guide to Keeping Sabbath", "Rest in the Word — Reading Plan") were
// removed rather than shipped: they looked like downloads but pointed at "#".
export const sabbathResources: SabbathResource[] = [
  {
    title: "Sabbatical Participant Handbook 2026",
    description: "The full handbook for the Word & Song Sabbatical in Koivikko, Finland.",
    href: "/documents/sabbatical-participant-handbook-2026.pdf",
    type: "PDF",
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
