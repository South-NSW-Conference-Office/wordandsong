import { applyFormUrl, sabbaticalBatches } from "@/content/site";

/**
 * The Sabbatical application — the Koivikko rooms video, the invitation copy,
 * and the intake buttons, which hand off to a Google Form in a new tab.
 *
 * The form used to be this site's own: ApplicationForm -> POST /api/register ->
 * lib/store.ts -> /dashboard. That path still compiles but nothing imports it
 * any more. It wrote applications to a JSON file on disk, and a failed write
 * lost them; Google captures responses in a Sheet instead, which is the reason
 * for the switch. Don't wire the in-repo form back up without deciding what
 * durable storage it would write to.
 *
 * A new tab rather than same-tab navigation: the visitor keeps their place in
 * the page they were reading, and the retreat detail is still there when they
 * come back. It is not an embed because Google's frame headers make Forms
 * unreliable inside an iframe.
 *
 * Keeps `id="apply"` so `#apply` anchors resolve on whichever page renders it.
 * Rendered at the bottom of the home page and /sabbatical.
 */
export function ApplySection() {
  return (
    // Rendered inside the handbook section, which owns the background and the
    // vertical padding — this block only owns its own anchor.
    <div id="apply" className="scroll-mt-24">
      <div className="max-w-5xl mx-auto">

        {/* Video beside the invitation, rather than stacked above it — the two
            together are the pitch, and side by side they fit on one screen with
            the button. */}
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
                is what starts the application. Both lead to the same form —
                which intake you want is a question inside it — so the choice
                here is about presentation, not destination. */}
            <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-charcoal/15">
              {sabbaticalBatches.map((batch) => (
                <a
                  key={batch.key}
                  href={applyFormUrl}
                  target="_blank"
                  // noopener keeps the new tab from reaching back into this one
                  // via window.opener; noreferrer stops the referrer header.
                  rel="noopener noreferrer"
                  // The visible label is just "Apply", which on its own doesn't
                  // say which intake or that the tab changes — both matter to a
                  // screen reader arriving at the second identical-looking link.
                  aria-label={`Apply for the ${batch.label} intake — opens the application form in a new tab`}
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
                    Apply
                    <span className="border-b border-charcoal/40 w-6 transition-all duration-300 group-hover:w-10 group-hover:border-charcoal" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
