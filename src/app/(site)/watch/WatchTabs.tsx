"use client";

import { useEffect, useRef, useState } from "react";

const TABS = [
  { key: "worship", label: "Worship" },
  { key: "teaching", label: "Teaching" },
  { key: "sermons", label: "Sermons" },
] as const;

const SWIPE_THRESHOLD_PX = 50;

export function WatchTabs({
  worship,
  teaching,
  sermons,
}: {
  worship: React.ReactNode;
  teaching: React.ReactNode;
  sermons: React.ReactNode;
}) {
  const slides = [worship, teaching, sermons];
  const [active, setActive] = useState(0);
  const [height, setHeight] = useState<number>();
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const touchStartX = useRef<number | null>(null);

  // Deep links (/watch#teaching etc.) select the matching tab on load.
  useEffect(() => {
    const idx = TABS.findIndex((t) => `#${t.key}` === window.location.hash);
    if (idx > 0) setActive(idx);
  }, []);

  // Container height follows the active slide so shorter sections
  // don't leave a blank gap (and the change animates).
  useEffect(() => {
    const el = slideRefs.current[active];
    if (!el) return;
    const update = () => setHeight(el.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [active]);

  const goTo = (index: number) => {
    const clamped = Math.max(0, Math.min(TABS.length - 1, index));
    setActive(clamped);
    history.replaceState(null, "", `#${TABS[clamped].key}`);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    goTo(delta < 0 ? active + 1 : active - 1);
  };

  return (
    <>
      {/* Pills */}
      <div className="bg-white border-b border-gray-200 py-4 px-6">
        <nav className="flex items-center justify-center gap-6">
          {TABS.map((tab, i) => (
            <button
              key={tab.key}
              type="button"
              id={tab.key}
              onClick={() => goTo(i)}
              className={`font-sans text-[11px] tracking-[0.2em] uppercase pb-0.5 border-b transition-colors ${
                i === active
                  ? "text-charcoal border-gold"
                  : "text-charcoal/60 border-transparent hover:text-charcoal"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Sliding sections */}
      <div
        className="overflow-hidden transition-[height] duration-700 ease-out"
        style={{ height }}
      >
        <div
          className="flex items-start transition-transform duration-700 ease-[cubic-bezier(0.22,0.61,0.36,1)]"
          style={{ transform: `translateX(-${active * 100}%)` }}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {slides.map((slide, i) => (
            <div
              key={TABS[i].key}
              ref={(el) => {
                slideRefs.current[i] = el;
              }}
              aria-hidden={i !== active}
              className="w-full flex-shrink-0"
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
