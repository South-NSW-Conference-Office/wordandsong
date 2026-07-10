import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { VideoGrid, VideoEmbed } from "@/components/blocks/VideoGrid";
import { FeaturedPlaylist } from "@/components/blocks/FeaturedPlaylist";
import { ScriptureQuote } from "@/components/blocks/ScriptureQuote";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { GhostButton } from "@/components/ui/GhostButton";
import { byCategory, featuredPlaylist } from "@/content/videos";

export const metadata: Metadata = {
  title: "Worship",
  description: "Songs, playlists, and albums that turn the heart toward Jesus.",
};

export default function WorshipPage() {
  const [featured, ...rest] = byCategory("worship");

  return (
    <>
      <PageHero
        image="/images/banner.jpeg"
        mobileImage="/images/carousel/songs.jpg"
        title="Worship"
        subtitle="Songs, playlists, and albums that turn the heart toward Jesus."
      />

      {/* Featured worship — the newest video, shown large */}
      <Section width="wide" band>
        <SectionDivider text="Worship" light />
        <p className="font-serif text-[19px] text-white/85 text-center max-w-2xl mx-auto mb-10">
          Experience Christ through music &mdash; gathered songs for slowing down.
        </p>

        {featured && (
          <div className="max-w-3xl mx-auto mb-14">
            <div className="border border-white/20 shadow-2xl">
              <VideoEmbed youtubeId={featured.youtubeId} title={featured.title} />
            </div>
            <div className="text-center mt-6">
              <h3 className="font-serif text-2xl md:text-3xl font-medium text-white">
                {featured.title}
              </h3>
              {featured.description && (
                <p className="font-serif italic text-[17px] text-white/75 leading-relaxed mt-2">
                  {featured.description}
                </p>
              )}
            </div>
          </div>
        )}

        {rest.length > 0 && (
          <>
            <SectionDivider text="More Worship" light />
            <VideoGrid videos={rest} />
          </>
        )}

        <ScriptureQuote
          quote="Come, let us sing for joy to the Lord; let us shout aloud to the Rock of our salvation."
          reference="Psalm 95:1"
          light
        />
      </Section>

      {/* Featured Playlist */}
      <Section width="default">
        <SectionDivider text="Featured Playlist" />
        <FeaturedPlaylist {...featuredPlaylist} />
        <div className="text-center mt-10">
          <GhostButton href="/watch">All Videos</GhostButton>
        </div>
      </Section>
    </>
  );
}
