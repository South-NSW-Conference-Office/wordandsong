export type NavItem = { label: string; href: string };

// A single-page booking site: every nav item is an anchor into `/`, and the
// list is ordered as the decision itself runs — what it is, what to bring,
// apply, ask. The standalone /about, /sabbatical, /contact and /worship routes
// still exist and render the same sections, so old links keep working; they are
// just no longer part of the funnel.
export const navItems: NavItem[] = [
  { label: "The Retreat", href: "/#details" },
  // Targets the section top, not `#apply`: the application sits below the
  // handbook inside the same section, so `#apply` would land mid-block with the
  // handbook scrolled off above it.
  { label: "Apply", href: "/#handbook" },
  { label: "Contact", href: "/#contact" },
];

/**
 * The two Sabbatical intakes. `dates` and `closes` are PLACEHOLDERS until the
 * ministry confirms them — fill them in here rather than in any component.
 * `note` is what distinguishes the two seasons for someone choosing between
 * them; keep it descriptive of the setting, not a promise about the weather.
 */
export type Batch = {
  key: "fall" | "winter";
  label: string;
  // Both omitted until the ministry confirms them; the card hides each line
  // when unset, so filling them in here is all that's needed.
  dates?: string; // e.g. "Sep 14–24, 2027"
  closes?: string; // e.g. "Applications close 1 March"
  note?: string; // one line on what distinguishes this intake
};

export const sabbaticalBatches: Batch[] = [
  {
    key: "fall",
    label: "Fall",
    dates: "Jan 10 – March 20",
  },
  {
    key: "winter",
    label: "Winter",
    dates: "June 1 – Aug 15",
  },
];

/**
 * The participant handbooks. `file` is deliberately optional: a handbook with
 * no file yet renders as "not available" rather than an empty PDF frame and a
 * download link that 404s. Drop the PDF into /public/documents and add the path
 * here to switch one on — nothing else needs changing.
 */
export type Handbook = {
  key: string;
  label: string; // the toggle button
  title: string;
  file?: string;
};

export const handbooks: Handbook[] = [
  {
    key: "fall",
    label: "Fall Handbook",
    title: "Fall Intake — Participant Handbook",
    // NOTE: this is the existing "Participant Handbook 2026" PDF, assigned to
    // Fall because Fall is the first intake. Confirm with the ministry that it
    // is the Fall one and not the Winter one before this goes live.
    file: "/documents/sabbatical-participant-handbook-2026.pdf",
  },
  {
    key: "winter",
    label: "Winter Handbook",
    title: "Winter Intake — Participant Handbook",
  },
];

/**
 * The photo carousel in the retreat section. One slide per thing the retreat
 * actually includes, mirroring the icon row above it — the icons name them,
 * these show them. Captions are the ministry's own copy from those icons.
 */
export type GallerySlide = { image: string; title: string; caption: string };

export const retreatGallery: GallerySlide[] = [
  {
    image: "/images/carousel/massage-rest.jpg",
    title: "A room prepared for you.",
    caption:
      "Shared and private rooms available — all meals and the full program included.",
  },
  {
    image: "/images/carousel/songs.jpg",
    title: "Evening singalongs.",
    caption: "Worship together, not through a screen.",
  },
  {
    image: "/images/carousel/study.jpg",
    title: "Time in the Word.",
    caption: "Unhurried, thoughtful time in Scripture.",
  },
  {
    image: "/images/carousel/nature-walk.jpg",
    title: "Room to breathe.",
    caption: "Forests, lakes, and space to walk without hurrying.",
  },
  {
    image: "/images/carousel/food.jpg",
    title: "Meals made with care.",
    caption: "Nourishing, simple, plant-based, shared around one table.",
  },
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
