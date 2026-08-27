export function ScriptureQuote({
  quote,
  reference,
  light = false,
}: {
  quote: string;
  reference: string;
  light?: boolean;
}) {
  return (
    <blockquote className="text-center max-w-2xl mx-auto py-6">
      <p
        className={`font-serif italic text-2xl md:text-[28px] leading-relaxed ${
          light ? "text-white/95" : "text-charcoal"
        }`}
      >
        &ldquo;{quote}&rdquo;
      </p>
      <cite
        className={`block not-italic font-sans text-[12px] tracking-[0.25em] uppercase mt-5 ${
          light ? "text-gold" : "text-gold"
        }`}
      >
        {reference}
      </cite>
    </blockquote>
  );
}
