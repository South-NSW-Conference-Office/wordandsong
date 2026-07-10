export type Video = {
  id: string;
  title: string;
  description?: string;
  youtubeId: string;
  category: "worship" | "teaching" | "sermons";
  date: string; // ISO date, newest first
};

// TEMPORARY VISUAL PLACEHOLDERS — real public YouTube videos on rest/Sabbath/worship
// so the site shows varied content while the ministry's own videos are gathered.
// Replace each entry with the ministry's real videos when available.
export const videos: Video[] = [
  {
    id: "sabbatical-intro",
    title: "The Word & Song Sabbatical",
    description: "A glimpse of rest, worship, and community in Koivikko, Finland.",
    youtubeId: "PY1HMHqwLiQ", // the ministry's own promo video
    category: "teaching",
    date: "2026-04-01",
  },
  {
    id: "teaching-sabbath-theme",
    title: "Sabbath: A Biblical Theme",
    description: "Why seventh-day rest weaves from Genesis to Revelation. (BibleProject)",
    youtubeId: "PFTLvkB3JLM", // PLACEHOLDER
    category: "teaching",
    date: "2026-03-15",
  },
  {
    id: "teaching-scripture-read",
    title: "Scripture: Learning to Read",
    description: "Reading the Bible slowly, together. (John Mark Comer)",
    youtubeId: "LtsBcApvCiA", // PLACEHOLDER
    category: "teaching",
    date: "2026-02-20",
  },
  {
    id: "worship-it-is-well",
    title: "It Is Well With My Soul",
    description: "A hymn of deep rest. (Reawaken Hymns)",
    youtubeId: "i4Mo9pkmd98", // PLACEHOLDER
    category: "worship",
    date: "2026-03-01",
  },
  {
    id: "worship-be-still",
    title: "Be Still My Soul",
    description: "Stillness set to song. (Reawaken Hymns)",
    youtubeId: "X8vqewHaeo4", // PLACEHOLDER
    category: "worship",
    date: "2026-01-25",
  },
  {
    id: "worship-abide-with-me",
    title: "Abide With Me",
    description: "An evening hymn of abiding. (Reawaken Hymns)",
    youtubeId: "yPcrmSXTCJs", // PLACEHOLDER
    category: "worship",
    date: "2025-12-10",
  },
  {
    id: "sermon-sabbath-practice",
    title: "The Sabbath Practice: Stop",
    description: "Learning the countercultural act of stopping. (Practicing the Way)",
    youtubeId: "VgyiA7RT-r0", // PLACEHOLDER
    category: "sermons",
    date: "2026-02-01",
  },
  {
    id: "sermon-what-is-sabbath",
    title: "What Is Sabbath?",
    description: "A message on the meaning of the Sabbath rest.",
    youtubeId: "jGIYvfAd7FM", // PLACEHOLDER
    category: "sermons",
    date: "2025-11-10",
  },
];

export const byCategory = (category: Video["category"]) =>
  videos
    .filter((v) => v.category === category)
    .sort((a, b) => b.date.localeCompare(a.date));

export const latestTeaching = (count = 3) => byCategory("teaching").slice(0, count);

// PLACEHOLDER — a real public playlist (It Is Well With My Soul, artist renditions)
// so the embed plays; replace with the ministry's own playlist ID when ready.
export const featuredPlaylist = {
  playlistId: "PLuDQHARz0UqWAKtbbPzBwoYPFPEDSfxMr",
  title: "Songs of Rest",
  description:
    "A gathered playlist of worship for slowing down — Scripture songs, hymns, and quiet praise.",
};
