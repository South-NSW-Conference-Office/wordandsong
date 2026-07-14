import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { ImageWithText } from "@/components/blocks/ImageWithText";
import { ScriptureQuote } from "@/components/blocks/ScriptureQuote";
import { CtaBanner } from "@/components/blocks/CtaBanner";
import { ApplySection } from "@/components/blocks/ApplySection";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";

export const metadata: Metadata = {
  title: "Be Restored",
  description:
    "Massage, rest, and space simply to be — restoration at the Word & Song Sabbatical.",
};

export default function BeRestoredPage() {
  return (
    <>
      <PageHero
        image="/images/banner.jpeg"
        mobileImage="/images/carousel/massage-rest.jpg"
        title="Be Restored"
        subtitle="Massage, rest, and space simply to be."
      />

      {/* Restoration */}
      <Section width="wide">
        <ImageWithText
          image="/images/be-restored/quiet-waters.jpg"
          eyebrow="Rest"
          title="Permission to stop."
          cta={{ label: "Experience a Sabbatical", href: "/sabbatical" }}
          imageRight
        >
          <p>
            True rest is more than sleep. At the Sabbatical there is room for
            stillness &mdash; optional massage and treatments, quiet afternoons,
            and the unhurried space to let body and soul be restored.
          </p>
          <p>
            Nothing to perform. Nothing to produce. Just rest, received as a
            gift.
          </p>
        </ImageWithText>
      </Section>

      {/* Scripture anchor */}
      <Section width="narrow" band className="text-center">
        <SectionDivider text="The Promise" light />
        <ScriptureQuote
          quote="He makes me lie down in green pastures, He leads me beside quiet waters, He restores my soul."
          reference="Psalm 23:2–3"
          light
        />
      </Section>

      <CtaBanner
        title="Let yourself be restored."
        text="Ten days of rest, renewal, and encounter — beside the lakes of Finland."
        cta={{ label: "Learn More", href: "/sabbatical" }}
      />

      {/* Sabbatical application */}
      <ApplySection />
    </>
  );
}
