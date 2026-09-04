import { ImageWithText } from "@/components/blocks/ImageWithText";
import { ScriptureQuote } from "@/components/blocks/ScriptureQuote";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";

/* The body of the About page, minus its hero, so the one-page home and the
   standalone /about route render the identical content. */
export function AboutSections() {
  return (
    <>
      {/* Our Story — PLACEHOLDER copy, replace with the ministry's real story */}
      <Section width="wide">
        <ImageWithText image="/images/carousel/songs.jpg" eyebrow="Our Story" title="It began with a song.">
          <p>
            Word &amp; Song grew from a simple conviction: that weary people meet Jesus when
            Scripture and singing come together. What began as evenings of worship and Bible
            study has grown into retreats, recordings, and a community learning to rest.
          </p>
          <p>
            Today the ministry shares worship music, biblical teaching, and Sabbatical
            experiences that invite people to slow down and come to Christ.
          </p>
        </ImageWithText>
      </Section>

      {/* Our Mission */}
      <Section width="narrow" band className="text-center">
        <SectionDivider text="Our Mission" light />
        <p className="font-serif italic text-lg md:text-[28px] leading-relaxed text-white/95">
          Helping people discover the rest of Jesus through worship, Scripture, and Sabbath.
        </p>
      </Section>

      {/* Our Heart */}
      <Section width="narrow" className="text-center">
        <SectionDivider text="Our Heart" />
        <p className="font-serif text-[15px] leading-relaxed text-charcoal/80 md:text-[19px]">
          Our longing is to create spaces — songs, gatherings, retreats — where people encounter
          Christ through worship, biblical teaching, and shared community. Not another program,
          but an invitation: to stop, to listen, and to rest in Him.
        </p>
        <ScriptureQuote
          quote="Be still, and know that I am God."
          reference="Psalm 46:10"
        />
      </Section>
    </>
  );
}
