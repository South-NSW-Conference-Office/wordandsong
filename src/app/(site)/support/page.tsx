import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { NewsletterSignup } from "@/components/blocks/NewsletterSignup";
import { CtaBanner } from "@/components/blocks/CtaBanner";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Support",
  description: "Pray, give, and share — ways to walk alongside the Word & Song ministry.",
};

export default function SupportPage() {
  return (
    <>
      <PageHero
        image="/images/carousel/nature-walk.jpg"
        mobileImage="/images/cards/rest.jpg"
        title="Support the Ministry"
        subtitle="If Word & Song has encouraged you to experience the rest of Christ, thank you for considering walking with us."
      />

      {/* Prayer */}
      <Section width="narrow" className="text-center">
        <SectionDivider text="Prayer" />
        <p className="font-serif text-[19px] leading-relaxed text-charcoal/80">
          The truest partnership is prayer. Pray for the people who worship with us, for those
          preparing for a Sabbatical, and for hearts everywhere learning to rest in Jesus.
        </p>
      </Section>

      {/* Giving */}
      <Section width="narrow" band className="text-center">
        <SectionDivider text="Giving" light />
        <p className="font-serif text-[19px] leading-relaxed text-white/90">
          Your generosity helps create music, teaching, and Sabbatical experiences offered to
          weary people.
          {/* PLACEHOLDER — add real giving link / bank details when available */}
        </p>
        <p className="font-serif italic text-[17px] text-white/70 mt-5">
          Giving details coming soon — in the meantime, contact us and we&rsquo;ll gladly help.
        </p>
      </Section>

      {/* Sharing */}
      <Section width="narrow" className="text-center">
        <SectionDivider text="Sharing the Ministry" />
        <p className="font-serif text-[19px] leading-relaxed text-charcoal/80 mb-8">
          Know someone who needs rest? Share a song, a message, or the Sabbatical with them.
        </p>
        <div className="flex items-center justify-center gap-4">
          {site.social.youtube && (
            <a
              href={site.social.youtube}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-[12px] tracking-[0.2em] uppercase border border-charcoal px-6 py-3 hover:bg-charcoal hover:text-white transition-colors"
            >
              YouTube
            </a>
          )}
          {site.social.facebook && (
            <a
              href={site.social.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-[12px] tracking-[0.2em] uppercase border border-charcoal px-6 py-3 hover:bg-charcoal hover:text-white transition-colors"
            >
              Facebook
            </a>
          )}
        </div>
      </Section>

      {/* Newsletter */}
      <Section width="narrow" className="text-center bg-white border-y border-gray-200">
        <SectionDivider text="Newsletter" />
        <p className="font-serif text-[19px] leading-relaxed text-charcoal/80 mb-8">
          Receive occasional letters with new music, teaching, and Sabbatical news.
        </p>
        <NewsletterSignup source="support" />
      </Section>

      <CtaBanner
        title="Thank you."
        text="Every prayer, gift, and shared song helps someone find rest in Jesus."
        cta={{ label: "Get in Touch", href: "/contact" }}
      />
    </>
  );
}
