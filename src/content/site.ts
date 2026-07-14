export type NavItem = { label: string; href: string };

export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Sabbatical", href: "/sabbatical" },
  { label: "Study the Bible", href: "/watch" },
  { label: "Resources", href: "/resources" },
  { label: "Events", href: "/events" },
  { label: "Support", href: "/support" },
  { label: "Contact", href: "/contact" },
];

export type HeroSlide = {
  image: string;
  eyebrow: string;
  title: string;
  caption: string;
  href: string; // the slide's dedicated page
  ctaLabel: string; // label for the carousel button on this slide
};

export const heroSlides: HeroSlide[] = [
  {
    image: "/images/carousel/study.jpg",
    eyebrow: "The Word",
    title: "Study the Word",
    caption: "Scripture opened slowly, together, in the quiet of creation.",
    href: "/watch#teaching",
    ctaLabel: "Study the Bible",
  },
  {
    image: "/images/carousel/nature-walk.jpg",
    eyebrow: "Stillness",
    title: "Walk With Him",
    caption: "Unhurried paths through God's handiwork.",
    href: "/sabbatical",
    ctaLabel: "Find Rest",
  },
  {
    image: "/images/carousel/songs.jpg",
    eyebrow: "Worship",
    title: "Sing His Praise",
    caption: "Evening singalongs around Scripture and song.",
    href: "/worship",
    ctaLabel: "Explore Worship",
  },
  {
    image: "/images/carousel/food.jpg",
    eyebrow: "Nourishment",
    title: "Taste and See",
    caption: "Simple plant-based meals, shared at one table.",
    href: "/taste-and-see",
    ctaLabel: "Come to the Table",
  },
  {
    image: "/images/carousel/massage-rest.jpg",
    eyebrow: "Rest",
    title: "Be Restored",
    caption: "Massage, rest, and space simply to be.",
    href: "/be-restored",
    ctaLabel: "Be Restored",
  },
];

export const site = {
  name: "Word & Song",
  tagline: "Rest in Jesus.",
  subheading:
    "Through Scripture, worship, and the gift of Sabbath, Word & Song helps people rediscover the rest Christ offers.",
  email: "wordandsong@outlook.com",
  // The ministry's channel is "Word and Song with Sandra Entermann" — not a
  // @wordandsong handle (those belong to other people). Confirmed: it hosts the
  // sabbatical video used on this site, and wordandsong.org lists the same
  // contact address as above.
  //
  // Facebook stays null until its URL is confirmed the same way — a null hides
  // every Facebook button, because the site must never link somewhere that isn't ours.
  social: {
    youtube: "https://www.youtube.com/@SandraEntermann" as string | null,
    facebook: null as string | null,
  },
};
