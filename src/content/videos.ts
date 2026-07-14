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
export const videos: Video[] = [
  {
    id: "sabbatical-intro",
    title: "The Word & Song Sabbatical",
    description: "A glimpse of rest, worship, and community in Koivikko, Finland.",
    youtubeId: "PY1HMHqwLiQ",
    category: "teaching",
    date: "2026-04-01",
  },
];

export const byCategory = (category: Video["category"]) =>
  videos
    .filter((v) => v.category === category)
    .sort((a, b) => b.date.localeCompare(a.date));

export const latestTeaching = (count = 3) => byCategory("teaching").slice(0, count);

// Set this to the ministry's own YouTube playlist to show a Featured Playlist
// section on /watch. While it is null the section is hidden.
export const featuredPlaylist: {
  playlistId: string;
  title: string;
  description: string;
} | null = null;
