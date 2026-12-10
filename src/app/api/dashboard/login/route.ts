import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  AUTH_COOKIE,
  DashboardNotConfiguredError,
  SESSION_SECONDS,
  createSession,
  isPassword,
} from '@/lib/auth';
import { clientIp, createRateLimit, tooManyRequests } from '@/lib/rate-limit';
import { badRequest, readJson } from '@/lib/request';

// Five wrong passwords lock a client out for fifteen minutes, the right one
// included. Only failures count, and signing in clears them.
const failures = createRateLimit({ max: 5, windowMs: 15 * 60_000 });

export async function POST(req: Request) {
  const client = clientIp(req);
  const wait = failures.retryAfter(client);
  if (wait > 0) return tooManyRequests(wait);

  const body = await readJson(req);
  if (!body.ok) return body.response;
  const { password } = body.fields;
  if (typeof password !== 'string' || password.length > 256) return badRequest('A password is required.');

  // Distinguish "wrong password" from "no password configured" — the second is a
  // deployment fault, and reporting it as a bad password sends whoever hit it
  // hunting for the wrong problem.
  let matches: boolean;
  try {
    matches = await isPassword(password);
  } catch (err) {
    if (err instanceof DashboardNotConfiguredError) {
      console.error(err.message);
      return NextResponse.json(
        { error: 'The dashboard is not configured. Set DASHBOARD_PASSWORD and redeploy.' },
        { status: 503 }
      );
    }
    throw err;
  }

  if (!matches) {
    failures.hit(client);
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  }
  failures.reset(client);

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, await createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: SESSION_SECONDS,
    path: '/',
  });

  return NextResponse.json({ ok: true });
}
