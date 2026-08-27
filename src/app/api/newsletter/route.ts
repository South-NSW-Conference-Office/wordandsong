import { NextResponse } from 'next/server';
import { saveSubscriber } from '@/lib/newsletter';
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
