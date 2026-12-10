"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Ported from the wordandsong-redesign build's Watch page. Kept co-located
 * with the page rather than moved into components/blocks/ because nothing
 * else uses it.
 */

// The redesign had a third "Sermons" tab. It is dropped here: the category has
// no videos of the ministry's own, so it only ever rendered a "coming soon"
// line. Re-adding it means restoring the entry here, the prop below, and the
// matching slide — TABS and `slides` must stay the same length and order.
const TABS = [
  { key: "worship", label: "Worship" },
  { key: "teaching", label: "Teaching" },
] as const;

const SWIPE_THRESHOLD_PX = 50;

export function WatchTabs({
  worship,
  teaching,
}: {
  worship: React.ReactNode;
  teaching: React.ReactNode;
}) {
  const slides = [worship, teaching];
  const [active, setActive] = useState(0);
  const [height, setHeight] = useState<number>();
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const touchStartX = useRef<number | null>(null);

  // Deep links (/sabbatical#teaching etc.) select the matching tab on load.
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
    return clamped;
  };

  // Arrow keys, Home and End move between tabs, as screen reader users expect
  // of a tablist; only the selected tab is in the Tab order.
  const onTabKeyDown = (e: React.KeyboardEvent) => {
    const targets: Record<string, number> = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: TABS.length - 1 };
    const target = targets[e.key];
    if (target === undefined) return;
    e.preventDefault();
    tabRefs.current[goTo(target)]?.focus();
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
      {/* Pills. Sticky so that once the site header slides away on scroll (see
          Header.tsx — this page only), this bar is what remains pinned at the
          top. z-40 sits under the header's z-50, so on the way back up the
          header lands over it rather than colliding with it. */}
      <div className="sticky top-0 z-40 bg-white border-b border-charcoal/15 py-2.5 px-6">
        <div role="tablist" aria-label="Videos" className="flex items-center justify-center gap-6">
          {TABS.map((tab, i) => (
            <button
              key={tab.key}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={tab.key}
              aria-selected={i === active}
              aria-controls={`${tab.key}-panel`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => goTo(i)}
              onKeyDown={onTabKeyDown}
              className={`font-sans text-[11px] tracking-[0.2em] uppercase pb-0.5 border-b transition-colors ${
                i === active
                  ? "text-charcoal border-gold"
                  : "text-charcoal/60 border-transparent hover:text-charcoal"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sliding sections. The unselected panel is `invisible`, which takes it
          out of the Tab order and the accessibility tree; the visibility
          transition holds that back until the slide has carried it off. */}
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
              id={`${TABS[i].key}-panel`}
              role="tabpanel"
              aria-labelledby={TABS[i].key}
              className={`w-full flex-shrink-0 transition-[visibility] duration-700 ${
                i === active ? "visible" : "invisible"
              }`}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
