"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * A poster image with our own play button, which swaps in the real YouTube
 * player once clicked.
 *
 * YouTube's embed chrome (its play button and title bar) does not scale below
 * roughly 200px wide — it overflows and clips. The small players in the Latest
 * Teaching list are narrower than that on phones, so we render a thumbnail
 * instead and only load the iframe on demand. It also means the home page no
 * longer loads three YouTube players on arrival.
 */
export function VideoFacade({
  youtubeId,
  title,
  sizes = "(max-width: 640px) 8.5rem, 17rem",
}: {
  youtubeId: string;
  title: string;
  sizes?: string;
}) {
  const [playing, setPlaying] = useState(false);

  if (playing) {
    return (
      <div className="relative w-full aspect-video bg-charcoal rounded overflow-hidden">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1`}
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
        <span className="flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/90 shadow-lg transition-transform group-hover:scale-110">
          {/* play triangle */}
          <svg
            viewBox="0 0 24 24"
            className="w-2.5 h-2.5 sm:w-3 sm:h-3 ml-px fill-charcoal"
            aria-hidden="true"
          >
            <path d="M8 5v14l11-7z" />
          </svg>
        </span>
      </span>
    </button>
  );
}
