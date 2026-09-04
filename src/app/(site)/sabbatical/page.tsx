import type { Metadata } from "next";
import { VideoGrid, VideoEmbed } from "@/components/blocks/VideoGrid";
import { ImageWithText } from "@/components/blocks/ImageWithText";
import { ScriptureQuote } from "@/components/blocks/ScriptureQuote";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { byCategory } from "@/content/videos";
import { WatchTabs } from "./WatchTabs";

export const metadata: Metadata = {
  title: "Study the Bible",
  description: "Worship, teaching, and sermons from Word & Song.",
};

/**
 * The ministry's videos, reachable from the "Sabbatical" nav item.
 *
 * The Worship / Teaching / Sermons tab layout is ported from the
 * wordandsong-redesign build's /watch page, which is where this design came
 * from. `WatchTabs` is co-located here.
 *
 * This page used to be a second copy of the booking funnel — its own hero over
 * the same <SabbaticalSections /> the home page renders, which meant two live
 * copies of the application buttons and the handbook viewer at two URLs. That
 * came out: the single page owns the funnel, and this owns the videos.
 *
 * Everything is driven by content/videos.ts. A category with no videos yet
 * renders a "coming soon" line rather than an empty shell — which is currently
 * the case for Sermons.
 */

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
    <Section width="wide" tight>
      {/* The picture belongs to this tab, not to the page: it appears when
          Worship is selected and goes away when Teaching is. */}
      <div className="mb-20 md:mb-28">
        <ImageWithText
          image="/images/home/piano.jpg"
          eyebrow="Worship Music"
          title="Songs that lead to stillness."
          compact
        >
          <p>
            Sabbath Singalong and worship videos — music written and gathered to
            help you slow down and turn your heart toward Jesus.
          </p>
        </ImageWithText>
      </div>

      {/* Copy between the picture and the grid — without it the thumbnails
          started almost immediately under the image. */}
      <div className="max-w-2xl mx-auto text-center mb-12 md:mb-16">
        <p className="font-serif text-[16px] md:text-[18px] text-charcoal/85 leading-relaxed">
          Sabbath Singalong is the room this ministry started in. Every week,
          the same thing: a set of songs, whoever turns up, and no production to
          hide behind. The retreat&apos;s evenings are simply this, in person and
          beside a lake.
        </p>
        <div className="grid grid-cols-3 gap-6 mt-10 pt-8 border-t border-charcoal/15">
          <div>
            <p className="font-serif text-[26px] md:text-[32px] text-gold leading-none">2020</p>
            <p className="font-sans text-[10px] tracking-[0.2em] uppercase text-charcoal/60 mt-2">Singing since</p>
          </div>
          <div>
            <p className="font-serif text-[26px] md:text-[32px] text-gold leading-none">300+</p>
            <p className="font-sans text-[10px] tracking-[0.2em] uppercase text-charcoal/60 mt-2">Episodes</p>
          </div>
          <div>
            <p className="font-serif text-[26px] md:text-[32px] text-gold leading-none">Weekly</p>
            <p className="font-sans text-[10px] tracking-[0.2em] uppercase text-charcoal/60 mt-2">Every Sabbath</p>
          </div>
        </div>
      </div>

      <SectionDivider text="Worship" />
      <p className="font-serif text-[15px] md:text-[16px] text-charcoal/80 text-center max-w-2xl mx-auto mb-8">
        Experience Christ through music — featured worship videos, playlists, and albums.
      </p>
      {worship.length > 0 ? (
        <VideoGrid videos={worship} compact />
      ) : (
        <ComingSoon text="Worship videos are on their way." />
      )}
    </Section>
  );
}

