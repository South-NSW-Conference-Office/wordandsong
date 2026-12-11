import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AUTH_COOKIE, endSession } from '@/lib/auth';

export async function POST() {
  const cookieStore = await cookies();
  // Ended on the server too, or a copy of the cookie would still open the
  // dashboard until it expired.
  await endSession(cookieStore.get(AUTH_COOKIE)?.value);
  cookieStore.delete(AUTH_COOKIE);
  return NextResponse.json({ ok: true });
}
