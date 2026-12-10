import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_COOKIE, isValidSession } from '@/lib/auth';

// Exact paths. A prefix match would also open every future path that merely
// starts with the login page's, such as a login-history page.
const PUBLIC_PATHS = new Set(['/dashboard/login', '/api/dashboard/login']);

export async function middleware(req: NextRequest) {
  if (PUBLIC_PATHS.has(req.nextUrl.pathname)) return NextResponse.next();

  // Fails closed: with DASHBOARD_PASSWORD unset, no session verifies.
  if (!(await isValidSession(req.cookies.get(AUTH_COOKIE)?.value))) {
    return NextResponse.redirect(new URL('/dashboard/login', req.url));
  }
  return NextResponse.next();
}

export const config = {
  // Not the edge runtime: a session is valid only while lib/auth.ts's store on
  // disk still lists it, so that signing out can end it.
  runtime: 'nodejs',
  matcher: ['/dashboard/:path*', '/api/dashboard/:path*'],
};
