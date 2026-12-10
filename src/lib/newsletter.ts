import fs from 'fs';
import path from 'path';
import type { Email } from '@/lib/email';

export interface Subscriber {
  id: string;
  email: string;
  source: string; // where they signed up, e.g. 'footer'
  subscribedAt: string;
}

// Far beyond any list this site will gather. Without a cap, a flood of fake
// signups grows the file, and every request's read and rewrite of it, for ever.
const MAX_SUBSCRIBERS = 5000;

// Vercel's project dir is read-only, so use /tmp there.
// /tmp is ephemeral and per-instance — the SMTP notification is the durable
// record. If the list starts to matter, move this to a real database.
const DATA_FILE = process.env.VERCEL
  ? '/tmp/subscribers.json'
  : path.join(process.cwd(), 'data', 'subscribers.json');

// `source` was saved unchecked until signups were validated, so an older
// record can hold any JSON value there.
type StoredSubscriber = Omit<Subscriber, 'source'> & { source: unknown };

function readAll(): Subscriber[] {
  let stored: StoredSubscriber[];
  try {
    stored = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw err;
  }
  // Shown as text on the dashboard and in its CSV export, where any other value crashes.
  return stored.map((s) => ({ ...s, source: typeof s.source === 'string' ? s.source : 'unknown' }));
}

// Write a temporary file and rename it into place: the rename is atomic, so a
// crash mid-write leaves the old list intact instead of a truncated one.
function writeAll(data: Subscriber[]) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  const temporary = `${DATA_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(data, null, 2));
  fs.renameSync(temporary, DATA_FILE);
}

export function getSubscribers(): Subscriber[] {
  try {
    return readAll();
  } catch {
    return [];
  }
}

// Idempotent: a repeat email is 'existing', so signing up twice is harmless and
// never sends a duplicate notification.
export function saveSubscriber(email: Email, source: string): 'created' | 'existing' | 'full' {
  const all = readAll();
  const normalized = email.toLowerCase();
  if (all.some((s) => s.email === normalized)) return 'existing';
  if (all.length >= MAX_SUBSCRIBERS) return 'full';

  const subscriber: Subscriber = {
    id: crypto.randomUUID(),
    email: normalized,
    source,
    subscribedAt: new Date().toISOString(),
  };
  writeAll([...all, subscriber]);
  return 'created';
}
