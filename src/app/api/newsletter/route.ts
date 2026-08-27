import { NextResponse } from 'next/server';
import { normaliseEmail, saveSubscriber } from '@/lib/newsletter';
import { DatabaseNotConfiguredError } from '@/lib/db';
import { sendNewsletterNotification } from '@/lib/mailer';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { email, source, website } = body;

  // Honeypot: bots fill the hidden "website" field. Pretend success, save nothing.
  if (website) return NextResponse.json({ ok: true });

  // Normalise before validating, not after. The pattern rejects surrounding
  // whitespace, so checking the raw value turned a pasted address with a
  // trailing space into "invalid email" — a confusing rejection for something
  // the store trims anyway.
  const normalised = typeof email === 'string' ? normaliseEmail(email) : '';

  if (!normalised || !EMAIL_RE.test(normalised)) {
    return NextResponse.json({ error: 'A valid email address is required' }, { status: 400 });
  }

  let created = false;
  try {
    ({ created } = await saveSubscriber(normalised, source || 'website'));
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      console.error(err.message);
      return NextResponse.json(
        { error: 'Signups are temporarily unavailable. Please email us instead.' },
        { status: 503 }
      );
    }
    console.error('Subscriber store error:', err);
    return NextResponse.json({ error: 'Could not save your signup' }, { status: 500 });
  }

  // Only notify on a genuinely new subscriber, and never fail the request over mail.
  if (created) {
    try {
      await sendNewsletterNotification(normalised, source || 'website');
    } catch (mailErr) {
      console.error('Newsletter notification failed:', mailErr);
    }
  }

  return NextResponse.json({ ok: true, created });
}
