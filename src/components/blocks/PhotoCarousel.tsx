"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { retreatGallery } from "@/content/site";
import { useMotion } from "@/lib/motion";
import { PlayPauseButton } from "@/components/ui/PlayPauseButton";

const AUTO_ADVANCE_MS = 5000;
const INTERACTION_PAUSE_MS = 10000;
const SWIPE_THRESHOLD_PX = 50;

/**
 * The photo card in the retreat section. Crossfades rather than slides — the
 * card sits in a column beside the icon row, and a horizontal slide there reads
 * as the page moving. Pauses briefly after any interaction so it doesn't advance
 * out from under someone reading a caption.
 *
 * It advances on its own only for visitors who have not asked for reduced
 * motion, and the play/pause button beside the dots overrides that either way.
 */
export function PhotoCarousel() {
  const [index, setIndex] = useState(0);
  const pausedUntil = useRef(0);
  const touchStartX = useRef<number | null>(null);
  const count = retreatGallery.length;
  const [advancing, setAdvancing] = useMotion();

  const go = (next: number) => {
    pausedUntil.current = performance.now() + INTERACTION_PAUSE_MS;
    setIndex((next + count) % count);
  };

  useEffect(() => {
    if (!advancing) return;
    const id = setInterval(() => {
      if (performance.now() < pausedUntil.current) return;
      setIndex((i) => (i + 1) % count);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(id);
  }, [count, advancing]);

  return (
    // Capped rather than filling the column: below `lg` the grid collapses to a
    // single column, and an uncapped 4/5 card there becomes taller than the
    // viewport.
    <div className="max-w-md mx-auto">
      <div
        className="relative aspect-[4/3] md:aspect-[4/5] bg-white border border-charcoal/15 shadow-xl overflow-hidden rounded"
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchStartX.current;
          if (Math.abs(dx) > SWIPE_THRESHOLD_PX) go(index + (dx < 0 ? 1 : -1));
          touchStartX.current = null;
        }}
      >
        {retreatGallery.map((slide, i) => (
          <div
            key={slide.image}
            className={`absolute inset-0 transition-opacity duration-700 ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden={i !== index}
          >
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              className="object-cover"
              quality={85}
              sizes="(min-width: 1024px) 45vw, 100vw"
              priority={i === 0}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-8 text-white text-center">
              <p className="font-serif text-lg md:text-[28px] font-medium leading-snug">
                {slide.title}
              </p>
              <p className="font-serif italic text-[14px] text-white/85 mt-2 md:text-[16px]">
                {slide.caption}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Dots — gap tightened because each button now carries its own padding */}
      <div className="flex items-center justify-center gap-1 mt-3">
        <PlayPauseButton
          playing={advancing}
          onToggle={() => setAdvancing(!advancing)}
          what="slideshow"
          className="h-11 w-11 flex items-center justify-center text-charcoal/70 hover:text-charcoal"
        />
        {retreatGallery.map((slide, i) => (
          // The button is a 44px-tall touch target with the dot drawn inside
          // it. A bare 6px dot is unhittable on a phone.
          <button
            key={slide.image}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show ${slide.title}`}
            aria-current={i === index}
            className="h-11 px-1 flex items-center justify-center group"
          >
            <span
              className={`block h-[6px] rounded-full transition-all duration-300 ${
                i === index
                  ? "w-6 bg-charcoal/60"
                  : "w-[6px] bg-charcoal/25 group-hover:bg-charcoal/40"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
