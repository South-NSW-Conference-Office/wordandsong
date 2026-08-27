"use client";

import { useEffect, useState } from "react";
import ApplicationForm from "@/components/ApplicationForm";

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
          <div id="apply-form" className="animate-fade-in">
            <div className="flex justify-end mb-3">
              <button
                type="button"
                onClick={close}
                className="font-sans text-[11px] tracking-[0.2em] uppercase text-charcoal/60 hover:text-charcoal transition-colors pb-0.5 border-b border-charcoal/20 hover:border-charcoal"
              >
                Hide the form
              </button>
            </div>
            <div className="bg-white border border-gray-200 shadow-xl rounded p-6 md:p-8">
              <ApplicationForm />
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
