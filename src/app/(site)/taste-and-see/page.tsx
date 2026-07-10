import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { ImageWithText } from "@/components/blocks/ImageWithText";
import { ScriptureQuote } from "@/components/blocks/ScriptureQuote";
import { CtaBanner } from "@/components/blocks/CtaBanner";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";

export const metadata: Metadata = {
  title: "Taste and See",
  description:
    "Simple, nourishing, plant-based meals shared at one table — part of the Word & Song Sabbatical.",
};

export default function TasteAndSeePage() {
  return (
    <>
      <PageHero
        image="/images/banner.jpeg"
        mobileImage="/images/carousel/food.jpg"
        title="Taste and See"
        subtitle="Simple, nourishing meals — prepared with care, shared at one table."
      />

      {/* Nourishment */}
      <Section width="wide">
        <ImageWithText
          image="/images/carousel/food.jpg"
          eyebrow="Nourishment"
          title="Food that slows you down."
          cta={{ label: "Experience a Sabbatical", href: "/sabbatical" }}
        >
          <p>
            At Word &amp; Song gatherings, meals are part of the rest. Simple,
            plant-based dishes prepared with care &mdash; eaten unhurried, around
            one table, with conversation and gratitude.
          </p>
          <p>
            No queues, no rush. Just good food, shared &mdash; the way a family
            eats.
          </p>
        </ImageWithText>
      </Section>

      {/* Scripture anchor */}
      <Section width="narrow" band className="text-center">
        <SectionDivider text="The Invitation" light />
        <ScriptureQuote
          quote="Taste and see that the Lord is good; blessed is the one who takes refuge in Him."
          reference="Psalm 34:8"
          light
        />
      </Section>

      <CtaBanner
        title="Come to the table."
        text="Ten days of nourishment for body and soul, beside the lakes of Finland."
        cta={{ label: "Learn More", href: "/sabbatical" }}
      />
    </>
  );
}
