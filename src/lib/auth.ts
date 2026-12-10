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

// Middleware verifies sessions on the edge runtime, which has no node:crypto,
// so everything below is Web Crypto.
const encoder = new TextEncoder();
let signingKey: Promise<CryptoKey> | undefined;

/**
 * The HMAC key that signs sessions, stretched from the password with PBKDF2
 * once per process, so that a stolen session cookie is no quick way to guess
 * the password offline. Throws DashboardNotConfiguredError when
 * the password is unset.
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

const base64url = (bytes: ArrayBuffer) =>
  btoa(String.fromCharCode(...Array.from(new Uint8Array(bytes))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

const fromBase64url = (text: string) =>
  Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

// `<expiry in unix seconds>.<HMAC-SHA256 of the expiry>`. The last character of
// 32 bytes in base64url carries two padding bits, which must be zero; any
// other spelling of the same bytes is refused.
const SESSION = /^(\d{10,12})\.([\w-]{42}[AEIMQUYcgkosw048])$/;

/** A session cookie value that expires SESSION_SECONDS from now. */
export async function createSession(now = Date.now()): Promise<string> {
  const expires = String(Math.floor(now / 1000) + SESSION_SECONDS);
  const mac = await crypto.subtle.sign('HMAC', await sessionKey(), encoder.encode(expires));
  return `${expires}.${base64url(mac)}`;
}

/**
 * Whether `cookie` is an unexpired session this server signed. Never throws:
 * with the password unset nothing verifies, so the dashboard fails closed.
 */
export async function isValidSession(cookie: string | undefined, now = Date.now()): Promise<boolean> {
  const match = cookie?.match(SESSION);
  if (!match || Number(match[1]) * 1000 <= now) return false;
  try {
    return await crypto.subtle.verify('HMAC', await sessionKey(), fromBase64url(match[2]), encoder.encode(match[1]));
  } catch {
    return false;
  }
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
