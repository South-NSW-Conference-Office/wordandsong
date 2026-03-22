import Image from "next/image";

/* ─── SVG Icon Components ─── */


function BookIcon() {
  return (
    <svg width="52" height="52" viewBox="0 0 56 56" fill="none" stroke="#4a5a3a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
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
    <svg width="52" height="52" viewBox="0 0 56 56" fill="none" stroke="#4a5a3a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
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
    <svg width="52" height="52" viewBox="0 0 56 56" fill="none" stroke="#4a5a3a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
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
    <svg width="52" height="52" viewBox="0 0 56 56" fill="none" stroke="#4a5a3a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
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
    <svg width="52" height="52" viewBox="0 0 56 56" fill="none" stroke="#4a5a3a" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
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

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path d="M3 8l3.5 3.5L13 5" stroke="#4a7a4a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ─── Decorative Divider ─── */

function LineDivider() {
  return (
    <div className="flex items-center justify-center gap-2 my-4">
      <span className="block w-8 h-[1px] bg-gold" />
      <span className="block w-8 h-[1px] bg-gold" />
      <span className="block w-8 h-[1px] bg-gold" />
    </div>
  );
}

function SectionDivider({ text, light = false }: { text: string; light?: boolean }) { // eslint-disable-line @typescript-eslint/no-unused-vars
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

export default function Home() {
  return (
    <main className="font-serif">
      {/* ═══════════════ HERO SECTION ═══════════════ */}
      <section id="hero" className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <Image
          src="/images/banner.jpeg"
          alt="Finnish lake at dawn"
          fill
          className="object-cover object-center"
          priority
          quality={90}
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/40" />

        {/* Navigation */}
        <nav className="absolute top-0 left-0 right-0 flex items-center justify-between px-8 md:px-12 py-8 z-10">
          <Image src="/images/logo.png" alt="Word & Song Sabbatical" width={220} height={147} className="w-36 md:w-52 object-contain" priority />
          <a
            href="#"
            className="hidden sm:inline-block border border-white/60 text-white font-sans text-[11px] tracking-[0.2em] uppercase px-5 py-2.5 hover:bg-white/10 transition-colors"
          >
            &mdash; Back to Main Site
          </a>
        </nav>

        {/* Hero Content */}
        <div className="relative z-10 text-center text-white px-4 max-w-3xl">
          <Image
            src="/images/logo.png"
            alt="Word & Song Sabbatical"
            width={580}
            height={159}
            className="w-64 sm:w-80 md:w-[480px] object-contain mx-auto mb-5"
            priority
          />
          <p className="font-serif text-base sm:text-lg md:text-xl mb-3 font-light">
            June 8–18, 2026 &bull; Koivikko, Mikkeli, Finland
          </p>
          <p className="font-sans text-[11px] sm:text-[13px] tracking-[0.2em] uppercase mb-8 text-white/90">
            A 10-day retreat to rest, renew &amp; encounter Jesus
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <a
              href="#apply"
              className="border border-white text-white font-sans text-[12px] tracking-[0.2em] uppercase px-8 py-3 hover:bg-white hover:text-charcoal transition-colors"
            >
              Apply Now
            </a>
            <a
              href="#about"
              className="text-white font-sans text-[12px] tracking-[0.2em] uppercase px-4 py-3 hover:text-white/70 transition-colors"
            >
              View Details
            </a>
          </div>
        </div>
      </section>

      {/* ═══════════════ FLOATING VIDEO CARD ═══════════════ */}
      <div className="relative z-20 -mt-20 lg:-mt-40 px-6 md:px-12 lg:px-20 mb-0">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white border border-gray-200 shadow-xl overflow-hidden">
            <video
              className="w-full aspect-video object-cover"
              autoPlay
              muted
              loop
              playsInline
              poster="/images/banner.jpeg"
            >
              <source src="https://s3.ap-southeast-2.wasabisys.com/adventistcommunityservices/wordandsong/koivikko-rooms.mov" type="video/mp4" />
            </video>
          </div>
        </div>
      </div>

      {/* ═══════════════ ABOUT SECTION ═══════════════ */}
      <section id="about" className="bg-cream pt-12 pb-16 md:pb-24 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

          {/* Left Column — heading, description, icons */}
          <div>
            {/* Heading card */}
            <div className="bg-white border border-gray-200 shadow-xl p-8 mb-8">
              <h2 className="font-serif text-3xl md:text-[38px] leading-snug text-charcoal">
                Stop. Renew.<br />Continue Stronger.
              </h2>
            </div>

            {/* Normal content below */}
            <p className="font-serif text-[19px] leading-relaxed text-gray-600 mb-6">
              Step away from the noise and rediscover true rest in Christ. Ten days of God&apos;s Word, nature, worship, and deep renewal.
            </p>

            <LineDivider />

            {/* Icons Row */}
            <div className="grid grid-cols-5 gap-2 mt-8">
              {[
                { icon: <BookIcon />, label: "Bible Study" },
                { icon: <TreesIcon />, label: "Nature Walks" },
                { icon: <MusicIcon />, label: "Evening Singalongs" },
                { icon: <WheatIcon />, label: "Plant-Based Meals" },
                { icon: <HandsIcon />, label: "Massage & Rest" },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center text-center">
                  {item.icon}
                  <span className="font-sans text-[12px] sm:text-[13px] tracking-wide uppercase mt-2 text-charcoal/70">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column — Pricing Cards (float up over hero) */}
          <div className="mt-8 lg:mt-0 relative z-20">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Shared Room */}
              <div className="bg-white border border-gray-200 p-6 flex flex-col shadow-xl">
                <h3 className="font-serif text-2xl text-charcoal text-center mb-2">Shared Room</h3>
                <p className="font-serif text-[45px] font-semibold text-charcoal text-center leading-none mb-1">
                  &euro;990
                </p>
                <p className="font-sans text-[13px] tracking-[0.15em] uppercase text-gray-400 text-center mb-6">
                  &mdash; Per person &mdash;
                </p>
                <ul className="space-y-2.5 mb-8 flex-1">
                  {["Shared accommodation", "All meals included", "Full program access"].map((f) => (
                    <li key={f} className="flex items-start gap-2 font-serif text-[17px] text-gray-600">
                      <CheckIcon />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="#apply"
                  className="block text-center border border-charcoal text-charcoal font-sans text-[12px] tracking-[0.2em] uppercase py-3 hover:bg-charcoal hover:text-white transition-colors"
                >
                  Select
                </a>
              </div>

              {/* Private Room */}
              <div className="bg-white border border-gray-200 p-6 flex flex-col shadow-xl">
                <h3 className="font-serif text-2xl text-charcoal text-center mb-2">Private Room</h3>
                <p className="font-serif text-[45px] font-semibold text-charcoal text-center leading-none mb-1">
                  &euro;1300
                </p>
                <p className="font-sans text-[13px] tracking-[0.15em] uppercase text-gray-400 text-center mb-6">
                  &mdash; Limited rooms &mdash;
                </p>
                <ul className="space-y-2.5 mb-8 flex-1">
                  {["Private accommodation", "All meals included", "Full program access"].map((f) => (
                    <li key={f} className="flex items-start gap-2 font-serif text-[17px] text-gray-600">
                      <CheckIcon />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <a
                  href="#apply"
                  className="block text-center bg-forest text-white font-sans text-[12px] tracking-[0.2em] uppercase py-3 hover:bg-forest/90 transition-colors"
                >
                  Select
                </a>
              </div>
            </div>

            {/* Label below cards */}
            <div className="flex items-center justify-center gap-3 mt-6">
              <span className="block h-[1px] w-8 bg-charcoal/30" />
              <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-charcoal/50">
                Accommodation &amp; Pricing
              </p>
              <span className="block h-[1px] w-8 bg-charcoal/30" />
            </div>
          </div>

        </div>
      </section>

      {/* ═══════════════ DAILY RHYTHM ═══════════════ */}
      <section id="rhythm" className="bg-forest py-16 md:py-24 px-6 md:px-12">
        <div className="max-w-4xl mx-auto">
          {/* Title */}
          <div className="flex items-center justify-center gap-4 mb-14">
            <span className="block w-16 h-[1px] bg-white/30" />
            <h2 className="font-serif text-3xl md:text-[38px] text-white text-center">Daily Rhythm</h2>
            <span className="block w-16 h-[1px] bg-white/30" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
            {[
              {
                title: "Morning",
                desc: "Scripture & Prayer with gentle worship",
              },
              {
                title: "Afternoon",
                desc: "Rest / Nature walks / Optional massage",
              },
              {
                title: "Evening",
                desc: "Dinner together, Singalong & reflection",
              },
            ].map((period) => (
              <div key={period.title}>
                <h3 className="font-serif italic text-2xl text-gold mb-3">{period.title}</h3>
                <p className="font-serif text-white/80 text-[18px] leading-relaxed">{period.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════ APPLICATION FORM ═══════════════ */}
      <section id="apply" className="bg-cream py-16 md:py-24 px-6 md:px-12">
        <div className="max-w-xl mx-auto">
          <h2 className="font-serif text-3xl md:text-[38px] text-charcoal text-center mb-3">
            Reserve Your Place
          </h2>
          <p className="font-serif text-gray-500 text-center text-[18px] mb-10">
            Spaces are limited. Applications close April 30, 2026.
          </p>

          <form className="space-y-5" action="#">
            <div>
              <label className="block font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                required
                className="w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[17px] text-charcoal focus:outline-none focus:border-forest transition-colors"
              />
            </div>
            <div>
              <label className="block font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                required
                className="w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[17px] text-charcoal focus:outline-none focus:border-forest transition-colors"
              />
            </div>
            <div>
              <label className="block font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                className="w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[17px] text-charcoal focus:outline-none focus:border-forest transition-colors"
              />
            </div>
            <div>
              <label className="block font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5">
                Room Preference
              </label>
              <select
                name="room"
                className="w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[17px] text-charcoal focus:outline-none focus:border-forest transition-colors appearance-none"
              >
                <option value="shared">Shared Room — €990</option>
                <option value="private">Private Room — €1300</option>
              </select>
            </div>
            <div>
              <label className="block font-sans text-[13px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5">
                How did you hear about this retreat?
              </label>
              <textarea
                name="referral"
                rows={3}
                className="w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[17px] text-charcoal focus:outline-none focus:border-forest transition-colors resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-forest text-white font-sans text-[12px] tracking-[0.2em] uppercase py-4 hover:bg-forest/90 transition-colors mt-2"
            >
              Submit Application
            </button>
          </form>
        </div>
      </section>

      {/* ═══════════════ FOOTER ═══════════════ */}
      <footer className="bg-forest py-12 px-6 text-center">
        <Image src="/images/logo.png" alt="Word & Song Sabbatical" width={180} height={120} className="w-28 md:w-36 object-contain mx-auto mb-4" />
        <p className="font-serif text-white/80 text-[16px] mb-2">
          Word &amp; Song Sabbatical &bull; June 8–18, 2026 &bull; Mikkeli, Finland
        </p>
        <p className="font-sans text-white/40 text-[11px] tracking-wide">
          &copy; 2026 All rights reserved
        </p>
      </footer>
    </main>
  );
}
