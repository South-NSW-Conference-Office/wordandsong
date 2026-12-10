import Link from "next/link";
import { sabbaticalBatches } from "@/content/site";

/**
 * The two intakes as one large target each, split by a hairline rule, so the
 * choice of season *is* the call to action rather than a small button buried
 * under it. Sits inside PageHero, so everything here is styled white-on-photo.
 */
export function BatchChooser() {
  return (
    // Two columns at every width — stacked, the second intake fell below the
    // fold on a phone, so only one of the two was ever visible.
    <div className="mt-8 md:mt-10 mx-auto max-w-3xl grid grid-cols-2 divide-x divide-white/20">
      {sabbaticalBatches.map((batch) => (
        <Link
          key={batch.key}
          // Lands on the combined handbook + application section rather than
          // jumping straight to the form: the handbook is what most people want
          // to read before applying, and it sits directly above the intake
          // buttons in the same section.
          href="#handbook"
          aria-label={`Apply for the ${batch.label} intake`}
          className="group block px-3 sm:px-14 py-5 md:py-7 text-center transition-colors hover:bg-white/[0.07]"
        >
          <p className="font-sans text-[10px] md:text-[11px] tracking-[0.2em] md:tracking-[0.25em] uppercase text-cream">
            {batch.label}
          </p>

          {batch.dates && (
            <p className="font-serif text-[15px] md:text-[30px] leading-tight mt-1.5 md:mt-2">
              {batch.dates}
            </p>
          )}

          {batch.note && (
            <p className="font-serif text-[13px] italic text-white/70 leading-relaxed mt-2 md:text-[15px]">
              {batch.note}
            </p>
          )}

          {batch.closes && (
            <p className="font-sans text-[10px] tracking-[0.2em] uppercase text-white/55 mt-3">
              {batch.closes}
            </p>
          )}

          <span className="inline-flex items-center gap-1.5 md:gap-2 mt-3 md:mt-5 font-sans text-[10px] md:text-[12px] tracking-[0.15em] md:tracking-[0.2em] uppercase text-white/90 group-hover:text-white">
            Apply
            <span className="border-b border-white/50 w-4 md:w-6 transition-all duration-300 group-hover:w-8 md:group-hover:w-10 group-hover:border-white" />
          </span>
        </Link>
      ))}
    </div>
  );
}
