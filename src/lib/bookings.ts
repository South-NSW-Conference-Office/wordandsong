import { and, desc, eq, sql } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import { bookings, type Booking } from '@/lib/db/schema';
import { venue } from '@/content/venue';

/**
 * Booking request rules and storage.
 *
 * Validation lives here rather than in the route so the form and the endpoint
 * apply the same rules from the same source — and so the limits come from
 * `content/venue.ts`, which is where they will be corrected once the venue is
 * confirmed.
 *
 * The database enforces the invariants that must never be violated (ordered
 * dates, positive group size, no overlapping confirmations). What is checked
 * here is the softer policy layer: lead time, stay length, capacity, and
 * well-formed input. The two overlap deliberately — the database is the
 * backstop, this is the part that can produce a readable message.
 */

/** Raw, untrusted input as it arrives from the form. */
export type BookingRequestInput = {
  startDate?: unknown;
  endDate?: unknown;
  groupSize?: unknown;
  contactName?: unknown;
  contactEmail?: unknown;
  contactPhone?: unknown;
  organisation?: unknown;
  functionType?: unknown;
  notes?: unknown;
};

export type ValidBookingRequest = {
  startDate: string;
  endDate: string;
  groupSize: number;
  contactName: string;
  contactEmail: string;
  contactPhone: string | null;
  organisation: string | null;
  functionType: string | null;
  notes: string | null;
};

/** Field name -> message. Field is '' for errors about the request as a whole. */
export type ValidationErrors = Record<string, string>;

export type ValidationResult =
  | { ok: true; value: ValidBookingRequest }
  | { ok: false; errors: ValidationErrors };

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parse a YYYY-MM-DD string into a UTC-midnight Date, or null if it is not a
 * real calendar date. `new Date('2026-02-31')` does not throw — it rolls over
 * into March — so the round-trip check below is what actually rejects it.
 */
