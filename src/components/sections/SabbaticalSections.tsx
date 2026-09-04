import { ApplySection } from "@/components/blocks/ApplySection";
import { PhotoCarousel } from "@/components/blocks/PhotoCarousel";
import { HandbookViewer } from "@/components/blocks/HandbookViewer";
import { RetreatDetailTabs } from "@/components/blocks/RetreatDetailTabs";

/* Extracted from the /sabbatical page so the one-page home and the
   standalone route render the identical body. Its own hero stays on the
   route; everything below the hero lives here. */

function BookIcon() {
  return (
    <svg viewBox="0 0 56 56" className="w-6 h-6 md:w-8 md:h-8 shrink-0" fill="none" stroke="#4a5a3a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {/* Open book with spine and pages */}
      <path d="M28 44V16" />
      <path d="M28 16 C20 14 12 15 8 17 L8 44 C12 42 20 41 28 44Z" />
      <path d="M28 16 C36 14 44 15 48 17 L48 44 C44 42 36 41 28 44Z" />
      {/* Page lines left */}
      <path d="M13 22 C17 21 22 21 26 22" strokeWidth="1" opacity="0.6"/>
      <path d="M13 27 C17 26 22 26 26 27" strokeWidth="1" opacity="0.6"/>
      <path d="M13 32 C17 31 22 31 26 32" strokeWidth="1" opacity="0.6"/>
      {/* Page lines right */}
      <path d="M30 22 C34 21 39 21 43 22" strokeWidth="1" opacity="0.6"/>
      <path d="M30 27 C34 26 39 26 43 27" strokeWidth="1" opacity="0.6"/>
      <path d="M30 32 C34 31 39 31 43 32" strokeWidth="1" opacity="0.6"/>
      {/* Ribbon bookmark */}
      <path d="M22 14 L22 10 L25 12 L28 10 L28 14" strokeWidth="1.2"/>
    </svg>
  );
}

function TreesIcon() {
  return (
    <svg viewBox="0 0 56 56" className="w-6 h-6 md:w-8 md:h-8 shrink-0" fill="none" stroke="#4a5a3a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {/* Tall centre tree */}
      <line x1="28" y1="46" x2="28" y2="28" />
      <polygon points="28,10 18,28 38,28" />
      <polygon points="28,18 19,32 37,32" strokeWidth="0" fill="#4a5a3a" fillOpacity="0.08"/>
      {/* Left smaller tree */}
      <line x1="14" y1="46" x2="14" y2="34" />
      <polygon points="14,20 7,34 21,34" />
      {/* Right smaller tree */}
      <line x1="42" y1="46" x2="42" y2="34" />
      <polygon points="42,20 35,34 49,34" />
      {/* Ground line */}
      <path d="M6 46 Q28 44 50 46" strokeWidth="1" opacity="0.5"/>
      {/* Stars / sparkles */}
      <circle cx="8" cy="18" r="1.2" fill="#4a5a3a" stroke="none"/>
      <circle cx="48" cy="14" r="1" fill="#4a5a3a" stroke="none"/>
      <path d="M5 24 L6 22 L7 24 L5 24" fill="#4a5a3a" stroke="none"/>
    </svg>
  );
}

function MusicIcon() {
  return (
    <svg viewBox="0 0 56 56" className="w-6 h-6 md:w-8 md:h-8 shrink-0" fill="none" stroke="#4a5a3a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {/* Staff lines */}
      <path d="M10 24 H46" strokeWidth="0.8" opacity="0.4"/>
      <path d="M10 28 H46" strokeWidth="0.8" opacity="0.4"/>
      <path d="M10 32 H46" strokeWidth="0.8" opacity="0.4"/>
      <path d="M10 36 H46" strokeWidth="0.8" opacity="0.4"/>
      <path d="M10 40 H46" strokeWidth="0.8" opacity="0.4"/>
      {/* Treble clef suggestion */}
      <path d="M18 44 C14 40 13 34 16 30 C19 26 21 30 18 34 C15 38 18 46 22 44 C26 42 26 34 22 18 C20 12 14 10 14 16" strokeWidth="1.6"/>
      {/* Quarter note */}
      <line x1="36" y1="22" x2="36" y2="38" strokeWidth="1.6"/>
      <ellipse cx="33" cy="38" rx="4" ry="2.8" transform="rotate(-15 33 38)" />
      {/* Eighth note flag */}
      <path d="M36 22 C42 26 42 32 38 34" strokeWidth="1.4"/>
    </svg>
  );
}

