import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/blocks/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { GhostButton } from "@/components/ui/GhostButton";
import { events, getEvent } from "@/content/events";

export function generateStaticParams() {
  return events.map((event) => ({ slug: event.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const event = getEvent(params.slug);
  if (!event) return {};
  return { title: event.title, description: event.description };
}

export default function EventPage({ params }: { params: { slug: string } }) {
  const event = getEvent(params.slug);
  if (!event) notFound();

  return (
    <>
      <PageHero
        image={event.image ?? "/images/banner.jpeg"}
        eyebrow={`${event.dates} · ${event.location}`}
        title={event.title}
      />
      <Section width="narrow">
        <SectionDivider text="The Details" />
        <div className="font-serif text-[19px] leading-relaxed text-charcoal/80 space-y-5">
          {event.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
        {event.registrationUrl && (
          <div className="text-center mt-10">
            <GhostButton href={event.registrationUrl} variant="solid">
              {event.registrationLabel ?? "Register"}
            </GhostButton>
          </div>
        )}
        <div className="text-center mt-6">
          <GhostButton href="/events" className="border-charcoal/40 text-charcoal/70">
            All Events
          </GhostButton>
        </div>
      </Section>
    </>
  );
}
