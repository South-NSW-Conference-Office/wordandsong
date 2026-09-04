export function Testimonial({
  quote,
  name,
  detail,
  light = false,
}: {
  quote: string;
  name: string;
  detail?: string;
  light?: boolean;
}) {
  return (
    <figure
      className={`p-8 md:p-10 text-center ${
        light ? "" : "bg-white border border-gray-200 shadow-xl"
      }`}
    >
      <blockquote
        className={`font-serif italic text-lg md:text-[22px] leading-relaxed ${
          light ? "text-white/95" : "text-charcoal/85"
        }`}
      >
        &ldquo;{quote}&rdquo;
      </blockquote>
      <figcaption className="mt-5">
        <span
          className={`font-sans text-[12px] tracking-[0.2em] uppercase ${
            light ? "text-white" : "text-charcoal"
          }`}
        >
          {name}
        </span>
        {detail && (
          <span
            className={`block font-serif text-[14px] mt-1 ${
              light ? "text-white/70" : "text-charcoal/60"
            } md:text-[15px]`}
          >
            {detail}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
