import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { VideoGrid, VideoEmbed } from "@/components/blocks/VideoGrid";
import { FeaturedPlaylist } from "@/components/blocks/FeaturedPlaylist";
import { ScriptureQuote } from "@/components/blocks/ScriptureQuote";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { GhostButton } from "@/components/ui/GhostButton";
import { byCategory, featuredPlaylist } from "@/content/videos";
import { WatchTabs } from "./WatchTabs";

export const metadata: Metadata = {
  title: "Study the Bible",
  description: "Worship, teaching, and sermons from Word & Song.",
};

/** Shown while a category has no videos of the ministry's own yet. */
function ComingSoon({ text, light = false }: { text: string; light?: boolean }) {
  return (
    <p
      className={`font-serif italic text-[19px] text-center max-w-xl mx-auto ${
        light ? "text-white/70" : "text-charcoal/60"
      }`}
    >
      {text}
    </p>
  );
}

function WorshipSection() {
  const worship = byCategory("worship");
  return (
    <Section width="wide">
      <SectionDivider text="Worship" />
      <p className="font-serif text-[19px] text-charcoal/80 text-center max-w-2xl mx-auto mb-10">
        Experience Christ through music — featured worship videos, playlists, and albums.
      </p>
      {worship.length > 0 ? (
        <VideoGrid videos={worship} />
      ) : (
        <ComingSoon text="Worship videos are on their way. Join the newsletter and we'll let you know when the first ones are here." />
      )}
    </Section>
  );
}

function TeachingSection() {
  const [featured, ...rest] = byCategory("teaching");
  return (
    <Section width="wide" band>
      <SectionDivider text="Teaching" light />
      <p className="font-serif text-[19px] text-white/85 text-center max-w-2xl mx-auto mb-10">
        Bible studies, teaching series, and short devotional videos centred on Jesus and Sabbath.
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
          <SectionDivider text="More Teaching" light />
          <VideoGrid videos={rest} />
        </>
      )}

      <ScriptureQuote
        quote="Your word is a lamp to my feet, a light on my path."
        reference="Psalm 119:105"
        light
      />
      <div className="text-center">
        <GhostButton href="/resources" variant="light">
          Written Studies &amp; Guides
        </GhostButton>
      </div>
    </Section>
  );
}

function SermonsSection() {
  const sermons = byCategory("sermons");
  return (
    <Section width="wide">
      <SectionDivider text="Sermons" />
      <p className="font-serif text-[19px] text-charcoal/80 text-center max-w-2xl mx-auto mb-10">
        Full-length preaching, guest speaking, and conference messages.
      </p>
      {sermons.length > 0 ? (
        <VideoGrid videos={sermons} />
      ) : (
        <ComingSoon text="Recorded messages are coming soon. In the meantime, come and rest with us at a Sabbatical." />
      )}
    </Section>
  );
}

export default function WatchPage() {
  return (
    <>
      <PageHero
        image="/images/banner.jpeg"
        mobileImage="/images/carousel/study.jpg"
        title="Study the Bible"
        subtitle="Worship, teaching, and preaching — all pointing to the rest found in Jesus."
      />

      {/* Worship / Teaching / Sermons as a sliding carousel driven by the pills */}
      <WatchTabs
        worship={<WorshipSection />}
        teaching={<TeachingSection />}
        sermons={<SermonsSection />}
      />

      {/* Featured Playlist — hidden until the ministry has a playlist of its own */}
      {featuredPlaylist && (
        <Section id="featured" width="default">
          <SectionDivider text="Featured Playlist" />
          {/* Poster is the newest worship video, so it stays current by itself. */}
          <FeaturedPlaylist {...featuredPlaylist} posterVideoId={byCategory("worship")[0]?.youtubeId} />
        </Section>
      )}
    </>
  );
}
