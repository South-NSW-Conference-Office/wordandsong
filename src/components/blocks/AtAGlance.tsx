import { sabbaticalBatches } from "@/content/site";

/**
 * A four-up facts strip for directly beneath a hero: where, how long, when and
 * how much, before the visitor has scrolled into any prose.
 *
 * The intake dates are read from `sabbaticalBatches` rather than written here,
 * so this cannot drift from the batch chooser, the handbooks or the Google
 * Form the way the old hard-coded placeholders did.
 *
 * Deliberately not a `<Section>`: it is a thin band flush against the hero, and
 * Section's vertical rhythm would open a gap that defeats the point.
 */
export function AtAGlance() {
  const intakes = sabbaticalBatches
    .map((b) => b.label)
    .join(" & ");
  const dates = sabbaticalBatches
    .map((b) => b.dates)
    .filter(Boolean)
    .join("  ·  ");

  const items: { label: string; value: string; note: string }[] = [
    {
      label: "Where",
      value: "Koivikko, Mikkeli",
      note: "Eastern Finland, on a lake",
    },
    {
      label: "How long",
      value: "Ten days",
      note: "Monday 15:00 to Thursday lunch",
    },
    {
      label: "Intakes",
      value: `${intakes} 2027`,
      note: dates || "Dates to be confirmed",
    },
    {
      label: "From",
      value: "€990",
      note: "All-inclusive, per person",
    },
  ];

  return (
    <section
      aria-label="At a glance"
      className="bg-cream border-b border-charcoal/10 px-6 md:px-12 py-8 md:py-10"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8">
        {items.map((item) => (
          <div key={item.label}>
            <p className="font-sans text-[10px] tracking-[0.24em] uppercase text-gold">
              {item.label}
            </p>
            <p className="font-serif text-[19px] md:text-[21px] text-charcoal leading-snug mt-1.5">
              {item.value}
            </p>
            <p className="font-serif text-[13px] text-charcoal/60 mt-1">
              {item.note}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
