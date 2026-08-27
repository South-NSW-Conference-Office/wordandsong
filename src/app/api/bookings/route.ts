import { NextResponse } from 'next/server';
import { createBookingRequest, validateBookingRequest } from '@/lib/bookings';
import { DatabaseNotConfiguredError } from '@/lib/db';
import { sendBookingAcknowledgement, sendBookingRequestNotification } from '@/lib/mailer';
import { isVenueConfirmed } from '@/content/venue';

/**
 * Accepts a request to book the venue.
 *
 * The order here matters, and differs deliberately from the old
 * /api/register: the booking is written to the database first, and only then
 * are emails attempted. Storage is durable now, so a failed send loses a
 * notification rather than the booking — which is why the failure is logged and
 * swallowed rather than failing the request. When storage was /tmp, that same
 * shape meant the requester saw success while every trace of them evaporated.
 *
 * A failed *write*, by contrast, is a hard error: there is nothing left to
 * recover from, so the requester must be told it did not work.
 */
export async function POST(req: Request) {
  if (!isVenueConfirmed()) {
    // The venue is a placeholder. Taking bookings for it would be taking
    // bookings for somewhere that does not exist.
    return NextResponse.json(
      { error: 'Bookings are not open yet.' },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  // Honeypot: a field hidden from people but filled in by naive bots. Answer
  // as though it worked — telling a bot it was caught only teaches the author.
  if (typeof (body as Record<string, unknown>).website === 'string' &&
      (body as Record<string, unknown>).website !== '') {
    return NextResponse.json({ ok: true });
  }

  const result = validateBookingRequest(body as Record<string, unknown>);
  if (!result.ok) {
    return NextResponse.json({ errors: result.errors }, { status: 422 });
  }

  let booking;
  try {
    booking = await createBookingRequest(result.value);
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      console.error(err.message);
      return NextResponse.json(
        { error: 'Bookings are temporarily unavailable. Please email us instead.' },
        { status: 503 }
      );
    }
    console.error('Failed to store booking request:', err);
    return NextResponse.json(
      { error: 'We could not save your request. Please try again, or email us.' },
      { status: 500 }
    );
  }

  // Booking is safely stored past this point. Notifications are best-effort.
  await Promise.allSettled([
    sendBookingRequestNotification(booking).catch((err) => {
      console.error('Booking notification to staff failed:', err);
      throw err;
    }),
    sendBookingAcknowledgement(booking).catch((err) => {
      console.error('Booking acknowledgement to requester failed:', err);
      throw err;
    }),
  ]);

  return NextResponse.json({ ok: true, id: booking.id });
}
