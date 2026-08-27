import Image from "next/image";
import Link from "next/link";
import type { Event } from "@/content/events";
import { GhostButton } from "@/components/ui/GhostButton";

export function EventCard({ event }: { event: Event }) {
  return (
    <div className="bg-white border border-gray-200 shadow-xl rounded overflow-hidden flex flex-col">
      {event.image && (
        <Link href={`/events/${event.slug}`} className="relative aspect-[16/9] block">
          <Image src={event.image} alt="" fill className="object-cover" quality={85} />
        </Link>
      )}
      <div className="p-8 flex flex-col flex-1">
        <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-gold mb-2">
          {event.dates} &middot; {event.location}
        </p>
        <h3 className="font-serif text-2xl font-medium leading-snug mb-3">
          <Link href={`/events/${event.slug}`} className="hover:text-forest transition-colors">
            {event.title}
          </Link>
        </h3>
        <p className="font-serif text-[17px] leading-relaxed text-charcoal/75 flex-1">
          {event.description}
        </p>
        <div className="mt-6">
          <GhostButton href={`/events/${event.slug}`}>Learn More</GhostButton>
        </div>
      </div>
    </div>
  );
}