function WheatIcon() {
  return (
    <svg viewBox="0 0 56 56" className="w-6 h-6 md:w-8 md:h-8 shrink-0" fill="none" stroke="#4a5a3a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {/* Main stem */}
      <path d="M28 48 L28 12" />
      {/* Wheat head top */}
      <ellipse cx="28" cy="11" rx="4" ry="6" strokeWidth="1.2"/>
      <path d="M26 8 L24 6" strokeWidth="1"/><path d="M28 7 L28 5" strokeWidth="1"/><path d="M30 8 L32 6" strokeWidth="1"/>
      {/* Left grains */}
      <path d="M28 20 C22 18 18 20 17 23 C20 19 24 19 28 20"/>
      <path d="M28 27 C21 25 17 27 16 30 C19 26 23 25 28 27"/>
      <path d="M28 34 C22 32 18 34 17 37 C20 33 24 32 28 34"/>
      {/* Right grains */}
      <path d="M28 20 C34 18 38 20 39 23 C36 19 32 19 28 20"/>
      <path d="M28 27 C35 25 39 27 40 30 C37 26 33 25 28 27"/>
      <path d="M28 34 C34 32 38 34 39 37 C36 33 32 32 28 34"/>
      {/* Small leaf at base */}
      <path d="M28 42 C24 40 22 42 23 44 C25 41 27 41 28 42"/>
    </svg>
  );
}

function HandsIcon() {
  return (
    <svg viewBox="0 0 56 56" className="w-6 h-6 md:w-8 md:h-8 shrink-0" fill="none" stroke="#4a5a3a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {/* Left hand */}
      <path d="M10 40 C10 34 13 28 18 24 L18 18 C18 16.5 19 16 20 16 C21 16 22 16.5 22 18 L22 28"/>
      <path d="M22 24 L22 16 C22 14.5 23 14 24 14 C25 14 26 14.5 26 16 L26 24"/>
      <path d="M26 22 L26 16 C26 14.5 27 14 28 14 C29 14 30 14.5 30 16 L30 24"/>
      <path d="M30 24 L30 18 C30 16.5 31 16 32 16 C33 16 34 17 34 18.5 L34 30 C34 36 30 42 22 44 C16 44 10 40 10 40Z"/>
      {/* Sparkle / lotus above */}
      <path d="M28 8 L28 6" strokeWidth="1.2"/>
      <path d="M28 8 C26 6 23 6 23 8 C23 10 26 11 28 8Z" strokeWidth="1.1"/>
      <path d="M28 8 C30 6 33 6 33 8 C33 10 30 11 28 8Z" strokeWidth="1.1"/>
      <path d="M28 8 C27 5 28 3 28 3 C28 3 29 5 28 8Z" strokeWidth="1.1"/>
      <circle cx="28" cy="9" r="1.2" fill="#4a5a3a" stroke="none"/>
    </svg>
  );
}

/* ─── Decorative Divider ─── */

function SectionDivider({ text, light = false }: { text: string; light?: boolean }) {
  const lineColor = light ? "bg-white/40" : "bg-charcoal/20";
  const textColor = light ? "text-white" : "text-charcoal";
  return (
    <div className="flex items-center justify-center gap-4 mb-10">
      <span className={`block w-16 h-[1px] ${lineColor}`} />
      <span className={`font-sans text-xs tracking-[0.25em] uppercase ${textColor}`}>{text}</span>
      <span className={`block w-16 h-[1px] ${lineColor}`} />
    </div>
  );
}

/* ─── Main Page ─── */

