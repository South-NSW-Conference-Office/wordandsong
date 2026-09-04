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
  as: Heading = "h2",
  compact = false,
  light = false,
}: {
  image: string;
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
  cta?: { label: string; href: string };
  imageRight?: boolean;
  aspect?: keyof typeof aspects;
  // The block is normally a section inside a page that already has an h1, so
  // h2 is the right default. Pass "h1" when this block opens a page that has no
  // hero above it — otherwise that page ends up with no h1 at all.
  as?: "h1" | "h2";
  // Smaller heading and body, for a page that wants the block to sit quietly
  // rather than lead. Off by default so existing uses are unchanged.
  compact?: boolean;
  // For placing the block on a `band` Section. The body copy sets an explicit
  // charcoal, so without this it renders dark-on-forest and is unreadable —
  // the same trap that made the VideoGrid titles white-on-white.
  light?: boolean;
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
        {eyebrow && <SectionDivider text={eyebrow} light={light} />}
        <Heading
          className={`font-serif font-medium leading-tight ${
            compact ? "text-xl md:text-[27px] mb-3" : "text-2xl md:text-[38px] mb-5"
          }`}
        >
          {title}
        </Heading>
        <div
          className={`font-serif leading-relaxed space-y-4 ${
            light ? "text-white/85" : "text-charcoal/80"
          } ${compact ? "text-[15px] md:text-[16px]" : "text-[17px] md:text-[19px]"}`}
        >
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
