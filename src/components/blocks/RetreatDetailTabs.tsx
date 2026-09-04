"use client";

import { useState } from "react";
import { sabbaticalBatches } from "@/content/site";
import { CheckIcon } from "@/components/icons";

/* Local copy of the section's divider so this panel matches the rest. */
function SectionDivider({ text }: { text: string }) {
  return (
    <div className="hidden md:flex items-center justify-center gap-4 mb-10">
      <span className="block w-16 h-[1px] bg-charcoal/20" />
      <span className="font-sans text-xs tracking-[0.25em] uppercase text-charcoal">{text}</span>
      <span className="block w-16 h-[1px] bg-charcoal/20" />
    </div>
  );
}

const TABS = ["Practical Details", "What's Included", "Your Hosts"] as const;

/**
 * The three detail blocks. On a phone they are tabs — stacked, they ran to
 * roughly two screens of scrolling, and most people only want one of the three.
 * From `md` up the tab bar disappears and all three show at once in the
 * original layout, because on a wide screen there is no reason to hide them.
 */
export function RetreatDetailTabs() {
  const [active, setActive] = useState(0);
  // Hidden on mobile unless selected; always visible from md up.
  const panel = (i: number) => (active === i ? "block" : "hidden") + " md:block";

  return (
    <div>
      <div
        role="tablist"
        aria-label="Retreat details"
        className="flex md:hidden border-b border-charcoal/15 mb-6"
      >
        {TABS.map((t, i) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={active === i}
            onClick={() => setActive(i)}
            className={`flex-1 font-sans text-[10px] tracking-[0.12em] uppercase py-3 -mb-px border-b-2 transition-colors ${
              active === i
                ? "border-charcoal text-charcoal"
                : "border-transparent text-charcoal/45"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* min-h holds the box at the tallest panel's height on a phone, so
          switching tabs never resizes the section under your thumb. Cleared
          from md up, where all three render together anyway. */}
      <div className="min-h-[280px] md:min-h-0">
      <div className="max-w-4xl mx-auto md:grid md:grid-cols-2 md:gap-16">
        <div className={panel(0)}>
            <SectionDivider text="Practical Details" />
            <dl className="space-y-3 md:space-y-5">
              {[
                // Read from the same source as the hero's intake cards, so
                // the two can never disagree the way they did before.
                {
                  label: "Intakes",
                  value: sabbaticalBatches
                    .map((b) => `${b.label}: ${b.dates ?? "dates to be confirmed"}`)
                    .join(" · "),
                },
                { label: "Location", value: "Koivikko, Mikkeli, Finland" },
                { label: "Nearest Airport", value: "Helsinki (HEL) — travel details provided after registration" },
                { label: "Group Size", value: "Limited to 40 participants" },
                { label: "Meals", value: "Fully plant-based, prepared on-site" },
              ].map((item) => (
                <div key={item.label} className="grid grid-cols-[96px_1fr] gap-x-3 md:block">
                  <dt className="font-sans text-[10px] md:text-[11px] tracking-[0.15em] md:tracking-[0.2em] uppercase text-charcoal/50 md:mb-0.5 pt-0.5 md:pt-0">{item.label}</dt>
                  <dd className="font-serif text-[14px] text-charcoal md:text-[16px]">{item.value}</dd>
                </div>
              ))}
            </dl>
        </div>

        <div className={panel(1)}>
                        <SectionDivider text="What's Included" />
                        <ul className="space-y-2 md:space-y-2.5 mb-5 md:mb-8">
                          {[
                            "Accommodation for 10 days",
                            "All meals",
                            "Full program (Bible study, worship, evening singing)",
                            "Access to nature and facilities",
                            "Community experience",
                          ].map((f) => (
                            <li key={f} className="flex items-start gap-2 font-serif text-[13px] text-gray-600 md:text-[15px]">
                              <CheckIcon />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                        <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-charcoal/50 mb-3">Not Included</p>
                        <ul className="space-y-2">
                          {[
                            "Flights to Finland",
                            "Personal expenses",
                            "Optional massage treatments",
                          ].map((f) => (
                            <li key={f} className="flex items-start gap-2 font-serif text-[13px] text-gray-400 md:text-[15px]">
                              <span className="mt-0.5">&ndash;</span>
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>

        </div>
      </div>

      <div className={panel(2) + " mt-0 md:mt-20"}>
          <div id="hosts" className="max-w-2xl mx-auto text-center scroll-mt-20">
                      <SectionDivider text="Your Hosts" />
                      <p className="font-serif text-[14px] leading-relaxed text-gray-600 mb-3 md:mb-6 md:text-[17px]">
                        This Sabbatical is hosted by the Word and Song team.
                      </p>
                      <p className="font-serif text-[14px] leading-relaxed text-gray-600 mb-2 md:mb-4 md:text-[17px]">
                        <strong className="text-charcoal font-semibold">Sandra Entermann</strong> will lead evening worship and music.
                      </p>
                      <p className="font-serif text-[14px] leading-relaxed text-gray-600 md:text-[17px]">
                        <strong className="text-charcoal font-semibold">Levi and Braedan</strong> will guide Scripture sessions and spiritual reflection.
                      </p>
                    </div>
      </div>
      </div>
    </div>
  );
}
