import Image from "next/image";
import { SectionDivider } from "@/components/ui/SectionDivider";

export function ImageWithText({
  image,
  eyebrow,
  title,
  children,
  imageRight = false,
  light = false,
}: {
  image: string;
  eyebrow?: string;
  title: string;
  children: React.ReactNode;
  imageRight?: boolean;
  // For placing the block on a `band` Section. The body copy sets an explicit
  // charcoal, so without this it renders dark-on-forest and is unreadable —
  // the same trap that made the VideoGrid titles white-on-white.
  light?: boolean;
}) {
  return (
    <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center">
      <div
        className={`relative aspect-[4/3] rounded overflow-hidden ${
          imageRight ? "md:order-2" : ""
        }`}
      >
        <Image src={image} alt="" fill className="object-cover" quality={85} />
      </div>
      <div className={imageRight ? "md:order-1" : ""}>
        {eyebrow && <SectionDivider text={eyebrow} light={light} />}
        <h2 className="font-serif font-medium leading-tight text-xl md:text-[27px] mb-3">
          {title}
        </h2>
        <div
          className={`font-serif leading-relaxed space-y-4 text-[15px] md:text-[16px] ${
            light ? "text-white/85" : "text-charcoal/80"
          }`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
