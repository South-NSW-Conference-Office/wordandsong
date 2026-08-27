import { describe, expect, it } from 'vitest';
import { normaliseAndValidateEmail, normaliseEmail } from '@/lib/newsletter';

describe('normaliseEmail', () => {
  it('lowercases and trims so one person is one row', () => {
    expect(normaliseEmail('  GRACE@Example.COM  ')).toBe('grace@example.com');
    expect(normaliseEmail('grace@example.com')).toBe('grace@example.com');
  });
});

describe('normaliseAndValidateEmail', () => {
  // Regression: the route used to run the pattern against the raw value, and
  // the pattern rejects surrounding whitespace — so a pasted address with a
  // trailing space came back as "A valid email address is required". The form
  // is in the site footer, so that rejection was on every page. Normalisation
  // must happen first; keeping both steps in one function is what stops them
  // drifting apart again.
  it('accepts an address with surrounding whitespace', () => {
    expect(normaliseAndValidateEmail('  grace@example.com  ')).toBe('grace@example.com');
  });

  it('accepts an address typed in mixed case', () => {
    expect(normaliseAndValidateEmail('GRACE@Example.COM')).toBe('grace@example.com');
  });

  it('returns the normalised address, so callers store and notify the same value', () => {
    expect(normaliseAndValidateEmail(' Mixed@Example.com ')).toBe('mixed@example.com');
  });

  it('rejects things that are not addresses', () => {
    expect(normaliseAndValidateEmail('not an email')).toBeNull();
    expect(normaliseAndValidateEmail('grace@example')).toBeNull();
    expect(normaliseAndValidateEmail('@example.com')).toBeNull();
    expect(normaliseAndValidateEmail('')).toBeNull();
    expect(normaliseAndValidateEmail('   ')).toBeNull();
  });

  it('rejects values that are not strings at all', () => {
    expect(normaliseAndValidateEmail(null)).toBeNull();
    expect(normaliseAndValidateEmail(undefined)).toBeNull();
    expect(normaliseAndValidateEmail(42)).toBeNull();
    expect(normaliseAndValidateEmail({ email: 'grace@example.com' })).toBeNull();
  });
});
