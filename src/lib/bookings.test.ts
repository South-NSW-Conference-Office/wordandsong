import { describe, expect, it } from 'vitest';
import { venue } from '@/content/venue';
import {
  nightsBetween,
  pgErrorCode,
  spansOverlap,
  validateBookingRequest,
} from '@/lib/bookings';

/**
 * A fixed "now" so lead-time assertions do not drift with the calendar —
 * `validateBookingRequest` takes it as a parameter for exactly this reason.
 *
 * Limits are read from `content/venue.ts` rather than hard-coded, so these
 * tests keep testing the *rules* once the real venue replaces the placeholder
 * and its capacity and stay lengths change.
 */
const NOW = new Date('2026-01-01T00:00:00Z');
const DAY = 86_400_000;
const at = (days: number) => new Date(NOW.getTime() + days * DAY).toISOString().slice(0, 10);

/** Comfortably inside every rule; individual tests break one thing at a time. */
const okDays = venue.stay.leadTimeDays + 10;
const valid = () => ({
  startDate: at(okDays),
  endDate: at(okDays + 3),
  groupSize: venue.capacity.min,
  contactName: 'Grace Chapel',
  contactEmail: 'grace@example.com',
});

/** The error message for a field, or undefined when that field was accepted. */
function errorFor(input: Record<string, unknown>, field: string): string | undefined {
  const result = validateBookingRequest(input, NOW);
  return result.ok ? undefined : result.errors[field];
}

describe('validateBookingRequest', () => {
  it('accepts a well-formed request', () => {
    const result = validateBookingRequest(valid(), NOW);
    expect(result.ok).toBe(true);
  });

  it('trims text and turns blank optional fields into null', () => {
    const result = validateBookingRequest(
      { ...valid(), contactName: '  Grace Chapel  ', contactPhone: '   ', notes: '' },
      NOW
    );
    if (!result.ok) throw new Error('expected the request to be valid');
    expect(result.value.contactName).toBe('Grace Chapel');
    expect(result.value.contactPhone).toBeNull();
    expect(result.value.notes).toBeNull();
  });

  it('requires a name and a usable email address', () => {
    expect(errorFor({ ...valid(), contactName: '   ' }, 'contactName')).toBeDefined();
    expect(errorFor({ ...valid(), contactEmail: 'grace at example' }, 'contactEmail')).toBeDefined();
    expect(errorFor({ ...valid(), contactEmail: '' }, 'contactEmail')).toBeDefined();
  });

  describe('dates', () => {
    // Regression: `new Date('2026-02-31')` does not throw, it rolls over into
    // March. Without the round-trip check in parseIsoDate this was accepted and
    // silently became a booking for the wrong dates.
    it('rejects a date that does not exist', () => {
      expect(errorFor({ ...valid(), startDate: '2026-02-31' }, 'startDate')).toBe(
        'That is not a valid date.'
      );
    });

    it('rejects dates that are not ISO format', () => {
      expect(errorFor({ ...valid(), startDate: '01/02/2026' }, 'startDate')).toBeDefined();
      expect(errorFor({ ...valid(), startDate: '2026-2-1' }, 'startDate')).toBeDefined();
    });

    it('rejects departure before arrival', () => {
      expect(
        errorFor({ ...valid(), startDate: at(okDays + 3), endDate: at(okDays) }, 'endDate')
      ).toBe('Departure must be after arrival.');
    });

    it('rejects a zero-night stay', () => {
      const day = at(okDays);
      expect(errorFor({ ...valid(), startDate: day, endDate: day }, 'endDate')).toBeDefined();
    });

    it('rejects a stay longer than the venue allows', () => {
      const tooLong = venue.stay.maxNights + 1;
      expect(
        errorFor({ ...valid(), startDate: at(okDays), endDate: at(okDays + tooLong) }, 'endDate')
      ).toContain('maximum stay');
    });

    it('enforces the lead time, inclusive of the boundary day', () => {
      const lead = venue.stay.leadTimeDays;
      expect(errorFor({ ...valid(), startDate: at(lead - 1), endDate: at(lead + 2) }, 'startDate'))
        .toBeDefined();
      // Exactly the lead time away is soon enough.
      expect(errorFor({ ...valid(), startDate: at(lead), endDate: at(lead + 2) }, 'startDate'))
        .toBeUndefined();
    });
  });

  describe('group size', () => {
    it('accepts the numeric string a form actually submits', () => {
      const result = validateBookingRequest({ ...valid(), groupSize: '12' }, NOW);
      if (!result.ok) throw new Error('expected a numeric string to be accepted');
      expect(result.value.groupSize).toBe(12);
    });

    it('rejects sizes outside the venue capacity', () => {
      expect(errorFor({ ...valid(), groupSize: venue.capacity.max + 1 }, 'groupSize')).toContain(
        'at most'
      );
      expect(errorFor({ ...valid(), groupSize: venue.capacity.min - 1 }, 'groupSize')).toBeDefined();
    });

    it('rejects fractional groups', () => {
      expect(errorFor({ ...valid(), groupSize: 2.5 }, 'groupSize')).toBeDefined();
    });

    // Number('') and Number(null) are both 0, so a blank field would read as a
    // deliberate "zero guests" rather than a missing answer if the empty cases
    // were not screened out before conversion.
    it('treats blank and missing sizes as unanswered, not as zero', () => {
      expect(errorFor({ ...valid(), groupSize: '' }, 'groupSize')).toBeDefined();
      expect(errorFor({ ...valid(), groupSize: '   ' }, 'groupSize')).toBeDefined();
      expect(errorFor({ ...valid(), groupSize: null }, 'groupSize')).toBeDefined();
      expect(errorFor({ ...valid(), groupSize: undefined }, 'groupSize')).toBeDefined();
    });
  });

  it('reports every problem at once rather than one at a time', () => {
    const result = validateBookingRequest(
      { startDate: 'nonsense', endDate: '', groupSize: '', contactName: '', contactEmail: 'no' },
      NOW
    );
    if (result.ok) throw new Error('expected the request to be rejected');
    expect(Object.keys(result.errors).sort()).toEqual(
      ['contactEmail', 'contactName', 'endDate', 'groupSize', 'startDate'].sort()
    );
  });
});

