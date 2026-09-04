"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * A poster image with our own play button, which swaps in the real YouTube
 * player once clicked.
 *
 * Two reasons this exists. YouTube's embed chrome does not scale below roughly
 * 200px wide — it overflows and clips — and the small players in the Latest
 * Teaching list are narrower than that on phones. It also keeps YouTube's
 * title bar, channel avatar and "Watch on YouTube" button off the page while
 * the video is at rest, so a grid of these reads as the ministry's own work
 * rather than a wall of YouTube furniture. And nothing loads three YouTube
 * players on arrival.
 *
 * Note this only cleans the *resting* state. Once someone presses play the
 * real player takes over and YouTube's branding appears, as its terms require.
 *
 * `size` scales the play button: "sm" suits the narrow list thumbnails, "lg"
 * the full-width cards in a grid, where the small button looks lost.
 */
export function VideoFacade({
  youtubeId,
  title,
  sizes = "(max-width: 640px) 8.5rem, 17rem",
  size = "sm",
  playlistId,
}: {
  youtubeId: string;
  title: string;
  sizes?: string;
  size?: "sm" | "lg";
  /** When set, the poster belongs to `youtubeId` but playing opens the playlist. */
  playlistId?: string;
}) {
  const [playing, setPlaying] = useState(false);

  const embedSrc = playlistId
    ? `https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId}&autoplay=1`
    : `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`;

  if (playing) {
    return (
      <div className="relative w-full aspect-video bg-charcoal rounded overflow-hidden">
        <iframe
          src={embedSrc}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setPlaying(true)}
      aria-label={`Play: ${title}`}
      className="group relative block w-full aspect-video bg-charcoal overflow-hidden rounded"
    >
      <Image
        src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`}
        alt=""
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <span className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/10" />
      {/* Top-right rather than dead centre: the middle of a video still is
          usually the subject's face, and the button sat on it. `items-start
          justify-end` with padding keeps it clear of the rounded corner at
          every size. */}
      <span className="absolute inset-0 flex items-start justify-end p-2 sm:p-3">
        <span
          className={`flex items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform group-hover:scale-110 ${
            size === "lg" ? "w-8 h-8 sm:w-9 sm:h-9" : "w-5 h-5 sm:w-6 sm:h-6"
          }`}
        >
          {/* play triangle */}
          <svg
            viewBox="0 0 24 24"
            className={`ml-px fill-charcoal ${
              size === "lg" ? "w-3.5 h-3.5 sm:w-4 sm:h-4" : "w-2 h-2 sm:w-2.5 sm:h-2.5"
            }`}
            aria-hidden="true"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </span>
    </button>
  );
}
