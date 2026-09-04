import Image from "next/image";
import { GhostButton } from "@/components/ui/GhostButton";

export type CardItem = {
  title: string;
  text: string;
  cta: { label: string; href: string };
  image?: string;
  icon?: React.ReactNode;
};

export function CardGrid({ items }: { items: CardItem[] }) {
  return (
    <div className="grid gap-8 md:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.title}
          className="bg-white border border-gray-200 shadow-xl rounded overflow-hidden flex flex-col"
        >
          {item.image && (
            <div className="relative aspect-[4/3]">
              <Image src={item.image} alt="" fill className="object-cover" quality={85} />
            </div>
          )}
          <div className="p-8 flex flex-col flex-1 text-center">
            {item.icon && <div className="flex justify-center mb-4">{item.icon}</div>}
            <h3 className="font-serif text-xl font-medium mb-3 md:text-2xl">{item.title}</h3>
            <p className="font-serif text-[15px] leading-relaxed text-charcoal/75 flex-1 md:text-[17px]">
              {item.text}
            </p>
            <div className="mt-6">
              <GhostButton href={item.cta.href}>{item.cta.label}</GhostButton>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
