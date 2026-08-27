import { desc } from 'drizzle-orm';
import { getDb } from '@/lib/db';
import { subscribers, type Subscriber } from '@/lib/db/schema';

/**
 * Newsletter subscribers.
 *
 * This used to keep a JSON file — `data/subscribers.json` locally and
 * `/tmp/subscribers.json` on Vercel. `/tmp` is ephemeral and per-instance, so
 * every signup was lost on the next redeploy or cold start, and the dashboard's
 * list was permanently near-empty. Worse, the "have we seen this address
 * before?" check read that same vanishing file, so a returning subscriber
 * looked new again and staff got a duplicate notification.
 *
 * Both problems are storage problems, so both are fixed by storing it properly:
 * rows in Postgres, with a unique constraint on the address doing the
 * deduplication.
 *
 * There was no data to migrate — the old store could never retain any.
 */

export type { Subscriber };

/** Trim and lowercase, so one person is one row however they typed it. */
export const normaliseEmail = (email: string) => email.trim().toLowerCase();

/**
 * Permissive enough to accept real addresses, strict enough to catch typing a
 * name into the box. The only true test of an address is whether mail arrives.
 */
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The normalised address, or null if it is not usable.
 *
 * Normalisation happens *before* the pattern runs. Checking the raw value
 * first meant a pasted address with a trailing space failed `^[^\s@]+` and
 * came back as invalid — on a form that sits in the site footer, so on every
 * page. Keeping the two steps together in one function is what stops them
 * drifting back apart.
 */
export function normaliseAndValidateEmail(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const normalised = normaliseEmail(raw);
  return EMAIL_RE.test(normalised) ? normalised : null;
}

/** Newest first, for the dashboard. */
export async function getSubscribers(): Promise<Subscriber[]> {
  return getDb().select().from(subscribers).orderBy(desc(subscribers.subscribedAt));
}

/**
 * Record a signup.
 *
 * `created` distinguishes a genuinely new subscriber from a repeat, and the
 * caller uses it to decide whether to notify staff. It comes from an upsert
 * rather than a lookup-then-insert: `ON CONFLICT DO NOTHING ... RETURNING`
 * yields a row only when one was actually inserted, so two simultaneous
 * signups from the same address cannot both be reported as new.
 *
 * A repeat signup keeps the original row untouched — including its `source`,
 * which records where the ministry first reached that person.
 */
export async function saveSubscriber(
  email: string,
  source = 'website'
): Promise<{ subscriber: Subscriber; created: boolean }> {
  const normalised = normaliseEmail(email);
  const db = getDb();

  const [inserted] = await db
    .insert(subscribers)
    .values({ email: normalised, source })
    .onConflictDoNothing({ target: subscribers.email })
    .returning();

  if (inserted) return { subscriber: inserted, created: true };

  // Nothing inserted means the address is already on the list. Read the
  // existing row so callers still get the subscriber back.
  const existing = await db.query.subscribers.findFirst({
    where: (s, { eq }) => eq(s.email, normalised),
  });

  // Defensive: only reachable if the row vanished between the two statements.
  if (!existing) throw new Error(`Subscriber ${normalised} could not be stored or found.`);

  return { subscriber: existing, created: false };
}
