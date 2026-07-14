"use client";

import { useEffect, useState } from "react";

/**
 * The Sabbatical application — the Koivikko rooms video, the invitation copy,
 * and the embedded Google Form.
 *
 * The form is an 1800px iframe, and this section sits at the foot of three
 * pages. Rendering it eagerly would make every one of those pages load a
 * Google Form nobody asked for, and bury the page footer under a wall of
 * questions. So it stays behind a button and is only mounted once opened —
 * the same trade VideoFacade makes for YouTube players.
 *
 * Arriving at #apply (the Sabbatical page's "Apply Now" button) opens it
 * automatically: following that link *is* the request to see the form.
 *
 * Keeps `id="apply"` so `#apply` anchors resolve on whichever page renders it.
 * Rendered at the bottom of the home page, /sabbatical and /be-restored.
 */
function CollapseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded
      aria-controls="apply-form"
      className="font-sans text-[11px] tracking-[0.2em] uppercase text-charcoal/60 hover:text-charcoal transition-colors pb-0.5 border-b border-charcoal/20 hover:border-charcoal"
    >
      Hide the form
    </button>
  );
}

export function ApplySection() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const openIfAnchored = () => {
      if (window.location.hash === "#apply") setOpen(true);
    };
    openIfAnchored();
    window.addEventListener("hashchange", openIfAnchored);
    return () => window.removeEventListener("hashchange", openIfAnchored);
  }, []);

  const close = () => {
    setOpen(false);
    // Drop the #apply hash on the way out. Leave it and the hash never *changes*
    // on the next "Apply Now" click, so no hashchange fires and the form would
    // refuse to reopen.
    if (window.location.hash === "#apply") {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    document.getElementById("apply")?.scrollIntoView({ block: "start" });
  };

  return (
    <section id="apply" className="bg-cream py-16 md:py-24 px-6 md:px-12 scroll-mt-24">
      <div className="max-w-xl mx-auto">

        {/* Video above form */}
        <div className="mb-10 shadow-xl overflow-hidden rounded">
          <video className="w-full object-cover" autoPlay muted loop playsInline>
            <source
              src="https://s3.ap-southeast-2.wasabisys.com/adventistcommunityservices/wordandsong/koivikko-rooms.mp4"
              type="video/mp4"
            />
          </video>
        </div>

        <p className="font-serif text-[19px] italic text-gray-500 text-center leading-relaxed mb-6">
          The invitation is simple.
        </p>
        <p className="font-serif text-[22px] text-charcoal text-center leading-relaxed mb-8">
          Come away.<br />
          Rest a while.<br />
          Rediscover what Sabbath was meant to be.
        </p>
        <div className="flex items-center justify-center gap-4 mb-10">
          <span className="block w-10 h-[1px] bg-charcoal/20" />
          <h2 className="font-serif text-3xl md:text-[38px] text-charcoal text-center">
            Reserve Your Place
          </h2>
          <span className="block w-10 h-[1px] bg-charcoal/20" />
        </div>
        <p className="font-serif text-gray-500 text-center text-[18px] mb-10">
          Spaces are limited. Applications close May 31, 2026.
        </p>

        {open ? (
          <div className="animate-fade-in">
            <div className="flex justify-end mb-3">
              <CollapseButton onClick={close} />
            </div>

            <div
              id="apply-form"
              className="bg-white border border-gray-200 shadow-xl overflow-hidden"
            >
              <iframe
                src="https://docs.google.com/forms/d/e/1FAIpQLScvrE720Ox1xlkqQ-CqVaJrEc-5lLk-gV2KHbVapKc4iI_RCg/viewform?embedded=true"
                className="w-full"
                height={1800}
                title="Word &amp; Song Sabbatical Application"
              >
                Loading…
              </iframe>
            </div>

            {/* The form is 1800px tall — repeat the control so you don't have to
                scroll all the way back up to close it. */}
            <div className="flex justify-center mt-6">
              <CollapseButton onClick={close} />
            </div>
          </div>
        ) : (
          <div className="text-center">
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-expanded={false}
              aria-controls="apply-form"
              className="inline-block border border-charcoal text-charcoal font-sans text-[12px] tracking-[0.2em] uppercase px-10 py-4 hover:bg-charcoal hover:text-cream transition-colors"
            >
              Begin Your Application
            </button>
            <p className="font-serif italic text-[17px] text-gray-500 mt-5">
              Takes about five minutes.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
