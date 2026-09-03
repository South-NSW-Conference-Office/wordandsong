import { GhostButton } from "@/components/ui/GhostButton";

export function CtaBanner({
  eyebrow,
  title,
  text,
  cta,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  cta: { label: string; href: string };
}) {
  return (
    <section className="bg-forest text-white py-16 md:py-20 px-6 md:px-12 text-center">
      <div className="max-w-2xl mx-auto">
        {eyebrow && (
          <p className="font-sans text-[12px] tracking-[0.25em] uppercase text-white/70 mb-4">
            {eyebrow}
          </p>
        )}
        <h2 className="font-serif text-2xl md:text-[38px] font-medium leading-tight">{title}</h2>
        {text && (
          <p className="font-serif text-[17px] text-white/85 leading-relaxed mt-4 md:text-[19px]">{text}</p>
        )}
        <div className="mt-8">
          <GhostButton href={cta.href} variant="light">
            {cta.label}
          </GhostButton>
        </div>
      </div>
    </section>
  );
}
