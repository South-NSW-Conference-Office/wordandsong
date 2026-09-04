"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { GhostButton } from "@/components/ui/GhostButton";
import { heroSlides } from "@/content/site";

const AUTO_ADVANCE_MS = 6000;
const INTERACTION_PAUSE_MS = 10000;
const SWIPE_THRESHOLD_PX = 50;

// Clones at both ends make the loop seamless in either direction:
// [clone of last, 1..5, clone of first]. Sliding onto a clone snaps
// invisibly to its real counterpart once the glide finishes.
const N = heroSlides.length;
const slides = [heroSlides[N - 1], ...heroSlides, heroSlides[0]];

export function HeroCarousel() {
  const [index, setIndex] = useState(1); // 1 = first real slide
  const [animate, setAnimate] = useState(true);
  const pausedUntil = useRef(0);
  const touchStartX = useRef<number | null>(null);

  const step = (dir: 1 | -1) => {
    setIndex((i) => {
      const next = i + dir;
      return next < 0 || next > slides.length - 1 ? i : next;
    });
  };

  useEffect(() => {
    const timer = setInterval(() => {
      if (Date.now() < pausedUntil.current) return;
      step(1);
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, []);

  // After gliding onto a clone, snap (without animating) to the real slide.
  const onTransitionEnd = () => {
    if (index === slides.length - 1) {
      setAnimate(false);
      setIndex(1);
    } else if (index === 0) {
      setAnimate(false);
      setIndex(N);
    }
  };

  useEffect(() => {
    if (animate) return;
    const raf = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(raf);
  }, [animate]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    pausedUntil.current = Date.now() + INTERACTION_PAUSE_MS;
    step(delta < 0 ? 1 : -1);
  };

  const activeTheme = (index - 1 + N) % N;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Word & Song"
      className="relative h-[calc(100dvh-4rem)] overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div
        className={`flex h-full ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
          animate ? "transition-transform duration-[900ms]" : "transition-none"
        }`}
        style={{ transform: `translateX(-${index * 100}%)` }}
        onTransitionEnd={onTransitionEnd}
      >
      {slides.map((slide, i) => (
        <div
          key={`${slide.image}-${i}`}
          aria-hidden={(i - 1 + N) % N !== activeTheme}
          className="relative w-full h-full flex-shrink-0"
        >
          <Image
            src={slide.image}
            alt={slide.title}
            fill
            className="object-cover"
            quality={85}
            priority={i === 1}
            loading={i === 1 ? undefined : "eager"}
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/15 to-black/55" />

          {/* Per-slide text — styled after the Reels design reference.
              The text area (not the whole photo) is the tap target, so swipes
              never misfire. Destinations live in src/content/site.ts. */}
          <Link href={slide.href} className="absolute inset-x-0 top-0 px-8 pt-14 text-white block">
            <p className="font-sans text-[11px] tracking-[0.3em] uppercase text-white/80 mb-3">
              {slide.eyebrow}
            </p>
            <h1 className="font-serif text-[39px] leading-[1.08] font-medium drop-shadow-sm md:text-[44px]">
              {slide.title}
            </h1>
            <span className="block w-16 h-px bg-white/60 my-5" />
            <p className="font-sans text-[10px] tracking-[0.35em] uppercase text-white/85">
              Word &amp; Song
            </p>
          </Link>

          <p className="absolute inset-x-0 bottom-56 px-8 font-serif italic text-[17px] leading-relaxed text-white/90 md:text-[19px]">
            {slide.caption}
          </p>
        </div>
      ))}
      </div>

      {/* Per-slide CTA — follows the active slide to its dedicated page */}
      <div className="absolute inset-x-0 bottom-0 z-10 px-8 pb-8">
        <div className="flex flex-col items-stretch">
          <GhostButton
            key={heroSlides[activeTheme].href}
            href={heroSlides[activeTheme].href}
            variant="light"
            className="text-center animate-fade-in"
          >
            {heroSlides[activeTheme].ctaLabel}
          </GhostButton>
        </div>
      </div>
    </section>
  );
}
