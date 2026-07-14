import type { Metadata } from "next";
import Image from "next/image";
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

// Captions sit in a 3-column grid that stays 3 columns on phones, leaving each
// frame only ~80px of text width. They are kept to a single short line so
// nothing wraps or overflows — see whitespace-nowrap on the caption below.
const gardenSteps = [
  {
    image: "/images/food/garden.jpg",
    title: "Grown",
    text: "Tended slowly.",
  },
  {
    image: "/images/food/harvest.jpg",
    title: "Gathered",
    text: "Picked by hand.",
  },
  {
    image: "/images/food/basket.jpg",
    title: "Carried In",
    text: "Carried inside.",
  },
];

export default function TasteAndSeePage() {
  return (
    <>
      <PageHero
        image="/images/carousel/food.jpg"
        eyebrow="Nourishment"
        title="Taste and See"
        subtitle="Simple, nourishing meals — prepared with care, shared at one table."
      />

      {/* Why the table matters */}
      <Section width="narrow" className="text-center bg-white border-y border-gray-200">
        <SectionDivider text="Come and Eat" />
        <p className="font-serif italic text-2xl md:text-[28px] leading-relaxed">
          Some of the most sacred moments in Scripture
          <br />
          happen around a meal.
        </p>
        <p className="font-serif text-[19px] leading-relaxed text-charcoal/80 mt-6">
          Jesus fed the crowds, broke bread with His friends, and was recognised
          at a table. Eating together is not an interval between the important
          things &mdash; at Word &amp; Song, it is one of them.
        </p>
      </Section>

      {/* Nourishment */}
      <Section width="wide">
        <ImageWithText
          image="/images/food/outdoor.jpg"
          eyebrow="Nourishment"
          title="Food that slows you down."
          aspect="square"
          cta={{ label: "Experience a Sabbatical", href: "/sabbatical" }}
        >
          <p>
            At the Sabbatical, meals are part of the rest. Simple, plant-based
            dishes prepared with care &mdash; eaten unhurried, around one table,
            with conversation and gratitude.
          </p>
          <p>
            No queues, no rush. Just good food, shared &mdash; the way a family
            eats.
          </p>
        </ImageWithText>
      </Section>

      {/* Garden to table */}
      <Section width="wide" className="bg-white border-y border-gray-200">
        <SectionDivider text="From the Garden" />
        <p className="font-serif text-[19px] leading-relaxed text-charcoal/80 text-center max-w-2xl mx-auto mb-12">
          Nothing arrives in a hurry. It is grown, gathered, and carried in
          &mdash; and by the time it reaches the table, it has already taught us
          something about patience.
        </p>
        <div className="max-w-3xl mx-auto">
          <div className="grid grid-cols-3 gap-4 md:gap-6">
            {gardenSteps.map((step) => (
              <div
                key={step.title}
                className="relative aspect-square border border-gray-200 shadow-lg rounded overflow-hidden"
              >
                <Image
                  src={step.image}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="33vw"
                  quality={85}
                />
              </div>
            ))}
          </div>
          {/* captions track the columns above — same gap keeps them centred under each image */}
          <div className="grid grid-cols-3 gap-4 md:gap-6">
            {gardenSteps.map((step) => (
              <div key={step.title} className="text-center px-1 mt-4">
                <h3 className="font-serif text-sm md:text-lg font-medium whitespace-nowrap">
                  {step.title}
                </h3>
                <p className="font-serif text-[11px] md:text-[13px] leading-snug text-charcoal/75 mt-1 whitespace-nowrap">
                  {step.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* The shared table */}
      <Section width="wide">
        <ImageWithText
          image="/images/food/potluck.jpg"
          eyebrow="Together"
          title="A table with room for one more."
          aspect="square"
          imageRight
        >
          <p>
            Plates passed from hand to hand. Someone laughing before you have
            even heard the joke. A place set for the person who did not think
            they would be welcome.
          </p>
          <p>
            Wherever Word &amp; Song gathers, we set a table &mdash; because
            hospitality is how the invitation of Jesus is most easily tasted.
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
