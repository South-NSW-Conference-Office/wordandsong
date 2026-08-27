import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { ResourceLibrary } from "./ResourceLibrary";

export const metadata: Metadata = {
  title: "Resources",
  description:
    "Articles, Sabbath guides, reading plans, and recommended reading from Word & Song.",
};

export default function ResourcesPage() {
  return (
    <>
      <PageHero
        image="/images/carousel/study.jpg"
        title="Resources"
        subtitle="A growing library of written teaching, Sabbath guides, and recommended reading."
      />
      <Section width="wide">
        <SectionDivider text="The Library" />
        <ResourceLibrary />
      </Section>
    </>
  );
}
