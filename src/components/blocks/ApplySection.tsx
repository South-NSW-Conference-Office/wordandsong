"use client";

import { useCallback, useEffect, useState } from "react";
import ApplicationForm from "@/components/ApplicationForm";
import { sabbaticalBatches } from "@/content/site";
import type { BatchKey } from "@/lib/types";

/**
 * The Sabbatical application — the Koivikko rooms video, the invitation copy,
 * and the site's own application form. It posts to /api/register; applications
 * land in /dashboard and email the ministry a notification (lib/mailer.ts).
 * This replaced an embedded Google Form.
 *
 * The form stays behind a "Begin Your Application" button so the foot of the
 * home page isn't a wall of fields for a casual visitor. Arriving at #apply
 * (the Sabbatical page's "Apply Now" links) opens it automatically — following
 * that link *is* the request to see the form.
 *
 * Keeps `id="apply"` so `#apply` anchors resolve on whichever page renders it.
 * Rendered at the bottom of the home page and /sabbatical.
 */
export function ApplySection() {
  const [open, setOpen] = useState(false);
  // Which intake the visitor pressed; seeds the form's intake select.
  const [chosen, setChosen] = useState<BatchKey>('fall');

  useEffect(() => {
    const openIfAnchored = () => {
      if (window.location.hash === "#apply") setOpen(true);
    };
    openIfAnchored();
    window.addEventListener("hashchange", openIfAnchored);
    return () => window.removeEventListener("hashchange", openIfAnchored);
  }, []);

  const chosenBatch = sabbaticalBatches.find((b) => b.key === chosen);

  const close = useCallback(() => {
    setOpen(false);
    // Drop the #apply hash on the way out. Leave it and the hash never *changes*
    // on the next "Apply Now" click, so no hashchange fires and the form would
    // refuse to reopen.
    if (window.location.hash === "#apply") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  // Escape closes it, and the page behind is locked so the background doesn't
  // scroll under the dialog on a trackpad or phone.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close]);

  return (
    // Rendered inside the handbook section, which owns the background and the
    // vertical padding — this block only owns its own anchor.
    <div id="apply" className="scroll-mt-24">
      <div className="max-w-5xl mx-auto">

        {/* Video beside the invitation, rather than stacked above it — the two
            together are the pitch, and side by side they fit on one screen with
            the button. The form below returns to a single narrow column. */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-14 items-center mb-12">
          {/* aspect-video reserves the height before the file's metadata loads.
              Without it the element is ~150px tall on first paint and jumps to
              its real height moments later — a layout shift big enough to move
              an in-flight anchor scroll off target. */}
          {/* Full-bleed on a phone: -mx-6 cancels the section's own side
              padding, and the rounded corners come off since there is no longer
              an edge for them to soften. Unchanged from md up. */}
          <div className="-mx-6 md:mx-0 shadow-xl overflow-hidden md:rounded aspect-video">
            <video className="w-full h-full object-cover" autoPlay muted loop playsInline>
              <source
                src="https://s3.ap-southeast-2.wasabisys.com/adventistcommunityservices/wordandsong/koivikko-rooms.mp4"
                type="video/mp4"
              />
            </video>
          </div>

          <div className="text-center">
            <p className="font-serif text-[19px] text-charcoal leading-relaxed mb-8 md:text-[22px]">
              Rediscover what Sabbath was meant to be.
            </p>
            <div className="flex items-center justify-center gap-4 mb-8">
              <span className="block w-10 h-[1px] bg-charcoal/20" />
              <h2 className="font-serif text-2xl md:text-[38px] text-charcoal">
                Reserve Your Place
              </h2>
              <span className="block w-10 h-[1px] bg-charcoal/20" />
            </div>
            {/* The intakes again, in the hero's treatment, so choosing a season
                is what opens the form. Each button toggles: pressing the open
                one closes the form, pressing the other switches intake without
                closing. */}
            <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-charcoal/15">
              {sabbaticalBatches.map((batch) => {
                const isOpen = open && chosen === batch.key;
                return (
                <button
                  key={batch.key}
                  type="button"
                  onClick={() => {
                    if (isOpen) {
                      close();
                    } else {
                      setChosen(batch.key);
                      setOpen(true);
                    }
                  }}
                  aria-expanded={isOpen}
                  aria-controls="apply-form"
                  className="group px-6 py-6 text-center transition-colors hover:bg-charcoal/[0.04]"
                >
                  <span className="block font-sans text-[11px] tracking-[0.25em] uppercase text-gold">
                    {batch.label}
                  </span>
                  {batch.dates && (
                    <span className="block font-serif text-[21px] leading-tight text-charcoal mt-2 md:text-[24px]">
                      {batch.dates}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-2 mt-4 font-sans text-[12px] tracking-[0.2em] uppercase text-charcoal/80 group-hover:text-charcoal">
                    {isOpen ? "Hide" : "Apply"}
                    <span className="border-b border-charcoal/40 w-6 transition-all duration-300 group-hover:w-10 group-hover:border-charcoal" />
                  </span>
                </button>
                );
              })}
            </div>
          </div>
        </div>

      </div>

      {/* The form is a dialog rather than an inline panel: revealing it in the
          flow changed the page height on every open and close, which shifted
          everything below it. An overlay leaves the page untouched. */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Sabbatical application"
        >
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={close}
            aria-hidden="true"
          />

          <div
            id="apply-form"
            className="relative w-full max-w-xl my-auto bg-white shadow-2xl rounded animate-fade-in"
          >
            <div className="flex items-center justify-between px-6 md:px-8 pt-6">
              <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-charcoal/50">
                {chosenBatch?.label ?? "Application"}
                {chosenBatch?.dates ? ` — ${chosenBatch.dates}` : ""}
              </p>
              <button
                type="button"
                onClick={close}
                aria-label="Close the application form"
                className="font-sans text-[11px] tracking-[0.2em] uppercase text-charcoal/60 hover:text-charcoal transition-colors pb-0.5 border-b border-charcoal/20 hover:border-charcoal"
              >
                Close
              </button>
            </div>

            <div className="px-6 md:px-8 pb-6 md:pb-8 pt-5">
              <ApplicationForm batch={chosen} onDone={close} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
