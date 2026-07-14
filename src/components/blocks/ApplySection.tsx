/**
 * The Sabbatical application — the Koivikko rooms video, the invitation copy,
 * and the embedded Google Form.
 *
 * Keeps `id="apply"` so `#apply` anchors resolve on whichever page renders it.
 * Rendered at the bottom of the home page and /be-restored.
 */
export function ApplySection() {
  return (
    <section id="apply" className="bg-cream py-16 md:py-24 px-6 md:px-12 scroll-mt-24">
      <div className="max-w-xl mx-auto">

        {/* Video above form */}
        <div className="mb-10 shadow-xl overflow-hidden">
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

        <div className="bg-white border border-gray-200 shadow-xl overflow-hidden">
          <iframe
            src="https://docs.google.com/forms/d/e/1FAIpQLScvrE720Ox1xlkqQ-CqVaJrEc-5lLk-gV2KHbVapKc4iI_RCg/viewform?embedded=true"
            className="w-full"
            height={1800}
            title="Word &amp; Song Sabbatical Application"
          >
            Loading…
          </iframe>
        </div>
      </div>
    </section>
  );
}