function parseIsoDate(value: string): Date | null {
  if (!ISO_DATE.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10) === value ? parsed : null;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Today at UTC midnight. Lead time is measured in whole calendar days. */
function todayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function asTrimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function orNull(value: unknown): string | null {
  const trimmed = asTrimmedString(value);
  return trimmed === '' ? null : trimmed;
}

/**
 * A deliberately permissive email check: one @, something either side, a dot in
 * the domain. Anything stricter rejects addresses that are actually valid, and
 * the only real test of an address is whether mail to it arrives.
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateBookingRequest(
  input: BookingRequestInput,
  now: Date = todayUtc()
): ValidationResult {
  const errors: ValidationErrors = {};

  const contactName = asTrimmedString(input.contactName);
  if (!contactName) errors.contactName = 'Please give us a name to reply to.';

  const contactEmail = asTrimmedString(input.contactEmail);
  if (!contactEmail) errors.contactEmail = 'Please give us an email address.';
  else if (!EMAIL.test(contactEmail)) errors.contactEmail = 'That does not look like an email address.';

  const startRaw = asTrimmedString(input.startDate);
  const endRaw = asTrimmedString(input.endDate);
  const start = startRaw ? parseIsoDate(startRaw) : null;
  const end = endRaw ? parseIsoDate(endRaw) : null;

  if (!startRaw) errors.startDate = 'Please choose an arrival date.';
  else if (!start) errors.startDate = 'That is not a valid date.';

  if (!endRaw) errors.endDate = 'Please choose a departure date.';
  else if (!end) errors.endDate = 'That is not a valid date.';

  if (start && end) {
    const nights = Math.round((end.getTime() - start.getTime()) / DAY_MS);

    if (nights < 1) {
      errors.endDate = 'Departure must be after arrival.';
    } else if (nights < venue.stay.minNights) {
      errors.endDate = `The minimum stay is ${venue.stay.minNights} night${venue.stay.minNights === 1 ? '' : 's'}.`;
    } else if (nights > venue.stay.maxNights) {
      errors.endDate = `The maximum stay is ${venue.stay.maxNights} nights.`;
    }

    const earliest = new Date(now.getTime() + venue.stay.leadTimeDays * DAY_MS);
    if (start.getTime() < earliest.getTime()) {
      errors.startDate = `Please book at least ${venue.stay.leadTimeDays} days ahead.`;
    }
  }

  // Accept a number or the string a form sends, but nothing else — `Number('')`
  // is 0 and `Number(null)` is 0, and neither should read as "no guests given".
  const rawSize = input.groupSize;
  const groupSize =
    typeof rawSize === 'number'
      ? rawSize
      : typeof rawSize === 'string' && rawSize.trim() !== ''
        ? Number(rawSize)
        : NaN;

  if (!Number.isFinite(groupSize) || !Number.isInteger(groupSize)) {
    errors.groupSize = 'Please tell us how many people are coming.';
  } else if (groupSize < venue.capacity.min) {
    errors.groupSize = `The venue takes at least ${venue.capacity.min} guest${venue.capacity.min === 1 ? '' : 's'}.`;
  } else if (groupSize > venue.capacity.max) {
    errors.groupSize = `The venue takes at most ${venue.capacity.max} guests.`;
  }

  if (Object.keys(errors).length > 0) return { ok: false, errors };

  return {
    ok: true,
    value: {
      startDate: startRaw,
      endDate: endRaw,
      groupSize,
      contactName,
      contactEmail,
      contactPhone: orNull(input.contactPhone),
      organisation: orNull(input.organisation),
      functionType: orNull(input.functionType),
      notes: orNull(input.notes),
    },
  };
}

/** Nights between two YYYY-MM-DD dates. */
export function nightsBetween(startDate: string, endDate: string): number {
  const start = parseIsoDate(startDate);
  const end = parseIsoDate(endDate);
  if (!start || !end) return 0;
  return Math.round((end.getTime() - start.getTime()) / DAY_MS);
}

export async function createBookingRequest(value: ValidBookingRequest): Promise<Booking> {
  const [row] = await getDb().insert(bookings).values(value).returning();
  return row;
}

/**
 * Overlap between two half-open [start, end) spans. YYYY-MM-DD strings compare
 * lexicographically in date order, so no parsing is needed. This is the same
 * comparison the database's exclusion constraint makes — kept identical so the
 * advisory badges in the dashboard and the hard refusal at confirmation time
 * can never disagree about what "overlaps" means.
 */
export function spansOverlap(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/** Confirming these dates would clash with an already-confirmed booking. */
export class BookingConflictError extends Error {
  constructor() {
    super('Those dates clash with a booking that is already confirmed.');
    this.name = 'BookingConflictError';
  }
}

const PG_EXCLUSION_VIOLATION = '23P01';
const PG_DEADLOCK_DETECTED = '40P01';

/**
 * The Postgres error code, wherever the driver put it. Drizzle wraps the pg
 * error in a DrizzleQueryError whose own `code` is absent — the real error
 * with `code: '23P01'` sits at `.cause`. Verified against a live confirm that
 * clashed: reading only the top-level code turned the constraint's refusal
 * into a generic 500. Walk the cause chain so the mapping survives however
 * many layers wrap it.
 */
export function pgErrorCode(err: unknown): string | undefined {
  let current: unknown = err;
  for (let depth = 0; depth < 5 && typeof current === 'object' && current !== null; depth++) {
    const { code, cause } = current as { code?: unknown; cause?: unknown };
    if (typeof code === 'string') return code;
    current = cause;
  }
  return undefined;
}

/**
 * Change a booking's status. Returns the updated row, or null if the id does
 * not exist. Throws BookingConflictError when confirming would double-book.
 *
 * Two error shapes mean "conflict", and both were observed against a real
 * database (see the schema commit): a clean exclusion violation when the other
 * confirmation committed first, and a deadlock when the two ran truly
 * simultaneously. A deadlock aborts this transaction but says nothing about
 * who won, so it is retried once — the retry runs after the other transaction
 * has finished, and either succeeds (the other one was aborted too) or fails
 * with the exclusion violation, which then reads as the conflict it is. Staff
 * should see "those dates clash", never a raw deadlock message.
 */
export async function setBookingStatus(
  id: string,
  status: Booking['status'],
  reviewNote?: string
): Promise<Booking | null> {
  const runUpdate = async () => {
    const [row] = await getDb()
      .update(bookings)
      .set({
        status,
        reviewedAt: new Date(),
        ...(reviewNote !== undefined ? { reviewNote } : {}),
      })
      .where(eq(bookings.id, id))
      .returning();
    return row ?? null;
  };

  try {
    return await runUpdate();
  } catch (err) {
    const code = pgErrorCode(err);
    if (code === PG_EXCLUSION_VIOLATION) throw new BookingConflictError();
    if (code === PG_DEADLOCK_DETECTED) {
      try {
        return await runUpdate();
      } catch (retryErr) {
        const retryCode = pgErrorCode(retryErr);
        if (retryCode === PG_EXCLUSION_VIOLATION || retryCode === PG_DEADLOCK_DETECTED) {
          throw new BookingConflictError();
        }
        throw retryErr;
      }
    }
    throw err;
  }
}

export async function deleteBooking(id: string): Promise<boolean> {
  const rows = await getDb()
    .delete(bookings)
    .where(eq(bookings.id, id))
    .returning({ id: bookings.id });
  return rows.length > 0;
}

/** Newest first. The dashboard's main list. */
export async function listBookingRequests(): Promise<Booking[]> {
  return getDb().select().from(bookings).orderBy(desc(bookings.submittedAt));
}

/**
 * Confirmed bookings overlapping the given span, using the same half-open
 * comparison as the database constraint. Advisory only — it tells staff a
 * request clashes with something already confirmed; the constraint is what
 * actually prevents the clash.
 */
export async function findConfirmedOverlapping(
  startDate: string,
  endDate: string
): Promise<Booking[]> {
  return getDb()
    .select()
    .from(bookings)
    .where(
      and(
        eq(bookings.status, 'confirmed'),
        sql`daterange(${bookings.startDate}, ${bookings.endDate}, '[)')
            && daterange(${startDate}::date, ${endDate}::date, '[)')`
      )
    );
}
