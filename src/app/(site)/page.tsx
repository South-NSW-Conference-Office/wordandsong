import { PageHero } from "@/components/blocks/PageHero";
import { HeroCarousel } from "@/components/blocks/HeroCarousel";
import HeroVideo from "@/components/HeroVideo";
import { JourneyCards } from "@/components/blocks/JourneyCards";
import { VideoList } from "@/components/blocks/VideoGrid";
import { ImageWithText } from "@/components/blocks/ImageWithText";
import { ScriptureQuote } from "@/components/blocks/ScriptureQuote";
import { CtaBanner } from "@/components/blocks/CtaBanner";
import { ApplySection } from "@/components/blocks/ApplySection";
import { NewsletterSignup } from "@/components/blocks/NewsletterSignup";
import { GhostButton } from "@/components/ui/GhostButton";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { site } from "@/content/site";
import { latestTeaching } from "@/content/videos";

export default function Home() {
  return (
    <>
      {/* Mobile: themed photo carousel */}
      <div className="md:hidden">
        <HeroCarousel />
      </div>

      {/* Desktop: static hero */}
      <div className="hidden md:block">
        <PageHero
          image="/images/banner.jpeg"
          title="Rest in Jesus."
          subtitle={site.subheading}
          ctas={[
            { label: "Study the Bible", href: "/watch" },
            { label: "Find Rest", href: "/sabbatical" },
          ]}
          tall
        />
      </div>

      {/* Video */}
      <Section width="default">
        <SectionDivider text="Watch" />
        <p className="font-serif italic text-xl md:text-[24px] leading-relaxed text-charcoal/80 text-center max-w-xl mx-auto mb-10">
          Come and see the rest we practise &mdash; worship, the Word, and the
          gift of slowing down.
        </p>
        <div className="bg-white border border-gray-200 shadow-xl p-2 md:p-3">
          <HeroVideo />
        </div>
      </Section>

      {/* Why We Exist */}
      <Section width="narrow" className="text-center bg-white border-y border-gray-200">
        <SectionDivider text="Why We Exist" />
        <p className="font-serif italic text-2xl md:text-[28px] leading-relaxed">
          Jesus still invites weary people,
          <br />
          &ldquo;Come to Me.&rdquo;
        </p>
        <p className="font-serif text-[19px] leading-relaxed text-charcoal/80 mt-6">
          Word &amp; Song exists to help people encounter Christ through worship,
          biblical teaching, singing together, and the life-giving rhythm of
          Sabbath.
        </p>
      </Section>

      {/* Three ways to journey */}
      <Section width="wide">
        <SectionDivider text="Three Ways to Journey With Us" />
        <JourneyCards />
      </Section>

      {/* Latest Teaching */}
      <Section width="default" band>
        <SectionDivider text="Latest Teaching" light />
        <VideoList videos={latestTeaching(3)} light />
        <div className="text-center mt-10">
          <GhostButton href="/watch#teaching" variant="light">
            View All Teaching
          </GhostButton>
        </div>
      </Section>

      {/* Worship Music */}
      <Section width="wide">
        <ImageWithText
          image="/images/home/piano.jpg"
          eyebrow="Worship Music"
          title="Songs that lead to stillness."
          cta={{ label: "Explore Worship", href: "/worship" }}
        >
          <p>
            Sabbath Singalong and worship videos &mdash; music written and
            gathered to help you slow down and turn your heart toward Jesus.
          </p>
        </ImageWithText>
      </Section>

      {/* Sabbath */}
      <Section width="narrow" className="text-center bg-white border-y border-gray-200">
        <SectionDivider text="Sabbath" />
        <h2 className="font-serif text-3xl md:text-[38px] font-medium leading-tight">
          Sabbath is more than a day.
        </h2>
        <p className="font-serif text-[19px] leading-relaxed text-charcoal/80 mt-5">
          It is God&rsquo;s invitation to stop striving, delight in His presence, and
          rediscover the life Jesus offers.
        </p>
        <ScriptureQuote
          quote="Come to Me, all you who are weary and burdened, and I will give you rest."
          reference="Matthew 11:28"
        />
        <GhostButton href="/resources#sabbath">Discover Sabbath</GhostButton>
      </Section>

      {/* Join the Journey */}
      <Section width="narrow" className="text-center">
        <SectionDivider text="Join the Journey" />
        <p className="font-serif text-[19px] leading-relaxed text-charcoal/80 mb-8">
          Walk with us &mdash; new worship, teaching, and Sabbath encouragement as it
          is released.
        </p>
        {(site.social.youtube || site.social.facebook) && (
          <div className="flex items-center justify-center gap-4 mb-10">
            {site.social.youtube && (
              <a
                href={site.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="font-sans text-[12px] tracking-[0.2em] uppercase border border-charcoal px-6 py-3 hover:bg-charcoal hover:text-white transition-colors"
              >
                YouTube
              </a>
            )}
            {site.social.facebook && (
              <a
                href={site.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="font-sans text-[12px] tracking-[0.2em] uppercase border border-charcoal px-6 py-3 hover:bg-charcoal hover:text-white transition-colors"
              >
                Facebook
              </a>
            )}
          </div>
        )}
        <NewsletterSignup source="home" />
      </Section>

      {/* Support the Ministry */}
      <CtaBanner
        eyebrow="Support the Ministry"
        title="Partner with us."
        text="If this ministry has encouraged you to experience the rest of Christ, thank you for considering partnering with us."
        cta={{ label: "Ways to Support", href: "/support" }}
      />

      {/* Sabbatical application */}
      <ApplySection />
    </>
  );
}
