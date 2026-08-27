import { pgEnum, pgTable, date, integer, text, timestamp, uuid, index } from 'drizzle-orm/pg-core';

/**
 * Booking requests for the venue.
 *
 * The model is whole-venue: a group takes the entire property for a run of
 * nights, so any date overlap between two confirmed bookings is a conflict.
 * There is no room inventory to track.
 *
 * Staff hold the authoritative calendar — a request submitted through the site
 * is provisional until someone confirms it. That is why overlapping *requests*
 * are allowed and expected: two groups may well ask for the same week, and
 * choosing between them is a human decision, not one the database should make.
 * Only `confirmed` bookings are held mutually exclusive, and that is enforced by
 * the database itself (see the exclusion constraint in the migration) rather
 * than by application code, because a double-booked venue is a real-world
 * problem and a check that lives only in a request handler is a check that races.
 */

export const bookingStatus = pgEnum('booking_status', [
  'pending',
  'confirmed',
  'declined',
  'cancelled',
]);

export const bookings = pgTable(
  'bookings',
  {
    id: uuid('id').primaryKey().defaultRandom(),

    /**
     * Arrival and departure as calendar dates, not timestamps. A booking is
     * "the 3rd to the 7th", which is the same span regardless of the timezone
     * of whoever is reading it. Storing instants here would make the span shift
     * under a reader in another timezone — a real hazard for a venue in Finland
     * taking bookings from Australia.
     *
     * The span is half-open: `startDate` is the arrival day, `endDate` is the
     * departure day, and the guest does not occupy the venue on `endDate`. So a
     * group leaving on the 7th and another arriving on the 7th do not conflict,
     * and nights = endDate - startDate.
     */
    startDate: date('start_date').notNull(),
    endDate: date('end_date').notNull(),

    groupSize: integer('group_size').notNull(),

    status: bookingStatus('status').notNull().default('pending'),

    contactName: text('contact_name').notNull(),
    contactEmail: text('contact_email').notNull(),
    contactPhone: text('contact_phone'),
    /** The church, school, or group the booking is for, if any. */
    organisation: text('organisation'),
    /** What the function is — retreat, camp, conference, and so on. */
    functionType: text('function_type'),
    /** Anything else the requester wants staff to know. */
    notes: text('notes'),

    submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull().defaultNow(),
    /** When staff last changed the status. Null while still pending. */
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    /** Staff's internal note on the decision. Never shown to the requester. */
    reviewNote: text('review_note'),
  },
  (table) => ({
    // The dashboard's two reads: everything awaiting a decision, and what is
    // confirmed across a date window for the calendar.
    statusIdx: index('bookings_status_idx').on(table.status),
    startDateIdx: index('bookings_start_date_idx').on(table.startDate),
  })
);

export type Booking = typeof bookings.$inferSelect;
export type NewBooking = typeof bookings.$inferInsert;

/**
 * Newsletter subscribers.
 *
 * `email` is unique, and callers normalise to lowercase before writing so that
 * "Foo@example.com" and "foo@example.com" are one person. The constraint is
 * what makes signing up twice harmless: the insert is an upsert that reports
 * whether a row was actually created, so "is this a new subscriber?" is
 * answered atomically by the database rather than by reading the table first
 * and deciding — which races, and which silently stopped working when the
 * previous store kept its list in an ephemeral file.
 *
 * `source` records where someone signed up (footer, home, contact, support)
 * and is kept from the first signup: an existing subscriber returning through
 * a different page does not overwrite how they originally found the ministry.
 */
export const subscribers = pgTable('subscribers', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  source: text('source').notNull().default('website'),
  subscribedAt: timestamp('subscribed_at', { withTimezone: true }).notNull().defaultNow(),
});

export type Subscriber = typeof subscribers.$inferSelect;
