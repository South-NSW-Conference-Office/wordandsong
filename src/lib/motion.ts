"use client";

import { type RefObject, useEffect, useState, useSyncExternalStore } from "react";

const REDUCE = "(prefers-reduced-motion: reduce)";

const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/**
 * Whether something should be moving: what the visitor last chose with its
 * play/pause button, or before they choose, whether their system allows
 * motion. The server cannot read that preference, so it renders as if motion
 * were reduced, and nothing moves before the browser has answered.
 */
export function useMotion() {
  const reduced = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(REDUCE).matches,
    () => true
  );
  const [choice, setChoice] = useState<"play" | "pause" | null>(null);
  const moving = choice === "play" || (choice === null && !reduced);
  return [moving, (play: boolean) => setChoice(play ? "play" : "pause")] as const;
}

/**
 * A muted, looping video that plays on its own unless the visitor prefers
 * reduced motion, with a play/pause toggle that overrides either way.
 *
 * Playback starts from script, never from an `autoPlay` attribute: markup
 * starts before the page can read the motion preference.
 *
 * `lazy` holds the download back (`preload="none"`) until the video is within
 * half a screen of the viewport.
 */
export function useAmbientVideo(ref: RefObject<HTMLVideoElement | null>, { lazy = false } = {}) {
  const [shouldPlay, choose] = useMotion();
  const [near, setNear] = useState(!lazy);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || near) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setNear(true);
      },
      { rootMargin: "50% 0px" }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [ref, near]);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const sync = () => setPlaying(!video.paused);
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    sync();
    return () => {
      video.removeEventListener("play", sync);
      video.removeEventListener("pause", sync);
    };
  }, [ref]);

  useEffect(() => {
    const video = ref.current;
    if (!video || !near) return;
    // A rejected play() (autoplay blocked, or the element unloaded) leaves the
    // button showing "Play", which is the truth.
    if (shouldPlay) void video.play().catch(() => {});
    else video.pause();
  }, [ref, near, shouldPlay]);

  return {
    playing,
    // Before it is near, fetch nothing. After, enough for the first frame,
    // which play() extends to the whole loop.
    preload: near ? "metadata" : "none",
    toggle: () => {
      setNear(true);
      choose(!playing);
    },
  } as const;
}
