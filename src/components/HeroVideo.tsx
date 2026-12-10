"use client";

import { useRef, useState } from "react";
import { useAmbientVideo } from "@/lib/motion";
import { PlayPauseButton } from "@/components/ui/PlayPauseButton";

/**
 * The Sabbatical film, playing as a silent background loop under the
 * "Come and see the rest we practise" line on the home page. It stays still
 * for visitors who prefer reduced motion, and either way has a play/pause
 * button.
 *
 * This replaced a YouTube embed of the promo (PY1HMHqwLiQ). The embed needed a
 * wall of player params to strip YouTube's chrome, plus a transparent overlay
 * to swallow hover — because params cannot hide the title bar and watermark
 * that appear on hover, and a stray click would open youtube.com. A plain
 * <video> has no chrome to strip, sets no third-party cookies, and cannot
 * navigate away.
 *
 * It is muted because every browser blocks autoplay with sound — `muted`
 * is not a preference here, it is the only reason the video plays at all.
 * Remove it and the failure is not "plays loudly", it is "never starts", as
 * the play() call is rejected outright.
 *
 * The file does carry a real stereo mix (peak -1.3 dBFS), so the button below
 * lets someone turn it on deliberately. Nothing makes a sound until they ask:
 * this sits mid-page while people are reading, and audio nobody chose is audio
 * they go hunting for the off switch for.
 *
 * The source is a 58s aerial of the lake at sunset, transcoded from a 1.16 GB
 * ProRes master to 960x540 H.264 at 1.2 Mbps (9.6 MB; it was 4.7 Mbps and
 * 36 MB) with the moov atom at the front, so it starts playing before the
 * whole file has arrived. The file name carries its content hash because
 * /videos/ is cached for a year: a new encode needs a new name.
 */
export default function HeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const { playing, toggle } = useAmbientVideo(videoRef);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;

    const next = !video.muted;
    video.muted = next;
    setMuted(next);

    // Unmuting is a user gesture, so sound is allowed — but the loop may have
    // been paused by the browser for being off-screen. Start it again, and
    // ignore a rejection rather than throwing at someone pressing a button.
    if (!next) void video.play().catch(() => {});
  };

  return (
    <div className="relative w-full aspect-video overflow-hidden bg-charcoal">
      {/* No `poster`. It used to be banner.jpeg — the hero's own background —
          so on every refresh the page showed the hero photograph a second time
          and then cut to unrelated aerial footage. A wrong still is worse than
          none; the dark backdrop above covers the moment before the first frame.

          `preload="auto"` matters more than it looks. With "metadata" the
          browser fetched the index and stopped, so nothing buffered until
          playback was attempted — which is what left that image sitting there.
          The file has its moov atom at the front, so the first frame needs a
          few hundred KB, not the whole file. With no `autoPlay`, that frame
          shows until playback starts from script. */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        src="/videos/sabbatical-hero-484a7d37.mp4"
        muted
        loop
        playsInline
        preload="auto"
        aria-label="Aerial view of the lake and forest at Koivikko at sunset"
      />

      <PlayPauseButton
        playing={playing}
        onToggle={toggle}
        what="video"
        className="absolute bottom-3 left-3 md:bottom-4 md:left-4 flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full bg-white/85 hover:bg-white text-charcoal shadow-lg transition-all hover:scale-105"
      />

      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={!muted}
        aria-label={muted ? "Turn on sound" : "Turn off sound"}
        title={muted ? "Turn on sound" : "Turn off sound"}
        className="absolute bottom-3 right-3 md:bottom-4 md:right-4 flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full bg-white/85 hover:bg-white shadow-lg transition-all hover:scale-105"
      >
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 md:w-[18px] md:h-[18px] fill-charcoal"
          aria-hidden="true"
        >
          {/* The speaker cone is common to both states; only the waves or the
              cross beside it change. */}
          <path d="M4 9v6h4l5 4V5L8 9H4z" />
          {muted ? (
            <path
              d="M16.5 9.5l4 4m0-4l-4 4"
              stroke="#1A1A1A"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          ) : (
            <path
              d="M16 8.5a4.5 4.5 0 010 7M18.5 6a8 8 0 010 12"
              stroke="#1A1A1A"
              strokeWidth="1.8"
              strokeLinecap="round"
              fill="none"
            />
          )}
        </svg>
      </button>
    </div>
  );
}
