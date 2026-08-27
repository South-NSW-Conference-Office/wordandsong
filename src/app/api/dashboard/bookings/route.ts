import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AUTH_COOKIE, isValidPassword } from '@/lib/auth';
import {
  BookingConflictError,
  deleteBooking,
  setBookingStatus,
} from '@/lib/bookings';
import { DatabaseNotConfiguredError } from '@/lib/db';
import { sendBookingDecision } from '@/lib/mailer';

/**
 * Staff actions on booking requests. Auth is enforced twice on purpose:
 * middleware gates /api/dashboard/* at the edge, and this check makes the
 * route safe even if the middleware matcher is ever edited.
 */

/** Statuses staff may set. 'pending' is where requests start, not a decision. */
const DECISIONS = ['confirmed', 'declined', 'cancelled'] as const;
type Decision = (typeof DECISIONS)[number];

async function isAuthed() {
  const cookieStore = await cookies();
  return isValidPassword(cookieStore.get(AUTH_COOKIE)?.value);
}

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const id = typeof body.id === 'string' ? body.id : '';
  if (!id) {
    return NextResponse.json({ error: 'Missing booking id' }, { status: 400 });
  }

  try {
    if (body.action === 'status') {
      const status = body.status;
      if (typeof status !== 'string' || !DECISIONS.includes(status as Decision)) {
        return NextResponse.json({ error: 'Unknown status' }, { status: 400 });
      }

      const booking = await setBookingStatus(id, status as Decision);
      if (!booking) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
      }

      // The status change is committed; telling the requester is best-effort.
      // Cancellations are deliberately not templated — see sendBookingDecision.
      if (status === 'confirmed' || status === 'declined') {
        try {
          await sendBookingDecision(booking, status);
        } catch (err) {
          console.error(`Booking ${status} email to requester failed:`, err);
        }
      }

      return NextResponse.json({ ok: true, status: booking.status });
    }

    if (body.action === 'delete') {
      const deleted = await deleteBooking(id);
      if (!deleted) {
        return NextResponse.json({ error: 'Booking not found' }, { status: 404 });
      }
      return NextResponse.json({ ok: true });
    }
  } catch (err) {
    if (err instanceof BookingConflictError) {
      // The double-booking guard fired. 409, with a message staff can act on.
      return NextResponse.json({ error: err.message }, { status: 409 });
    }
    if (err instanceof DatabaseNotConfiguredError) {
      console.error(err.message);
      return NextResponse.json({ error: 'The database is not configured.' }, { status: 503 });
    }
    console.error('Booking action failed:', err);
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 });
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
}
