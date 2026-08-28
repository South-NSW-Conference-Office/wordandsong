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
      <span className="absolute inset-0 flex items-center justify-center">
        <span
          className={`flex items-center justify-center rounded-full bg-white/90 shadow-lg transition-transform group-hover:scale-110 ${
            size === "lg" ? "w-12 h-12 sm:w-14 sm:h-14" : "w-6 h-6 sm:w-7 sm:h-7"
          }`}
        >
          {/* play triangle */}
          <svg
            viewBox="0 0 24 24"
            className={`ml-px fill-charcoal ${
              size === "lg" ? "w-5 h-5 sm:w-6 sm:h-6" : "w-2.5 h-2.5 sm:w-3 sm:h-3"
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
