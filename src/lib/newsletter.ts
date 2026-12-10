import fs from 'fs';
import path from 'path';
import type { Email } from '@/lib/email';

export interface Subscriber {
  id: string;
  email: string;
  source: string; // where they signed up: 'home' | 'footer' | 'support' | …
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

function readAll(): Subscriber[] {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch (err: unknown) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
      fs.writeFileSync(DATA_FILE, '[]');
      return [];
    }
    throw err;
  }
}

function writeAll(data: Subscriber[]) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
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
export function saveSubscriber(email: Email, source = 'website'): 'created' | 'existing' | 'full' {
  const all = readAll();
  const normalized = email.trim().toLowerCase();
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
