import { NextResponse } from 'next/server';

type Window = { count: number; resetAt: number };

// Past this many tracked clients, expired windows are swept on the next new one.
const SWEEP_AT = 10_000;

/**
 * Counts attempts per client in fixed windows, in this process's memory. A
 * restart forgets the counts, which only errs towards letting people in.
 */
export function createRateLimit({ max, windowMs }: { max: number; windowMs: number }) {
  const windows = new Map<string, Window>();

  function current(client: string, now: number): Window | undefined {
    const window = windows.get(client);
    if (window && window.resetAt <= now) {
      windows.delete(client);
      return undefined;
    }
    return window;
  }

  return {
    /** Seconds until `client` may try again, or 0 while it is under the limit. */
    retryAfter(client: string, now = Date.now()): number {
      const window = current(client, now);
      return window && window.count >= max ? Math.ceil((window.resetAt - now) / 1000) : 0;
    },

    hit(client: string, now = Date.now()): void {
      const window = current(client, now);
      if (window) {
        window.count++;
        return;
      }
      if (windows.size >= SWEEP_AT) {
        windows.forEach(({ resetAt }, key) => {
          if (resetAt <= now) windows.delete(key);
        });
      }
      windows.set(client, { count: 1, resetAt: now + windowMs });
    },

    reset(client: string): void {
      windows.delete(client);
    },
  };
}

/**
 * The client's address. nginx-proxy overwrites X-Real-IP with the address it
 * accepted the connection from, and the container is reachable only through
 * it, so a client cannot pick its own. Without the header (a local `next
 * start`) every request shares one budget.
 */
export function clientIp(req: Request): string {
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

export function tooManyRequests(retryAfterSeconds: number) {
  return NextResponse.json(
    { error: 'Too many attempts. Please try again later.' },
    { status: 429, headers: { 'Retry-After': String(retryAfterSeconds) } }
  );
}
