export const AUTH_COOKIE = 'ws_auth';

/**
 * The dashboard password.
 *
 * There is deliberately no production fallback. This gates newsletter subscribers
 * and — if the registration pipeline is ever revived — applicants' names, emails
 * and phone numbers, with export and delete controls behind the same door. A
 * default here would sit in a public repository and so would be no gate at all.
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

export function getPassword(): string {
  const configured = process.env.DASHBOARD_PASSWORD;
  if (configured) return configured;

  if (process.env.NODE_ENV === 'production') {
    throw new DashboardNotConfiguredError();
  }

  return DEV_PASSWORD;
}

/**
 * Whether `candidate` is the dashboard password. Returns false — never throws —
 * when the password is unconfigured, so an unconfigured dashboard denies every
 * request rather than erroring its way into one.
 */
export function isValidPassword(candidate: string | undefined): boolean {
  if (!candidate) return false;
  try {
    return candidate === getPassword();
  } catch {
    return false;
  }
}