describe('nightsBetween', () => {
  it('counts nights, not days, across the half-open span', () => {
    expect(nightsBetween('2026-06-03', '2026-06-07')).toBe(4);
    expect(nightsBetween('2026-06-03', '2026-06-04')).toBe(1);
    expect(nightsBetween('2026-06-03', '2026-06-03')).toBe(0);
  });

  it('counts correctly across a month boundary', () => {
    expect(nightsBetween('2026-09-28', '2026-10-02')).toBe(4);
  });

  it('is unaffected by daylight saving transitions', () => {
    // Northern-hemisphere DST ends inside this span; a local-time
    // implementation would produce 2.958… days and round wrong.
    expect(nightsBetween('2026-10-24', '2026-10-27')).toBe(3);
  });
});

describe('spansOverlap', () => {
  // This must agree exactly with the database's exclusion constraint, or the
  // dashboard's advisory badges and the confirm button would disagree.
  it('detects overlapping stays', () => {
    expect(spansOverlap('2026-06-03', '2026-06-07', '2026-06-05', '2026-06-09')).toBe(true);
  });

  it('treats a shared changeover day as free', () => {
    // One group departs the 7th, the next arrives the 7th.
    expect(spansOverlap('2026-06-03', '2026-06-07', '2026-06-07', '2026-06-10')).toBe(false);
  });

  it('detects one stay entirely inside another', () => {
    expect(spansOverlap('2026-06-01', '2026-06-30', '2026-06-10', '2026-06-12')).toBe(true);
  });

  it('reports separate stays as not overlapping', () => {
    expect(spansOverlap('2026-06-01', '2026-06-05', '2026-07-01', '2026-07-05')).toBe(false);
  });

  it('does not care which span is passed first', () => {
    const a = ['2026-06-03', '2026-06-07'] as const;
    const b = ['2026-06-05', '2026-06-09'] as const;
    expect(spansOverlap(...a, ...b)).toBe(spansOverlap(...b, ...a));
  });
});

describe('pgErrorCode', () => {
  // Regression: Drizzle wraps driver errors in a DrizzleQueryError whose own
  // `code` is absent, with the real pg error at `.cause`. Reading only the top
  // level turned the exclusion constraint's 23P01 into a generic 500, so a
  // clashing confirmation showed staff "something went wrong" instead of
  // "those dates clash". Found by clicking the button, not by unit tests —
  // hence this one.
  it('reads a code from the error itself', () => {
    expect(pgErrorCode({ code: '23P01' })).toBe('23P01');
  });

  it('reads a code the driver hid one level down, as Drizzle does', () => {
    const wrapped = Object.assign(new Error('Failed query'), {
      cause: Object.assign(new Error('conflicting key value'), { code: '23P01' }),
    });
    expect(pgErrorCode(wrapped)).toBe('23P01');
  });

  it('walks more than one layer of wrapping', () => {
    expect(pgErrorCode({ cause: { cause: { code: '40P01' } } })).toBe('40P01');
  });

  it('returns undefined when there is no code to find', () => {
    expect(pgErrorCode(new Error('plain'))).toBeUndefined();
    expect(pgErrorCode(null)).toBeUndefined();
    expect(pgErrorCode('a string')).toBeUndefined();
  });

  it('terminates on a self-referencing cause chain', () => {
    const loop: { cause?: unknown } = {};
    loop.cause = loop;
    expect(pgErrorCode(loop)).toBeUndefined();
  });
});
