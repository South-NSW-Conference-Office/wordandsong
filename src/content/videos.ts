export type Video = {
  id: string;
  title: string;
  description?: string;
  youtubeId: string;
  category: "worship" | "teaching" | "sermons";
  date: string; // ISO date, newest first
};

// Only the ministry's own videos belong here. The site previously carried
// third-party videos (BibleProject, Reawaken Hymns, John Mark Comer) as visual
// placeholders — they were removed rather than shipped, because the Watch hub
// presents whatever is in this list as Word & Song's own work.
//
// To add a video: append an entry with its YouTube ID and a category. The
// Worship and Sermons tabs fill in automatically once entries exist.
//
// The ministry's channel is "Word and Song with Sandra Entermann"
// (youtube.com/@SandraEntermann, channel id UC93PH44H9nJwZE8EX-auUaQ). Before
// adding an ID, confirm the channel owns it — its uploads, with real publish
// dates, are listed at:
//   youtube.com/feeds/videos.xml?channel_id=UC93PH44H9nJwZE8EX-auUaQ
// If a video isn't in that feed (or the playlist feed), it isn't ours.
// The Sabbatical promo (PY1HMHqwLiQ) is intentionally NOT listed here. It is a
// promotional video, not teaching, and it already plays as the autoplaying
// HeroVideo on both the home page and /sabbatical. Listing it as "teaching" made
// it lead the Latest Teaching section, ahead of the actual Bible studies.
export const videos: Video[] = [
  // Your Questions Answered — the ministry's Bible study series, taught by Levi
  // Johnson and Braedan Entermann, who also lead the Scripture sessions at the
  // Sabbatical. Dates are the real publish dates from the channel's playlist feed.
  {
    id: "questions-05",
    title: "Your Questions Answered — 05",
    description: "With Alise & Braedan Entermann.",
    youtubeId: "N1-ubqSjhBA",
    category: "teaching",
    date: "2023-05-02",
  },
  {
    id: "questions-04",
    title: "Your Questions Answered — 04",
    description: "With Levi Johnson & Braedan Entermann.",
    youtubeId: "jGW4FTkUBNo",
    category: "teaching",
    date: "2023-04-25",
  },
  {
    id: "questions-03",
    title: "Your Questions Answered — 03",
    description: "With Levi Johnson & Braedan Entermann.",
    youtubeId: "pSGBTkmRjQQ",
    category: "teaching",
    date: "2023-04-18",
  },
  {
    id: "questions-02",
    title: "Your Questions Answered — 02",
    description: "With Levi Johnson & Braedan Entermann.",
    youtubeId: "PaI8-habxqg",
    category: "teaching",
    date: "2023-04-11",
  },
  {
    id: "questions-01",
    title: "Your Questions Answered — 01",
    description: "With Levi Johnson & Braedan Entermann.",
    youtubeId: "WukUIsIW1ag",
    category: "teaching",
    date: "2023-03-28",
  },

  // Sabbath Singalong — the weekly worship gathering. The full run lives in the
  // featured playlist below; these are the most recent episodes.
  //
  // "Life is full of surprises" (1gg_iZmbJr8, 2026-05-18) is deliberately not
  // listed: it has no description and its category can't be determined from the
  // title. Classify it before adding — an uncertain video in "teaching" leads
  // the Latest Teaching section, the same trap the Sabbatical promo fell into.
  {
    id: "singalong-331",
    title: "Sabbath Singalong #331",
    description: "Jana, Sanja, Ben & Marleta — with James, Luke, Olivia, Leonie & Tahliana.",
    youtubeId: "rQCpFHKF-Ho",
    category: "worship",
    date: "2026-08-21",
  },
  {
    id: "singalong-330",
    title: "Sabbath Singalong #330",
    description: "Sandra Entermann, Kylie Parmenter-Kelly, Loren Justins & Kristie Sipec.",
    youtubeId: "7FYbveSHI3s",
    category: "worship",
    date: "2026-08-14",
  },
  {
    id: "singalong-329",
    title: "Sabbath Singalong #329",
    description: "Sandra Entermann, JP Martinez, Annalise Cherry & Calum Entermann.",
    youtubeId: "uVS5z6gM5XM",
    category: "worship",
    date: "2026-08-07",
  },
  {
    id: "singalong-328",
    title: "Sabbath Singalong #328",
    description: "Dr Narko Tutuo & Dean Banks.",
    youtubeId: "7pglOqEX9hw",
    category: "worship",
    date: "2026-07-31",
  },
  {
    id: "singalong-327",
    title: "Sabbath Singalong #327",
    description: "Ozbane Mene, Sandra Entermann, Juliet, Cyrus, Lucas Ah Kuoi & Jeremy Ropati.",
    youtubeId: "CC7VlSP4EEU",
    category: "worship",
    date: "2026-07-24",
  },
  {
    id: "singalong-326",
    title: "Sabbath Singalong #326",
    description: "Vic Salomon, Jeremy Ropati, Ellen Stojkovic, Sandra & Marjorie Entermann.",
    youtubeId: "0ChLeD_2t5I",
    category: "worship",
    date: "2026-07-17",
  },
  {
    id: "singalong-325",
    title: "Sabbath Singalong #325",
    description: "Maxine, Juliet, Jessie, Laisa, Avasou, Ma'a, Pam, Mia, Tino, Tavita & Joshua.",
    youtubeId: "xu17Qfa6nW8",
    category: "worship",
    date: "2026-07-10",
  },
  {
    id: "singalong-324",
    title: "Sabbath Singalong #324",
    description: "Dr Narko Tutuo, Linus Wee & Karyne Wee.",
    youtubeId: "lGm6_yTMBBc",
    category: "worship",
    date: "2026-07-03",
  },
  {
    id: "atone-trio-concert",
    title: "ATONE Trio in Concert",
    description: "Hymns reimagined — Phoebe Vidačak, Calum Entermann & Elliot Kozary.",
    youtubeId: "mwMLW7KdH9k",
    category: "worship",
    date: "2026-07-02",
  },
  {
    id: "singalong-323",
    title: "Sabbath Singalong #323",
    description: "Marj, Alan, Lizzy, Isabella, Elijah, Abel, Kezia, Sandra & Gary Entermann.",
    youtubeId: "g7LCVkUhNwM",
    category: "worship",
    date: "2026-06-26",
  },
  {
    id: "singalong-322",
    title: "Sabbath Singalong #322",
    description: "Marjorie & Sandra Entermann.",
    youtubeId: "H7K29hbSh_8",
    category: "worship",
    date: "2026-06-19",
  },
  {
    id: "singalong-321",
    title: "Sabbath Singalong #321 — from Finland",
    description:
      "Sung from Koivikko, where the Sabbatical is held — Braedan Entermann, Sanja Kitevski & Sandra Entermann.",
    youtubeId: "4npQKo8orZc",
    category: "worship",
    date: "2026-06-12",
  },
];

export const byCategory = (category: Video["category"]) =>
  videos
    .filter((v) => v.category === category)
    .sort((a, b) => b.date.localeCompare(a.date));

export const latestTeaching = (count = 3) => byCategory("teaching").slice(0, count);

// The ministry's own playlist, shown as the Featured Playlist on /watch.
// (Set to null to hide that section again.)
export const featuredPlaylist: {
  playlistId: string;
  title: string;
  description: string;
} | null = {
  playlistId: "PLWTgX-F3t56WMzWdg0kgNcjMgqYAebzcW",
  title: "Sabbath Singalong",
  description:
    "The weekly worship gathering — sung together every Sabbath since 2020, and now past three hundred episodes. Bring your voice.",
};
