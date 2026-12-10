import fs from 'fs';
import path from 'path';

export const AUTH_COOKIE = 'ws_auth';

/** How long a dashboard session lasts. Changing DASHBOARD_PASSWORD ends every session at once. */
export const SESSION_SECONDS = 12 * 60 * 60;

/**
 * The dashboard password.
 *
 * There is deliberately no production fallback. This gates the newsletter
 * subscriber list and its export. A default here would sit in a public
 * repository and so would be no gate at all.
 *
 * Unset in production is a misconfiguration, not a mode of operation, so this
 * throws rather than guessing. Callers are expected to fail closed: middleware
 * refuses entry, and the login route reports the misconfiguration instead of
 * pretending the password was merely wrong.
 *
 * Local development falls back to a fixed value so `npm run dev` works without a
 * .env file. It is not a secret and must never be relied on outside development.
 */
const DEV_PASSWORD = 'dev-only-not-a-secret';

export class DashboardNotConfiguredError extends Error {
  constructor() {
    super('DASHBOARD_PASSWORD is not set — the dashboard is disabled.');
    this.name = 'DashboardNotConfiguredError';
  }
}

function getPassword(): string {
  const configured = process.env.DASHBOARD_PASSWORD;
  if (configured) return configured;

  if (process.env.NODE_ENV === 'production') {
    throw new DashboardNotConfiguredError();
  }

  return DEV_PASSWORD;
}

const encoder = new TextEncoder();
let signingKey: Promise<CryptoKey> | undefined;

/**
 * The HMAC key, stretched from the password with PBKDF2 once per process, so
 * that a session cookie and the session store are no quick way to guess the
 * password offline. It compares passwords and names the sessions in the store,
 * so changing the password orphans every stored session. Throws
 * DashboardNotConfiguredError when the password is unset.
 */
function sessionKey(): Promise<CryptoKey> {
  signingKey ??= crypto.subtle
    .importKey('raw', encoder.encode(getPassword()), 'PBKDF2', false, ['deriveKey'])
    .then((password) =>
      crypto.subtle.deriveKey(
        { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode('wordandsong-dashboard-session'), iterations: 600_000 },
        password,
        { name: 'HMAC', hash: 'SHA-256', length: 256 },
        false,
        ['sign', 'verify']
      )
    );
  return signingKey;
}

const base64url = (bytes: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...Array.from(new Uint8Array(bytes))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

/**
 * The sessions that are signed in: the HMAC of each session cookie, mapped to
 * when it expires in unix seconds. Middleware runs on the Node.js runtime and
 * reads this on every dashboard request, so ending a session here ends every
 * copy of its cookie at once. The file holds no cookie, so reading it opens no
 * session.
 */
type Sessions = Record<string, number>;

const SESSIONS_FILE = path.join(process.cwd(), 'data', 'sessions.json');

/** The unexpired sessions. A missing or unreadable store has none, so the dashboard fails closed. */
function readSessions(now: number): Sessions {
  let stored: unknown;
  try {
    stored = JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf-8'));
  } catch {
    return {};
  }
  if (!stored || typeof stored !== 'object') return {};
  return Object.fromEntries(
    Object.entries(stored).filter(([, expires]) => typeof expires === 'number' && expires * 1000 > now)
  );
}

// A temporary file renamed into place, as in lib/newsletter.ts. Two sign-ins
// in the same instant can still drop one of them, which then signs in again.
function writeSessions(sessions: Sessions) {
  fs.mkdirSync(path.dirname(SESSIONS_FILE), { recursive: true });
  const temporary = `${SESSIONS_FILE}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, JSON.stringify(sessions));
  fs.renameSync(temporary, SESSIONS_FILE);
}

// A session cookie is 32 random bytes in base64url.
const SESSION = /^[\w-]{43}$/;

async function storeKey(cookie: string): Promise<string> {
  return base64url(await crypto.subtle.sign('HMAC', await sessionKey(), encoder.encode(cookie)));
}

/** Starts a session that lasts SESSION_SECONDS and returns its cookie value. */
export async function createSession(now = Date.now()): Promise<string> {
  const cookie = base64url(crypto.getRandomValues(new Uint8Array(32)));
  const sessions = readSessions(now);
  sessions[await storeKey(cookie)] = Math.floor(now / 1000) + SESSION_SECONDS;
  writeSessions(sessions);
  return cookie;
}

/**
 * Whether `cookie` names a session that has neither expired nor been ended.
 * Never throws: with the password unset nothing verifies, so the dashboard
 * fails closed.
 */
export async function isValidSession(cookie: string | undefined, now = Date.now()): Promise<boolean> {
  if (!cookie || !SESSION.test(cookie)) return false;
  try {
    return Object.hasOwn(readSessions(now), await storeKey(cookie));
  } catch {
    return false;
  }
}

/** Ends the session `cookie` names, if it names one, for every copy of the cookie. */
export async function endSession(cookie: string | undefined, now = Date.now()): Promise<void> {
  if (!cookie || !SESSION.test(cookie)) return;
  const sessions = readSessions(now);
  const key = await storeKey(cookie);
  if (!Object.hasOwn(sessions, key)) return;
  delete sessions[key];
  writeSessions(sessions);
}

/**
 * Whether `candidate` is the dashboard password. Both are signed and
 * subtle.verify compares the results, in constant time. Throws
 * DashboardNotConfiguredError when the password is unset.
 */
export async function isPassword(candidate: string): Promise<boolean> {
  const key = await sessionKey();
  const expected = await crypto.subtle.sign('HMAC', key, encoder.encode(getPassword()));
  return crypto.subtle.verify('HMAC', key, expected, encoder.encode(candidate));
}
