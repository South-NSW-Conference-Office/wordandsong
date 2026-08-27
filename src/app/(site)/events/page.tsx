import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { EventCard } from "@/components/blocks/EventCard";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import { events } from "@/content/events";

export const metadata: Metadata = {
  title: "Events",
  description:
    "Upcoming Sabbaticals, speaking engagements, conferences, and special events from Word & Song.",
};

export default function EventsPage() {
  return (
    <>
      <PageHero
        image="/images/banner.jpeg"
        mobileImage="/images/cards/worship.jpg"
        title="Events"
        subtitle="Sabbaticals, gatherings, and places we'll be — come and join us."
      />
      <Section width="wide">
        <SectionDivider text="Upcoming" />
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.slug} event={event} />
          ))}
        </div>
      </Section>
    </>
  );
}
