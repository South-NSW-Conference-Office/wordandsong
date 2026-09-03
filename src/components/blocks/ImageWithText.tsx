import Image from "next/image";
import { GhostButton } from "@/components/ui/GhostButton";
import { SectionDivider } from "@/components/ui/SectionDivider";

// Static class strings — Tailwind cannot see interpolated ones.
const aspects = {
  landscape: "aspect-[4/3]",
  portrait: "aspect-[3/4]",
  square: "aspect-square",
} as const;

export function ImageWithText({
  image,
  eyebrow,
  title,
  children,
  cta,
  imageRight = false,
  aspect = "landscape",
}: {
  image: string;
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
  cta?: { label: string; href: string };
  imageRight?: boolean;
  aspect?: keyof typeof aspects;
}) {
  return (
    <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
      <div
        className={`relative ${aspects[aspect]} rounded overflow-hidden ${
          imageRight ? "md:order-2" : ""
        }`}
      >
        <Image src={image} alt="" fill className="object-cover" quality={85} />
      </div>
      <div className={imageRight ? "md:order-1" : ""}>
        {eyebrow && <SectionDivider text={eyebrow} />}
        <h2 className="font-serif text-2xl md:text-[38px] font-medium leading-tight mb-5">
          {title}
        </h2>
        <div className="font-serif text-[17px] leading-relaxed text-charcoal/80 space-y-4 md:text-[19px]">
          {children}
        </div>
        {cta && (
          <div className="mt-8">
            <GhostButton href={cta.href}>{cta.label}</GhostButton>
          </div>
        )}
      </div>
    </div>
  );
}
