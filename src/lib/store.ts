import fs from 'fs';
import path from 'path';
import type { Registration } from './types';


// Vercel's project dir is read-only — use /tmp in production
const DATA_FILE = process.env.VERCEL
  ? '/tmp/registrations.json'
  : path.join(process.cwd(), 'data', 'registrations.json');

function readAll(): Registration[] {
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

function writeAll(data: Registration[]) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

export function getRegistrations(): Registration[] {
  try {
    return readAll();
  } catch {
    return [];
  }
}

/**
 * Build the record without touching the filesystem.
 *
 * Split from persistence deliberately: the notification email is the durable
 * record of an application, so the caller must be able to send it even if the
 * disk write is going to fail.
 */
export function buildRegistration(
  data: Omit<Registration, 'id' | 'submittedAt' | 'status'>
): Registration {
  return {
    ...data,
    id: crypto.randomUUID(),
    submittedAt: new Date().toISOString(),
    status: 'pending',
  };
}

/** Append an already-built record. Throws if the file can't be written. */
export function persistRegistration(registration: Registration): void {
  const all = readAll();
  writeAll([...all, registration]);
}

/** Build and persist in one step — for callers that don't need them apart. */
export function saveRegistration(
  data: Omit<Registration, 'id' | 'submittedAt' | 'status'>
): Registration {
  const registration = buildRegistration(data);
  persistRegistration(registration);
  return registration;
}

export function updateRegistrationStatus(id: string, status: Registration['status']): boolean {
  const all = readAll();
  const idx = all.findIndex((r) => r.id === id);
  if (idx === -1) return false;
  all[idx].status = status;
  writeAll(all);
  return true;
}

export function deleteRegistration(id: string): boolean {
  const all = readAll();
  const filtered = all.filter((r) => r.id !== id);
  if (filtered.length === all.length) return false;
  writeAll(filtered);
  return true;
}
