/**
 * PLACEHOLDER CONTENT — the venue is not confirmed.
 *
 * The booking system is being built before the venue is settled, so this module
 * exists to keep every venue-specific fact in one place. When the real venue is
 * known, edit this file and set `confirmed: true`; nothing else should need to
 * change.
 *
 * Two rules, both inherited from the content rules in CLAUDE.md:
 *
 * 1. The values below are deliberately *not* plausible. No invented venue name,
 *    address, or photograph — a placeholder that looks real is one that gets
 *    shipped by accident.
 *
 * 2. `confirmed` gates display. Anything rendering venue content to a visitor
 *    must check it and hide itself when false, the same way the Worship tabs and
 *    featured playlist hide rather than render an empty shell. Booking requests
 *    should not be solicited for a venue that does not yet exist.
 *
 * The numbers under `capacity` and `stay` are placeholders too, but they are the
 * ones the booking form validates against, so they are set to conservative
 * values rather than nonsense — a form that rejects nothing is harder to spot
 * as unfinished than one that rejects sensibly.
 */

export type Venue = {
  /** False until the real venue is confirmed. Gates all public display. */
  confirmed: boolean;
  name: string;
  location: string;
  summary: string;
  /** Paragraphs for the venue's own page. */
  description: string[];
  /** Group sizes the venue can host. The booking form validates against these. */
  capacity: { min: number; max: number };
  /** Stay-length rules the booking form validates against. */
  stay: {
    minNights: number;
    maxNights: number;
    /** How many days ahead a request must be made. */
    leadTimeDays: number;
  };
  /** Paths under /public, or remote hosts allowlisted in next.config.mjs. */
  images: string[];
  amenities: string[];
};

export const venue: Venue = {
  confirmed: false,

  name: "[Venue name to be confirmed]",
  location: "[Location to be confirmed]",
  summary: "[One-line description of the venue to be confirmed]",
  description: [
    "[Venue description to be confirmed — what the property is, what a group",
    "staying here can expect, and what makes it suited to multi-day functions.]",
  ],

  capacity: { min: 1, max: 40 },

  stay: {
    minNights: 1,
    maxNights: 30,
    leadTimeDays: 7,
  },

  // Empty on purpose. A stock photograph standing in for the venue is exactly
  // the kind of plausible placeholder that survives to production.
  images: [],

  amenities: [],
};

/**
 * Whether venue content may be shown to visitors, and whether booking requests
 * may be accepted. Prefer this over reading `venue.confirmed` directly so the
 * check reads the same everywhere.
 */
export const isVenueConfirmed = () => venue.confirmed;
