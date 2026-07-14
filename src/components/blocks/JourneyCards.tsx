import Image from "next/image";
import Link from "next/link";

type JourneyCard = {
  eyebrow: string;
  title: string;
  detail: string;
  href: string;
  image: string;
};

const cards: JourneyCard[] = [
  {
    eyebrow: "Worship",
    title: "Watch Worship",
    detail: "Songs, playlists, and albums that turn the heart toward Jesus.",
    href: "/worship",
    image: "/images/cards/worship.jpg",
  },
  {
    eyebrow: "Learn",
    title: "Explore Teaching",
    detail: "Bible teaching and preaching centred on Jesus and Sabbath.",
    href: "/watch#teaching",
    image: "/images/cards/learn.jpg",
  },
  {
    eyebrow: "Rest",
    title: "Learn More",
    detail: "The Word & Song Sabbatical — ten unhurried days to be with Him.",
    href: "/sabbatical",
    image: "/images/cards/rest.jpg",
  },
];

export function JourneyCards() {
  return (
    <div className="grid gap-8 md:grid-cols-3 max-w-5xl mx-auto">
      {cards.map((card) => (
        <Link
          key={card.title}
          href={card.href}
          className="group relative block aspect-square overflow-hidden rounded border border-gray-200 shadow-xl"
        >
          <Image
            src={card.image}
            alt=""
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            quality={85}
            className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10 transition-colors duration-500 group-hover:from-black/80" />

          <div className="absolute inset-x-0 bottom-0 p-7 text-white">
            <p className="font-sans text-[11px] tracking-[0.3em] uppercase text-white/75 mb-2">
              {card.eyebrow}
            </p>
            <h3 className="font-serif text-[28px] font-medium leading-tight">
              {card.title}
            </h3>

            {/* Detail — always visible on touch screens, revealed on hover from md up */}
            <div className="md:max-h-0 md:opacity-0 md:overflow-hidden md:transition-all md:duration-500 md:ease-out md:group-hover:max-h-32 md:group-hover:opacity-100">
              <span className="block w-10 h-px bg-white/50 my-3" />
              <p className="font-serif italic text-[17px] leading-relaxed text-white/90">
                {card.detail}
              </p>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
