export type NavItem = { label: string; href: string };

// A single-page booking site: every nav item is an anchor into `/`, and the
// list is ordered as the decision itself runs — what it is, what to bring,
// apply, ask. The standalone /about, /sabbatical, /contact and /worship routes
// still exist and render the same sections, so old links keep working; they are
// just no longer part of the funnel.
export const navItems: NavItem[] = [
  // The one nav item that leaves the single page: a real route with its own
  // hero and metadata, not an anchor into `/`. Keep it a bare path — writing it
  // as "/sabbatical#something" would drag it back into the anchor pattern.
  { label: "Sabbatical", href: "/sabbatical" },
  { label: "The Retreat", href: "/#details" },
  // Targets the section top, not `#apply`: the application sits below the
  // handbook inside the same section, so `#apply` would land mid-block with the
  // handbook scrolled off above it.
  { label: "Apply", href: "/#handbook" },
  { label: "Contact", href: "/#contact" },
];

/**
 * The Sabbatical application, hosted as a Google Form.
 *
 * `hl=en` is load-bearing: the form's own locale is Filipino, so without it
 * applicants get English questions wrapped in Tagalog controls ("I-clear ang
 * pinili", "Iba pa:"). The parameter forces the interface to English for
 * everyone regardless of their browser language. Fixing the locale in the
 * form's own settings would let this be dropped.
 *
 * The form asks which intake the applicant wants, so both intake buttons can
 * point at the same URL. If it ever needs to arrive pre-selected, Google's
 * "Get pre-filled link" produces a per-intake URL to use instead.
 */
export const applyFormUrl =
  "https://docs.google.com/forms/d/e/1FAIpQLScvrE720Ox1xlkqQ-CqVaJrEc-5lLk-gV2KHbVapKc4iI_RCg/viewform?hl=en";

/**
 * The two Sabbatical intakes. Labels and dates are taken from the Google Form's
 * own intake question ("Winter Sabbatical (January 18-28, 2027)" and "Spring
 * Sabbatical (June 7-17, 2027)"), which is the authority — an applicant reads
 * these here and then picks from those options, so the two must not drift. If
 * the form's wording changes, change it here too.
 *
 * This replaced an earlier set of placeholders that had the seasons wrong (Fall
 * and Winter) over ten-week spans, for what is a 10-day retreat.
 *
 * `note` is what distinguishes the two seasons for someone choosing between
 * them; keep it descriptive of the setting, not a promise about the weather.
 */
export type Batch = {
  // WARNING: the keys are legacy identifiers and no longer match the labels.
  // "fall" is the January/Winter intake and "winter" is the June/Spring one.
  // They are opaque plumbing — nothing renders them — but they are also baked
  // into `BatchKey` in lib/types.ts, /api/register and the dashboard's colour
  // coding, so renaming them means touching all four. Read them as "first
  // intake" and "second intake", never as season names.
  key: "fall" | "winter";
  label: string;
  // The card hides each line when unset, so filling them in here is all that's
  // needed.
  dates?: string; // e.g. "Sep 14–24, 2027"
  closes?: string; // e.g. "Applications close 1 March"
  note?: string; // one line on what distinguishes this intake
};

export const sabbaticalBatches: Batch[] = [
  {
    key: "fall",
    label: "Winter",
    dates: "January 18 – 28, 2027",
  },
  {
    key: "winter",
    label: "Spring",
    dates: "June 7 – 17, 2027",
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
    // Keys mirror `sabbaticalBatches`, so the same legacy naming applies:
    // "fall" is the January/Winter intake, "winter" is the June/Spring one.
    key: "fall",
    label: "Winter Handbook",
    title: "Winter Intake — Participant Handbook",
    // "Sabbatical Handbook (Winter) 2027 READY.pdf" as supplied by the ministry,
    // recompressed from 23.9 MB to 2.5 MB (see the Spring entry below for why).
    //
    // KNOWN ERROR IN THE SOURCE PDF, published knowingly: page 5, "Program Start
    // and End Times", reads "begins 15:00 Monday 8th June ... concludes after
    // lunch 14:00 Thursday 18th June" — June dates in the January handbook,
    // carried over from the Spring edition. The rest of the document is
    // correctly wintry (it says "This January 18-28", snow, -15C, winter boots).
    //
    // The weekdays are the proof of what was meant: in 2027 June 8 is a Tuesday
    // and June 18 a Friday, while January 18 IS a Monday and January 28 IS a
    // Thursday. The line should read "Monday 18th January" / "Thursday 28th
    // January". Fix the PDF and replace this file when someone can.
    file: "/documents/sabbatical-participant-handbook-winter-2027.pdf",
  },
  {
    key: "winter",
    label: "Spring Handbook",
    title: "Spring Intake — Participant Handbook",
    // "Sabbatical Handbook (Spring) 2027 READY.pdf" as supplied by the ministry,
    // recompressed from 61 MB to 3.7 MB: its images were full-camera-resolution
    // (a 4032x3024 photo stored as PNG, a 6000x4000 JPEG) for a 10-page A4
    // document. Downsampled to 200 dpi at JPEG q85 — visually identical at any
    // size the page displays. The 61 MB original is the ministry's master copy.
    //
    // If a replacement is ever dropped in, check its size first. Anything over
    // ~10 MB is almost certainly un-downsampled camera images again, and every
    // visitor who opens the handbook pays for it.
    file: "/documents/sabbatical-participant-handbook-spring-2027.pdf",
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