function TeachingSection() {
  // byCategory sorts newest-first, so the newest becomes the featured player.
  // The grid below it then reads oldest-first (01, 02, 03, ...): these are a
  // numbered study series, so following the numbers is how someone works
  // through them. Reversed here rather than in byCategory, which /worship and
  // latestTeaching also use and which should stay newest-first.
  const [featured, ...rest] = byCategory("teaching");
  const series = [...rest].reverse();
  return (
    <Section width="wide" band tight>
      {/* `light` because this sits on the forest band — without it the body copy
          keeps its charcoal and disappears into the background. */}
      <div className="mb-20 md:mb-28">
        <ImageWithText
          image="/images/cards/learn.jpg"
          eyebrow="Teaching"
          title="Time enough to read it properly."
          imageRight
          compact
          light
        >
          <p>
            Studies that move at the pace of the text rather than the clock —
            taught by the same people who lead Scripture at the Sabbatical.
          </p>
        </ImageWithText>
      </div>

      {/* Matches the Worship tab: copy and a small facts row between the picture
          and the grid, so the thumbnails do not start straight under the image. */}
      <div className="max-w-2xl mx-auto text-center mb-12 md:mb-16">
        <p className="font-serif text-[16px] md:text-[18px] text-white/85 leading-relaxed">
          Your Questions Answered began with the questions people actually send
          in — the awkward ones, the ones that assume no background. It is the
          same unhurried way of reading we keep through the ten days: the text
          first, the clock a long way second.
        </p>
        <div className="grid grid-cols-3 gap-6 mt-10 pt-8 border-t border-white/20">
          <div>
            <p className="font-serif text-[26px] md:text-[32px] text-gold leading-none">5</p>
            <p className="font-sans text-[10px] tracking-[0.2em] uppercase text-white/60 mt-2">Studies</p>
          </div>
          <div>
            <p className="font-serif text-[26px] md:text-[32px] text-gold leading-none">2</p>
            <p className="font-sans text-[10px] tracking-[0.2em] uppercase text-white/60 mt-2">Teachers</p>
          </div>
          <div>
            <p className="font-serif text-[26px] md:text-[32px] text-gold leading-none">Yours</p>
            <p className="font-sans text-[10px] tracking-[0.2em] uppercase text-white/60 mt-2">The questions</p>
          </div>
        </div>
      </div>

      <SectionDivider text="Teaching" light />
      <p className="font-serif text-[15px] md:text-[16px] text-white/85 text-center max-w-2xl mx-auto mb-8">
        Bible studies, teaching series, and short devotional videos centred on Jesus and Sabbath.
      </p>

      {featured && (
        <div className="max-w-3xl mx-auto mb-14">
          <div className="border border-white/20 shadow-2xl">
            <VideoEmbed youtubeId={featured.youtubeId} title={featured.title} />
          </div>
          <div className="text-center mt-6">
            <h3 className="font-serif text-[15px] md:text-base font-medium text-white">
              {featured.title}
            </h3>
            {featured.description && (
              <p className="font-serif italic text-[14px] md:text-[15px] text-white/75 leading-relaxed mt-2">
                {featured.description}
              </p>
            )}
          </div>
        </div>
      )}

      {series.length > 0 && (
        <>
          <SectionDivider text="More Teaching" light />
          <VideoGrid videos={series} compact />
        </>
      )}

      <ScriptureQuote
        quote="Your word is a lamp to my feet, a light on my path."
        reference="Psalm 119:105"
        light
      />
      {/* The redesign closed this section with a "Written Studies & Guides"
          button to /resources. That route was deleted in the single-page
          rebuild, so the button is left out rather than shipped as a 404. */}
    </Section>
  );
}

export default function SabbaticalPage() {
  return (
    <>
      {/* The page has no hero, and both picture blocks now live inside their own
          tab panel — so the only headings on the page are inside a carousel
          slide that may be aria-hidden. This keeps one stable h1 for screen
          readers and search engines without putting a title back on screen. */}
      <h1 className="sr-only">Worship &amp; Teaching</h1>

      {/* Worship / Teaching as a sliding carousel driven by the pills. Each
          slide opens with its own image block. */}
      <WatchTabs
        worship={<WorshipSection />}
        teaching={<TeachingSection />}
      />

      {/* Who is actually in these videos. Roles are taken from what the repo
          already documents — videos.ts records that Levi Johnson and Braedan
          Entermann teach the studies and lead Scripture at the Sabbatical, and
          site.ts records the channel as "Word and Song with Sandra Entermann".
          Confirm with the ministry before adding anyone or any further claim. */}
      <Section width="wide" tight>
        <SectionDivider text="Who teaches these" />
        <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto mt-2">
          {[
            {
              name: "Sandra Entermann",
              role: "Word & Song",
              blurb:
                "Leads the ministry and the Sabbath Singalong — the weekly gathering the Sabbatical's evenings grow out of.",
            },
            {
              name: "Braedan Entermann",
              role: "Scripture",
              blurb:
                "Teaches the Your Questions Answered studies, and leads the Scripture sessions at the Sabbatical.",
            },
            {
              name: "Levi Johnson",
              role: "Scripture",
              blurb:
                "Teaches alongside Braedan, and leads Scripture through the ten days of the retreat.",
            },
          ].map((p) => (
            <div key={p.name} className="border-t border-charcoal/15 pt-5">
              <h3 className="font-serif text-[21px] text-charcoal leading-snug">
                {p.name}
              </h3>
              <p className="font-sans text-[10px] tracking-[0.22em] uppercase text-gold mt-1.5">
                {p.role}
              </p>
              <p className="font-serif text-[15px] text-charcoal/75 leading-relaxed mt-3">
                {p.blurb}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* The redesign closed this page with a "Featured Playlist" section — the
          Sabbath Singalong block. Removed: the singalongs are already the whole
          Worship tab above, so it was the same playlist twice on one page.
          `featuredPlaylist` still lives in content/videos.ts if it is wanted
          back. */}
    </>
  );
}
