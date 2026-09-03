import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { AboutSections } from "@/components/sections/AboutSections";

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
      <AboutSections />
    </>
  );
}
