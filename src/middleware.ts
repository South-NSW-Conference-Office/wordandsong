import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { AUTH_COOKIE, isValidPassword } from '@/lib/auth';

const PUBLIC_PATHS = ['/dashboard/login', '/api/dashboard/login'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/dashboard') || pathname.startsWith('/api/dashboard')) {
    // Fails closed: an unconfigured DASHBOARD_PASSWORD denies everyone rather
    // than falling back to a value published in this repository.
    if (!isValidPassword(req.cookies.get(AUTH_COOKIE)?.value)) {
      return NextResponse.redirect(new URL('/dashboard/login', req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/dashboard/:path*'],
};
