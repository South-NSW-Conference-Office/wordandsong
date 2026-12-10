import { NextResponse } from 'next/server';
import { parseEmail } from '@/lib/email';
import { saveSubscriber } from '@/lib/newsletter';
import { sendNewsletterNotification } from '@/lib/mailer';
import { clientIp, createRateLimit, tooManyRequests } from '@/lib/rate-limit';
import { badRequest, readJson } from '@/lib/request';

// One person signs up once. Five in ten minutes is a script.
const signups = createRateLimit({ max: 5, windowMs: 10 * 60_000 });

// Where the signup form sits, e.g. "footer": a short label the dashboard shows.
const SOURCE = /^[a-z0-9-]{1,32}$/;

export async function POST(req: Request) {
  const client = clientIp(req);
  const wait = signups.retryAfter(client);
  if (wait > 0) return tooManyRequests(wait);
  signups.hit(client);

  const body = await readJson(req);
  if (!body.ok) return body.response;
  const { email: rawEmail, source = 'website', website } = body.fields;

  // Honeypot: the form always sends `website` and only a bot fills it in, so a
  // request with it missing or filled did not come from a person. Pretend
  // success, save nothing.
  if (website !== '') return NextResponse.json({ ok: true });

  const email = parseEmail(rawEmail);
  if (!email) return badRequest('A valid email address is required');
  if (typeof source !== 'string' || !SOURCE.test(source)) return badRequest('Unknown signup source');

  let saved: ReturnType<typeof saveSubscriber>;
  try {
    saved = saveSubscriber(email, source);
  } catch (err) {
    console.error('Subscriber store error:', err);
    return NextResponse.json({ error: 'Could not save your signup' }, { status: 500 });
  }
  if (saved === 'full') {
    console.error('Newsletter signup refused: the subscriber list is full');
    return NextResponse.json({ error: 'Signups are closed for now' }, { status: 503 });
  }
  const created = saved === 'created';

  // Only notify on a genuinely new subscriber, and never fail the request over mail.
  if (created) {
    try {
      await sendNewsletterNotification(email, source);
    } catch (mailErr) {
      console.error('Newsletter notification failed:', mailErr);
    }
  }

  return NextResponse.json({ ok: true, created });
}
