import { NextResponse } from 'next/server';
import { saveSubscriber } from '@/lib/newsletter';
import { sendNewsletterNotification } from '@/lib/mailer';
import { readJson } from '@/lib/request';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const body = await readJson(req);
  if (!body.ok) return body.response;
  const { email, source, website } = body.fields as Record<string, string>;

  // Honeypot: bots fill the hidden "website" field. Pretend success, save nothing.
  if (website) return NextResponse.json({ ok: true });

  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ error: 'A valid email address is required' }, { status: 400 });
  }

  let created = false;
  try {
    ({ created } = saveSubscriber(email, source || 'website'));
  } catch (err) {
    console.error('Subscriber store error:', err);
    return NextResponse.json({ error: 'Could not save your signup' }, { status: 500 });
  }

  // Only notify on a genuinely new subscriber, and never fail the request over mail.
  if (created) {
    try {
      await sendNewsletterNotification(email, source || 'website');
    } catch (mailErr) {
      console.error('Newsletter notification failed:', mailErr);
    }
  }

  return NextResponse.json({ ok: true, created });
}
