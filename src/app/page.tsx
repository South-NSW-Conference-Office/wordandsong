import Image from "next/image";

/* ─── SVG Icon Components ─── */


function BookIcon() {
  return (
    <svg width="45" height="45" viewBox="0 0 48 48" fill="none" stroke="#4a5a3a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 8c4-2 9-2 18 1v30c-9-3-14-3-18-1V8z" />
      <path d="M42 8c-4-2-9-2-18 1v30c9-3 14-3 18-1V8z" />
    </svg>
  );
}

function TreesIcon() {
  return (
    <svg width="45" height="45" viewBox="0 0 48 48" fill="none" stroke="#4a5a3a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 40V26" />
      <path d="M8 26l8-16 8 16" />
      <path d="M10 30l6-10 6 10" />
      <path d="M32 40V30" />
      <path d="M26 30l6-12 6 12" />
      <path d="M28 34l4-7 4 7" />
    </svg>
  );
}

function MusicIcon() {
  return (
    <svg width="45" height="45" viewBox="0 0 48 48" fill="none" stroke="#4a5a3a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 34V14l18-4v20" />
      <ellipse cx="14" cy="36" rx="5" ry="3.5" />
      <ellipse cx="32" cy="32" rx="5" ry="3.5" />
    </svg>
  );
}

function WheatIcon() {
  return (
    <svg width="45" height="45" viewBox="0 0 48 48" fill="none" stroke="#4a5a3a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M24 42V18" />
      <path d="M24 28c-4-3-8-2-10 0 3-5 7-6 10-4" />
      <path d="M24 28c4-3 8-2 10 0-3-5-7-6-10-4" />
      <path d="M24 22c-4-3-8-2-10 0 3-5 7-6 10-4" />
      <path d="M24 22c4-3 8-2 10 0-3-5-7-6-10-4" />
      <path d="M24 16c-3-3-6-2-8 0 2-5 5-6 8-4" />
      <path d="M24 16c3-3 6-2 8 0-2-5-5-6-8-4" />
    </svg>
  );
}

function HandsIcon() {
  return (
    <svg width="45" height="45" viewBox="0 0 48 48" fill="none" stroke="#4a5a3a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 30c0-6 4-12 12-16 8 4 12 10 12 16" />
      <path d="M16 28c0-4 3-8 8-10 5 2 8 6 8 10" />
      <path d="M24 14v6" />
      <path d="M10 32c4 6 9 8 14 8s10-2 14-8" />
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

      {/* ═══════════════ ABOUT SECTION ═══════════════ */}
      <section id="about" className="bg-cream pt-4 pb-16 md:pb-24 px-6 md:px-12 lg:px-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">

          {/* Left Column — heading floats, rest stays normal */}
          <div>
            {/* Floating heading card */}
            <div className="-mt-40 relative z-20 bg-white border border-gray-200 shadow-xl p-8 mb-8">
              <h2 className="font-serif text-3xl md:text-[38px] leading-snug text-charcoal">
                Stop. Renew.<br />Continue Stronger.
              </h2>
            </div>

            {/* Normal content below */}
            <p className="font-serif text-[17px] leading-relaxed text-gray-600 mb-6">
              Step away from the noise and rediscover true rest in Christ. Ten days of God&apos;s Word, nature, worship, and deep renewal.
            </p>

            <LineDivider />

            {/* Icons Row */}
            <div className="grid grid-cols-5 gap-2 mt-8">
              {[
                { icon: <Image src="/images/icons/bible_study.png" alt="Bible Study" width={60} height={55} className="object-contain" />, label: "Bible Study" },
                { icon: <Image src="/images/icons/nature_walks.png" alt="Nature Walks" width={60} height={55} className="object-contain" />, label: "Nature Walks" },
                { icon: <Image src="/images/icons/evening_singalongs.png" alt="Evening Singalongs" width={60} height={55} className="object-contain" />, label: "Evening Singalongs" },
                { icon: <Image src="/images/icons/plant_based_meals.png" alt="Plant-Based Meals" width={60} height={55} className="object-contain" />, label: "Plant-Based Meals" },
                { icon: <Image src="/images/icons/massage_rest.png" alt="Massage & Rest" width={60} height={55} className="object-contain" />, label: "Massage & Rest" },
              ].map((item) => (
                <div key={item.label} className="flex flex-col items-center text-center">
                  {item.icon}
                  <span className="font-sans text-[10px] sm:text-[11px] tracking-wide uppercase mt-2 text-charcoal/70">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column — Pricing Cards (float up over hero) */}
          <div className="-mt-40 relative z-20">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Shared Room */}
              <div className="bg-white border border-gray-200 p-6 flex flex-col shadow-xl">
                <h3 className="font-serif text-2xl text-charcoal text-center mb-2">Shared Room</h3>
                <p className="font-serif text-[45px] font-semibold text-charcoal text-center leading-none mb-1">
                  &euro;990
                </p>
                <p className="font-sans text-[11px] tracking-[0.15em] uppercase text-gray-400 text-center mb-6">
                  &mdash; Per person &mdash;
                </p>
                <ul className="space-y-2.5 mb-8 flex-1">
                  {["Shared accommodation", "All meals included", "Full program access"].map((f) => (
                    <li key={f} className="flex items-start gap-2 font-serif text-[15px] text-gray-600">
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
                <p className="font-sans text-[11px] tracking-[0.15em] uppercase text-gray-400 text-center mb-6">
                  &mdash; Limited rooms &mdash;
                </p>
                <ul className="space-y-2.5 mb-8 flex-1">
                  {["Private accommodation", "All meals included", "Full program access"].map((f) => (
                    <li key={f} className="flex items-start gap-2 font-serif text-[15px] text-gray-600">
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
                <p className="font-serif text-white/80 text-[16px] leading-relaxed">{period.desc}</p>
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
          <p className="font-serif text-gray-500 text-center text-[16px] mb-10">
            Spaces are limited. Applications close April 30, 2026.
          </p>

          <form className="space-y-5" action="#">
            <div>
              <label className="block font-sans text-[11px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                required
                className="w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[15px] text-charcoal focus:outline-none focus:border-forest transition-colors"
              />
            </div>
            <div>
              <label className="block font-sans text-[11px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                name="email"
                required
                className="w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[15px] text-charcoal focus:outline-none focus:border-forest transition-colors"
              />
            </div>
            <div>
              <label className="block font-sans text-[11px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                className="w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[15px] text-charcoal focus:outline-none focus:border-forest transition-colors"
              />
            </div>
            <div>
              <label className="block font-sans text-[11px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5">
                Room Preference
              </label>
              <select
                name="room"
                className="w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[15px] text-charcoal focus:outline-none focus:border-forest transition-colors appearance-none"
              >
                <option value="shared">Shared Room — €990</option>
                <option value="private">Private Room — €1300</option>
              </select>
            </div>
            <div>
              <label className="block font-sans text-[11px] tracking-[0.15em] uppercase text-charcoal/70 mb-1.5">
                How did you hear about this retreat?
              </label>
              <textarea
                name="referral"
                rows={3}
                className="w-full border border-gray-300 bg-white px-4 py-3 font-serif text-[15px] text-charcoal focus:outline-none focus:border-forest transition-colors resize-none"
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
        <p className="font-serif text-white/80 text-[14px] mb-2">
          Word &amp; Song Sabbatical &bull; June 8–18, 2026 &bull; Mikkeli, Finland
        </p>
        <p className="font-sans text-white/40 text-[11px] tracking-wide">
          &copy; 2026 All rights reserved
        </p>
      </footer>
    </main>
  );
}
