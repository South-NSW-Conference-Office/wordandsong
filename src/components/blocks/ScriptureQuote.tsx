/** A verse set on the forest band: light text, and a quieter reference. */
export function ScriptureQuote({ quote, reference }: { quote: string; reference: string }) {
  return (
    <blockquote className="text-center max-w-2xl mx-auto py-6">
      <p className="font-serif italic text-xl md:text-[28px] leading-relaxed text-white/95">
        &ldquo;{quote}&rdquo;
      </p>
      <cite className="block not-italic font-sans text-[12px] tracking-[0.25em] uppercase mt-5 text-white/70">
        {reference}
      </cite>
    </blockquote>
  );
}
