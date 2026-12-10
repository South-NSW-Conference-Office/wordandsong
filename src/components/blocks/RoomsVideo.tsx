"use client";

import { useRef } from "react";
import { useAmbientVideo } from "@/lib/motion";
import { PlayPauseButton } from "@/components/ui/PlayPauseButton";

const SRC = "https://s3.ap-southeast-2.wasabisys.com/adventistcommunityservices/wordandsong/koivikko-rooms.mp4";

/**
 * The Koivikko rooms loop beside the application. It sits near the bottom of
 * the page and is 9.6 MB, so it downloads nothing until the visitor scrolls
 * within half a screen of it.
 */
export function RoomsVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { playing, preload, toggle } = useAmbientVideo(videoRef, { lazy: true });

  return (
    <div className="relative w-full h-full">
      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        muted
        loop
        playsInline
        preload={preload}
        aria-label="The guest rooms at Koivikko"
      >
        <source src={SRC} type="video/mp4" />
      </video>
      <PlayPauseButton
        playing={playing}
        onToggle={toggle}
        what="video"
        className="absolute bottom-3 right-3 flex items-center justify-center w-9 h-9 rounded-full bg-white/85 hover:bg-white text-charcoal shadow-lg transition-all hover:scale-105"
      />
    </div>
  );
}
