import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { VideoGrid } from "@/components/blocks/VideoGrid";
import { FeaturedPlaylist } from "@/components/blocks/FeaturedPlaylist";
import { ImageWithText } from "@/components/blocks/ImageWithText";
import { ScriptureQuote } from "@/components/blocks/ScriptureQuote";
import { CtaBanner } from "@/components/blocks/CtaBanner";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { GhostButton } from "@/components/ui/GhostButton";
import { byCategory, featuredPlaylist } from "@/content/videos";

export const metadata: Metadata = {
  title: "Sing His Praise",
  description:
    "Worship with Word & Song — Sabbath Singalong and worship videos that lift up Jesus.",
};

export default function WorshipPage() {
  const worship = byCategory("worship");

  return (
    <>
      <PageHero
        image="/images/banner.jpeg"
        mobileImage="/images/carousel/songs.jpg"
        eyebrow="Worship"
        title="Sing His Praise"
        subtitle="Evening singalongs around Scripture and song."
      />

      {/* Why we sing */}
      <Section width="wide">
        <ImageWithText
          image="/images/home/piano.jpg"
          eyebrow="Worship"
          title="Songs that lead to stillness."
          imageRight
        >
          <p>
            We sing because Jesus is worth singing to. Not performance, not
            production &mdash; just voices gathered around the songs that have
            carried God&rsquo;s people through every kind of weather.
          </p>
          <p>
            Every Sabbath, wherever we are in the world, we sing together. You
            are welcome to join in.
          </p>
        </ImageWithText>
      </Section>

      {/* The weekly gathering */}
      {featuredPlaylist && (
        <Section width="default" className="bg-white border-y border-gray-200">
          <SectionDivider text="Every Sabbath" />
          {/* Poster is the newest worship video, so it stays current by itself. */}
          <FeaturedPlaylist {...featuredPlaylist} posterVideoId={worship[0]?.youtubeId} />
        </Section>
      )}

      {/* Recent worship */}
      {worship.length > 0 && (
        <Section width="wide">
          <SectionDivider text="Recent Worship" />
          <p className="font-serif text-[19px] text-charcoal/80 text-center max-w-2xl mx-auto mb-10">
            The most recent singalongs and worship videos.
          </p>
          <VideoGrid videos={worship} />
          <div className="text-center mt-10">
            <GhostButton href="/watch#worship">See All Videos</GhostButton>
          </div>
        </Section>
      )}

      {/* Scripture anchor */}
      <Section width="narrow" band className="text-center">
        <SectionDivider text="The Invitation" light />
        <ScriptureQuote
          quote="Come, let us sing for joy to the Lord; let us shout aloud to the Rock of our salvation."
          reference="Psalm 95:1"
          light
        />
      </Section>

      <CtaBanner
        title="Sing with us."
        text="Ten days of worship, Scripture, and rest — beside the lakes of Finland."
        cta={{ label: "Experience a Sabbatical", href: "/sabbatical" }}
      />
    </>
  );
}
