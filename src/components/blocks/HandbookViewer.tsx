"use client";

import { useState, useSyncExternalStore } from "react";
import { handbooks } from "@/content/site";

// Chrome on Android has no PDF viewer, so an embedded PDF there renders as a
// blank frame, and phone browsers that do have one show it a page at a time in
// a box too small to read. Embed only where the browser says it can show PDFs
// inline and the screen is tablet-wide; everywhere else the link alone is the
// handbook.
const WIDE = "(min-width: 768px)";

function subscribeToWidth(onChange: () => void) {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const canEmbedPdf = () => navigator.pdfViewerEnabled && window.matchMedia(WIDE).matches;

/**
 * One button per intake; the PDF only mounts once its button is pressed, and
 * pressing the open one again closes it. Two 70vh embeds stacked down the page
 * would dominate a section most people only skim, and the iframes would fetch
 * both PDFs on load.
 *
 * A handbook with no `file` yet renders a plain "not available" panel. It must
 * never render an empty iframe or an "Open Handbook" link that 404s: on a page
 * whose job is collecting applications, a dead download reads as a broken site.
 */
export function HandbookViewer() {
  const [openKey, setOpenKey] = useState<string | null>(null);
  const current = handbooks.find((h) => h.key === openKey) ?? null;
  const embed = useSyncExternalStore(subscribeToWidth, canEmbedPdf, () => false);

  return (
    <div className="max-w-5xl mx-auto">
      <p className="font-serif text-[15px] leading-relaxed text-charcoal/75 text-center max-w-2xl mx-auto mb-8 md:text-[18px]">
        Preparation details, travel guidance, and what to expect during your
        time in Finland &mdash; one handbook for each intake.
      </p>

      <div className="flex flex-nowrap md:flex-wrap items-center justify-center gap-x-3 md:gap-x-10 gap-y-4">
        {handbooks.map((h) => {
          const isOpen = h.key === openKey;
          return (
            <button
              key={h.key}
              type="button"
              aria-expanded={isOpen}
              aria-controls="handbook-panel"
              onClick={() => setOpenKey(isOpen ? null : h.key)}
              className={`font-sans text-[10px] md:text-[11px] tracking-[0.1em] md:tracking-[0.15em] uppercase whitespace-nowrap px-3 md:px-5 py-3 md:py-2 border transition-colors ${
                isOpen
                  ? "bg-charcoal text-white border-charcoal"
                  : "text-charcoal border-charcoal hover:bg-charcoal hover:text-white"
              }`}
            >
              {isOpen ? `Hide ${h.label}` : h.label}
            </button>
          );
        })}
      </div>

      {current && (
        <div id="handbook-panel" className="mt-10">
          <h3 className="font-serif text-lg md:text-[30px] text-charcoal text-center mb-6">
            {current.title}
          </h3>

          {current.file ? (
            <>
              {embed && (
                <div className="bg-white border border-charcoal/15 shadow-xl overflow-hidden rounded mb-6">
                  <iframe
                    key={current.key}
                    src={`${current.file}#view=FitH`}
                    className="w-full h-[70vh] min-h-[520px]"
                    title={current.title}
                  />
                </div>
              )}
              <div className="text-center">
                <a
                  href={current.file}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block border border-charcoal text-charcoal font-sans text-[12px] tracking-[0.2em] uppercase px-8 py-3 hover:bg-charcoal hover:text-white transition-colors"
                >
                  {embed ? "Open in New Tab" : "Open Handbook"}
                </a>
              </div>
            </>
          ) : (
            <div className="bg-white border border-charcoal/15 rounded px-8 py-20 text-center">
              <p className="font-serif text-[15px] text-charcoal/70 md:text-[19px]">
                This handbook isn&apos;t available yet.
              </p>
              <p className="font-serif text-[14px] italic text-charcoal/65 mt-3 md:text-[17px]">
                It will appear here once it&apos;s ready.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
