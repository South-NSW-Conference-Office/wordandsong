import type { Metadata } from "next";
import { PageHero } from "@/components/blocks/PageHero";
import { Section } from "@/components/ui/Section";
import { SectionDivider } from "@/components/ui/SectionDivider";
import BookingRequestForm from "@/components/BookingRequestForm";
import { site } from "@/content/site";
import { venue, isVenueConfirmed } from "@/content/venue";

export const metadata: Metadata = {
  title: "Book the Venue",
  description: "Request dates to bring your group for a retreat, camp, or gathering.",
};

/**
 * The venue booking page.
 *
 * The gate is here rather than inside the form so that while the venue is
 * unconfirmed the form is never sent to the browser at all — no fields to fill
 * in, nothing to submit. `/api/bookings` refuses requests independently, so
 * this is presentation, not enforcement.
 *
 * The page is deliberately not in `navItems` yet. It should only join the
 * navigation once the venue is real.
 */
export default function BookPage() {
  const open = isVenueConfirmed();

  return (
    <>
      <PageHero
        image="/images/banner.jpeg"
        title="Book the Venue"
        subtitle={
          open
            ? "Bring your group for a retreat, camp, or gathering."
            : "Coming soon."
        }
      />

      <Section width="default">
        {open ? (
          <div className="grid gap-12 md:grid-cols-[1fr_280px]">
            <div>
              <SectionDivider text="Request Your Dates" />
              <p className="font-serif text-[18px] leading-relaxed text-charcoal/80 mb-8">
                Tell us when you would like to come and who you are bringing. We
                will check the dates against our calendar and write back to you —
                a request is not a confirmed booking until we reply.
              </p>
              <BookingRequestForm />
            </div>

            <aside className="content-start space-y-10">
              <div>
                <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-charcoal/50 mb-2">
                  Where
                </p>
                <p className="font-serif text-[19px] text-charcoal">
                  {venue.location}
                </p>
              </div>
              <div>
                <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-charcoal/50 mb-2">
                  Group Size
                </p>
                <p className="font-serif text-[19px] text-charcoal">
                  {venue.capacity.min}–{venue.capacity.max} guests
                </p>
              </div>
              <div>
                <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-charcoal/50 mb-2">
                  Questions
                </p>
                <a
                  href={`mailto:${site.email}`}
                  className="font-serif text-[19px] text-charcoal hover:text-forest transition-colors break-all"
                >
                  {site.email}
                </a>
              </div>
            </aside>
          </div>
        ) : (
          <div className="max-w-xl">
            <SectionDivider text="Not Open Yet" />
            <p className="font-serif text-[18px] leading-relaxed text-charcoal/80 mb-6">
              We are not taking venue bookings just yet. If you would like to
              bring a group, write to us and we will let you know as soon as
              dates open.
            </p>
            <a
              href={`mailto:${site.email}`}
              className="inline-block bg-forest text-white font-sans text-[12px] tracking-[0.2em] uppercase px-8 py-4 hover:bg-forest/90 transition-colors"
            >
              Get in Touch
            </a>
          </div>
        )}
      </Section>
    </>
  );
}
