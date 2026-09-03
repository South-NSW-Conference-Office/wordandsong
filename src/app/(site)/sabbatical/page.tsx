import type { Metadata } from "next";
import Image from "next/image";
import HeroVideo from "@/components/HeroVideo";

export const metadata: Metadata = {
  title: "Find Rest",
  description:
    "A 10-day retreat to rest, renew & encounter Jesus. June 8–18, 2026 in Koivikko, Mikkeli, Finland.",
};

import { SabbaticalSections } from "@/components/sections/SabbaticalSections";

export default function SabbaticalPage() {
  return (
    <div className="font-serif">
      {/* ═══════════════ HERO SECTION ═══════════════ */}
      <section id="hero" className="relative min-h-[45vh] md:min-h-[55vh] flex items-center justify-center overflow-hidden">
        {/* Background Image — lake on desktop, nature walk on mobile */}
        <Image
          src="/images/banner.jpeg"
          alt="Finnish lake at dawn"
          fill
          className="object-cover object-center hidden md:block"
          priority
          quality={90}
        />
        <Image
          src="/images/carousel/nature-walk.jpg"
          alt="Tree-lined path in golden light"
          fill
          className="object-cover object-center md:hidden"
          priority
          quality={90}
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/40" />

        {/* Hero Content — minimal, mirrors the Study the Bible hero */}
        <div className="relative z-10 text-center text-white px-6 max-w-3xl">
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-medium leading-tight">
            Find Rest
          </h1>
          <a
            href="#apply"
            className="inline-block mt-8 border border-white text-white font-sans text-[12px] tracking-[0.2em] uppercase px-8 py-3 hover:bg-white hover:text-charcoal transition-colors"
          >
            Apply Now
          </a>
        </div>
      </section>

      {/* ═══════════════ FLOATING VIDEO CARD ═══════════════ */}
      <div className="relative z-20 mt-12 md:mt-16 px-6 md:px-12 lg:px-20 mb-0">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white border border-gray-200 shadow-xl overflow-hidden rounded">
            <HeroVideo />
          </div>
        </div>
      </div>

      <SabbaticalSections />
    </div>
  );
}
