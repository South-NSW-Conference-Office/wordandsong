import Image from "next/image";
import Link from "next/link";
import { GhostButton } from "@/components/ui/GhostButton";

export function PageHero({
  image,
  mobileImage,
  logo,
  eyebrow,
  title,
  subtitle,
  children,
  ctas = [],
  tall = false,
}: {
  image: string;
  mobileImage?: string; // optional different photo below the md breakpoint
  // A wordmark standing in for the heading — rendered inside the h1, so the
  // page still has one when there is no text title.
  logo?: { src: string; width: number; height: number; alt: string };
  eyebrow?: string;
  title?: string; // omit for a photo-only hero
  subtitle?: string;
  children?: React.ReactNode; // richer hero content, e.g. a batch chooser
  // `subtle` renders the link without a border, for secondary actions that
  // shouldn't compete with the primary one.
  ctas?: { label: string; href: string; subtle?: boolean }[];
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
      {(logo || eyebrow || title || subtitle || children || ctas.length > 0) && (
      <div className="relative z-10 text-center text-white px-6 max-w-3xl py-20">
        {logo && (
          <h1>
            <Image
              src={logo.src}
              alt={logo.alt}
              width={logo.width}
              height={logo.height}
              className="w-48 sm:w-80 md:w-[480px] object-contain mx-auto mb-4 md:mb-5"
              priority
            />
          </h1>
        )}
        {eyebrow && (
          <p className="font-sans text-[10px] md:text-[12px] tracking-[0.2em] md:tracking-[0.25em] uppercase text-white/85 mb-3 md:mb-4">
            {eyebrow}
          </p>
        )}
        {title && (
          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-medium leading-tight">
            {title}
          </h1>
        )}
        {subtitle && (
          <p className="font-serif text-[14px] md:text-[21px] text-white/90 leading-relaxed max-w-2xl mx-auto mt-4 md:mt-5">
            {subtitle}
          </p>
        )}
        {children}
        {ctas.length > 0 && (
          // Stacked on a phone, side by side from md up
          <div className="flex flex-col md:flex-row md:flex-wrap items-center justify-center gap-y-1 md:gap-y-3 md:gap-x-8 mt-6 md:mt-8">
            {ctas.map((cta) =>
              cta.subtle ? (
                <Link
                  key={cta.label}
                  href={cta.href}
                  // py-2 gives the bare text link a thumb-sized hit area.
                  className="font-sans text-[10px] md:text-[12px] tracking-[0.15em] md:tracking-[0.2em] uppercase text-white/80 hover:text-white transition-colors py-2"
                >
                  {cta.label}
                </Link>
              ) : (
                <GhostButton key={cta.label} href={cta.href} variant="light">
                  {cta.label}
                </GhostButton>
              )
            )}
          </div>
        )}
      </div>
      )}
    </section>
  );
}
