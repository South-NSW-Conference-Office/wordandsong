import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { ImageWithText } from "@/components/blocks/ImageWithText";
import { ScriptureQuote } from "@/components/blocks/ScriptureQuote";
import { Testimonial } from "@/components/blocks/Testimonial";
import { CtaBanner } from "@/components/blocks/CtaBanner";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";

export const metadata: Metadata = {
  title: "About",
  description:
    "Word & Song helps people discover the rest of Jesus through worship, Scripture, and Sabbath.",
};

export default function AboutPage() {
  return (
    <>
      <PageHero
        image="/images/banner.jpeg"
        mobileImage="/images/carousel/songs.jpg"
        title="About Word & Song"
      />

      {/* Our Story — PLACEHOLDER copy, replace with the ministry's real story */}
      <Section width="wide">
        <ImageWithText image="/images/carousel/songs.jpg" eyebrow="Our Story" title="It began with a song.">
          <p>
            Word &amp; Song grew from a simple conviction: that weary people meet Jesus when
            Scripture and singing come together. What began as evenings of worship and Bible
            study has grown into retreats, recordings, and a community learning to rest.
          </p>
          <p>
            Today the ministry shares worship music, biblical teaching, and Sabbatical
            experiences that invite people to slow down and come to Christ.
          </p>
        </ImageWithText>
      </Section>

      {/* Our Mission */}
      <Section width="narrow" band className="text-center">
        <SectionDivider text="Our Mission" light />
        <p className="font-serif italic text-2xl md:text-[28px] leading-relaxed text-white/95">
          Helping people discover the rest of Jesus through worship, Scripture, and Sabbath.
        </p>
      </Section>

      {/* Our Heart */}
      <Section width="narrow" className="text-center">
        <SectionDivider text="Our Heart" />
        <p className="font-serif text-[19px] leading-relaxed text-charcoal/80">
          Our longing is to create spaces — songs, gatherings, retreats — where people encounter
          Christ through worship, biblical teaching, and shared community. Not another program,
          but an invitation: to stop, to listen, and to rest in Him.
        </p>
        <ScriptureQuote
          quote="Be still, and know that I am God."
          reference="Psalm 46:10"
        />
        {/* PLACEHOLDER testimonial — replace with a real participant's words */}
        <Testimonial
          quote="I arrived exhausted and left with a quieter heart. The days of Scripture, song, and stillness gave me back a rhythm I didn't know I'd lost."
          name="Sabbatical Participant"
          detail="Koivikko, Finland"
        />
      </Section>

      <CtaBanner
        title="Come and see."
        text="The best way to know Word & Song is to experience it."
        cta={{ label: "Experience a Sabbatical", href: "/sabbatical" }}
      />
    </>
  );
}
