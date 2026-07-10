export function LineDivider() {
  return (
    <div className="flex items-center justify-center gap-2 my-4">
      <span className="block w-8 h-[1px] bg-gold" />
      <span className="block w-8 h-[1px] bg-gold" />
      <span className="block w-8 h-[1px] bg-gold" />
    </div>
  );
}

export function SectionDivider({ text, light = false }: { text: string; light?: boolean }) {
  const lineColor = light ? "bg-white/40" : "bg-charcoal/20";
  const textColor = light ? "text-white" : "text-charcoal";
  return (
    <div className="flex items-center justify-center gap-4 mb-10">
      <span className={`block w-16 h-[1px] ${lineColor}`} />
      <span className={`font-sans text-xs tracking-[0.25em] uppercase ${textColor}`}>{text}</span>
      <span className={`block w-16 h-[1px] ${lineColor}`} />
    </div>
  );
}