export function SabbaticalSections() {
  return (
    <>
      <section id="retreat" className="bg-cream pt-12 md:pt-28 pb-12 md:pb-24 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 items-start">

          {/* Left Column — description, icons */}
          <div className="text-center pt-0 md:pt-14">
            <p className="font-serif text-[15px] leading-relaxed text-gray-600 mb-6 max-w-xl mx-auto md:text-[19px]">
              Step away from the noise and rediscover true rest in Christ. Ten days of God&apos;s Word, nature, worship, and deep renewal.
            </p>

            {/* Icons Row — five abreast from `md` up.
                This sits in the left half of a two-column grid, so the row only
                has ~528px to work with, not the page width: five 150px items
                needed 814px and wrapped to 3 + 2, with the second row centring
                itself out of line with the columns above. The widths below are
                sized to the column that actually contains them. */}
            <div className="flex flex-wrap justify-center gap-x-3 md:gap-x-2 gap-y-5 md:gap-y-8 mt-6 md:mt-10 max-w-4xl mx-auto">
              {[
                { icon: <BookIcon />, label: "Bible Study", desc: "Unhurried, thoughtful time in Scripture" },
                { icon: <TreesIcon />, label: "Nature Walks", desc: "Forests, lakes, and space to breathe" },
                { icon: <MusicIcon />, label: "Evening Singalongs", desc: "Worship together, not through a screen" },
                { icon: <WheatIcon />, label: "Plant-Based Meals", desc: "Nourishing, simple, prepared with care" },
                { icon: <HandsIcon />, label: "Massage & Rest", desc: "Optional treatments and true stillness" },
              ].map((item) => (
                <div key={item.label} className="w-[94px] md:w-[98px] flex flex-col items-center text-center">
                  {item.icon}
                  <span className="font-sans text-[10px] md:text-[11px] tracking-[0.1em] md:tracking-[0.15em] uppercase mt-2 md:mt-3 text-charcoal/70 text-balance">
                    {item.label}
                  </span>
                  <span className="font-serif text-[11px] md:text-[12px] text-gray-500 mt-1.5 md:mt-2 leading-snug text-balance">
                    {item.desc}
                  </span>
                </div>
              ))}
            </div>

            <a
              href="#apply"
              // Smaller on a phone, but py-3 is kept so the tap target stays a
              // comfortable height — this is the section's primary action.
              className="inline-block mt-8 md:mt-10 border border-charcoal text-charcoal font-sans text-[10px] md:text-[12px] tracking-[0.15em] md:tracking-[0.2em] uppercase px-6 md:px-8 py-3 hover:bg-charcoal hover:text-white transition-colors"
            >
              Apply Now
            </a>
          </div>

          {/* Right Column — photo carousel, one slide per thing the retreat includes */}
          <div className="mt-8 lg:mt-0 relative z-20">
            <PhotoCarousel />
          </div>

        </div>
      </section>
      {/* ═══════════════ THE RETREAT — who it's for, the daily rhythm, the
           practical detail and the hosts, folded into one section. They were
           four full-bleed sections at py-24 apiece, which was mostly padding;
           as one section the same content reads as a single answer to "what
           actually is this". The old ids are kept on the sub-blocks so any
           existing #who / #rhythm / #hosts links still resolve. ═══════════ */}
      <section id="details" className="bg-white py-16 md:py-24 px-6 md:px-12">
        <div className="max-w-5xl mx-auto space-y-10 md:space-y-20">

          {/* Who this is for */}
          <div id="who" className="max-w-2xl mx-auto text-center scroll-mt-20">
            <SectionDivider text="Who This Is For" />
            <p className="font-serif text-[15px] leading-normal text-gray-500 italic mb-10 md:text-[19px]">
              For people carrying full lives &mdash;<br />
              responsibility, work, ministry, family &mdash;<br />
              and sensing the invitation to slow down.
            </p>
            <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-charcoal/50 mb-6">It&apos;s especially suited for</p>
            {/* max-w-md, not sm: the longest item ("Couples wanting to
                reconnect with God and each other") wraps at sm. Left to wrap
                rather than forced nowrap, which would overflow on a phone. */}
            <ul className="space-y-3 text-left max-w-md mx-auto">
              {[
                "Couples wanting to reconnect with God and each other",
                "Professionals needing space to recalibrate",
                "Ministry leaders seeking renewal",
                "Retirees longing for meaningful community",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 font-serif text-[14px] text-gray-600 md:text-[17px]">
                  <span className="text-forest mt-0.5">&mdash;</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Daily rhythm — kept on forest, but as an inset panel rather than a
              full-bleed band, so the section stays one block while the green
              still marks this out as the heart of it. */}
          <div id="rhythm" className="bg-forest rounded px-6 py-12 md:px-14 md:py-16 scroll-mt-20">
            <div className="flex items-center justify-center gap-4 mb-10">
              <span className="block w-16 h-[1px] bg-white/30" />
              <h2 className="font-serif text-xl md:text-[38px] text-white text-center">Daily Rhythm</h2>
              <span className="block w-16 h-[1px] bg-white/30" />
            </div>

            <div className="max-w-2xl mx-auto text-center mb-14">
              <p className="font-serif text-[17px] text-gold italic mb-6 md:text-[22px]">This is not a conference.</p>
              <p className="font-serif text-white text-[16px] leading-relaxed font-medium md:text-[20px]">
                You won&apos;t just learn about Sabbath.<br />
                You&apos;ll experience it.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
              {[
                { title: "Morning", desc: "Scripture & prayer with gentle worship" },
                { title: "Afternoon", desc: "Rest, nature walks, optional massage" },
                { title: "Evening", desc: "Dinner together, singalong & reflection" },
              ].map((period) => (
                <div key={period.title}>
                  <h3 className="font-serif italic text-lg text-gold mb-3 md:text-2xl">{period.title}</h3>
                  <p className="font-serif text-white/80 text-[15px] leading-relaxed md:text-[18px]">{period.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Practical detail, what's included and hosts — tabs on a phone,
              all three visible from md up. */}
          <RetreatDetailTabs />

        </div>
      </section>

      {/* ═══════════════ HANDBOOK + APPLICATION ═══════════════
           One section, not two: they were both cream with py-24 apiece, so the
           only thing dividing them was a double gap. Reading the handbook and
           applying are the same step of the decision, so they share a block.
           `#handbook` and `#apply` both still resolve. ═══════════════════ */}
      <section id="handbook" className="bg-cream py-16 md:py-24 px-6 md:px-12">
        <div className="max-w-5xl mx-auto">
          <div className="text-center max-w-2xl mx-auto">
            <SectionDivider text="Participant Handbook" />
          </div>
          <HandbookViewer />

          <div className="mt-20 md:mt-24">
            <ApplySection />
          </div>
        </div>
      </section>
    </>
  );
}
