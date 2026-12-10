import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AUTH_COOKIE, DashboardNotConfiguredError, getPassword } from '@/lib/auth';
import { readJson } from '@/lib/request';

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body.ok) return body.response;
  const { password } = body.fields;

  // Distinguish "wrong password" from "no password configured" — the second is a
  // deployment fault, and reporting it as a bad password sends whoever hit it
  // hunting for the wrong problem.
  let expected: string;
  try {
    expected = getPassword();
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

  if (password !== expected) {
    return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, expected, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  });

  return NextResponse.json({ ok: true });
}
