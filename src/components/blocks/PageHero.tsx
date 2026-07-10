import Image from "next/image";
import { GhostButton } from "@/components/ui/GhostButton";
import { LineDivider } from "@/components/ui/SectionDivider";

export function PageHero({
  image,
  mobileImage,
  eyebrow,
  title,
  subtitle,
  ctas = [],
  tall = false,
}: {
  image: string;
  mobileImage?: string; // optional different photo below the md breakpoint
  eyebrow?: string;
  title: string;
  subtitle?: string;
  ctas?: { label: string; href: string }[];
  tall?: boolean;
}) {
  return (
    <section
      className={`relative flex items-center justify-center ${
        tall ? "min-h-[85vh]" : "min-h-[45vh] md:min-h-[55vh]"
      }`}
    >
      <Image
        src={image}
        alt=""
        fill
        className={`object-cover ${mobileImage ? "hidden md:block" : ""}`}
        quality={90}
        priority
      />
      {mobileImage && (
        <Image
          src={mobileImage}
          alt=""
          fill
          className="object-cover md:hidden"
          quality={90}
          priority
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/40" />
      <div className="relative z-10 text-center text-white px-6 max-w-3xl py-20">
        {eyebrow && (
          <p className="font-sans text-[12px] tracking-[0.25em] uppercase text-white/85 mb-4">
            {eyebrow}
          </p>
        )}
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-medium leading-tight">
          {title}
        </h1>
        {subtitle && (
          <>
            <LineDivider />
            <p className="font-serif text-lg md:text-[21px] text-white/90 leading-relaxed max-w-2xl mx-auto">
              {subtitle}
            </p>
          </>
        )}
        {ctas.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-4 mt-8">
            {ctas.map((cta, i) => (
              <GhostButton key={cta.href} href={cta.href} variant="light" className={i > 0 ? "border-white/50" : ""}>
                {cta.label}
              </GhostButton>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
