import { PageHero } from "@/components/blocks/PageHero";
import { AtAGlance } from "@/components/blocks/AtAGlance";
import { BatchChooser } from "@/components/blocks/BatchChooser";
import HeroVideo from "@/components/HeroVideo";
import { Section } from "@/components/ui/Section";
import { SabbaticalSections } from "@/components/sections/SabbaticalSections";
import { ContactSection } from "@/components/sections/ContactSection";

/**
 * A single-page booking site. The only job of this page is to get someone from
 * "what is this" to a submitted application, so it carries the retreat detail,
 * the handbook, the form and a way to ask a question — and nothing else.
 *
 * The ministry content (worship, teaching, Sabbath, Our Story) still exists on
 * /worship and /about; it is simply not part of the booking funnel.
 */
export default function Home() {
  return (
    <>
      <PageHero
        image="/images/banner.jpeg"
        logo={{
          src: "/images/logo.png",
          width: 580,
          height: 159,
          alt: "Word & Song Sabbatical",
        }}
        eyebrow="A 10-day retreat to rest, renew & encounter Jesus"
        subtitle="Koivikko, Mikkeli, Finland"
        ctas={[
          { label: "View Details", href: "#details", subtle: true },
          { label: "View Handbook", href: "#handbook", subtle: true },
        ]}
        tall
      >
        <BatchChooser />
      </PageHero>

      {/* Flush against the hero: where, how long, when and how much, before the
          visitor has to scroll or read anything. */}
      <AtAGlance />

      {/* An unhurried look at the retreat before the detail starts.
          On a phone the video goes full-bleed: `-mx-6` cancels the section's
          own side padding, and the white frame only appears from md up — at
          375px that frame was spending real estate the picture needed.
          Desktop is unchanged. */}
      <Section width="default">
        <p className="font-serif italic text-lg md:text-[24px] leading-relaxed text-charcoal/80 text-center max-w-xl mx-auto mb-10">
          Come and see the rest we practise &mdash; worship, the Word, and the
          gift of slowing down.
        </p>
        <div className="-mx-6 md:mx-0 shadow-xl md:bg-white md:border md:border-gray-200 md:p-3">
          <HeroVideo />
        </div>
      </Section>

      {/* Retreat detail, who it's for, practicalities, hosts, handbook, apply */}
      <div id="sabbatical" className="scroll-mt-20">
        <SabbaticalSections />
      </div>

      {/* Questions before applying */}
      <div id="contact" className="scroll-mt-20">
        <ContactSection />
      </div>
    </>
  );
}
