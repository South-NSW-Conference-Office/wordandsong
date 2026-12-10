import { NextResponse } from 'next/server';
import { sendContactNotification } from '@/lib/mailer';
import { clientIp, createRateLimit, tooManyRequests } from '@/lib/rate-limit';
import { readJson } from '@/lib/request';

// A person sends a message, perhaps a correction. Five in ten minutes is a script.
const submissions = createRateLimit({ max: 5, windowMs: 10 * 60_000 });

export async function POST(request: Request) {
  const client = clientIp(request);
  const wait = submissions.retryAfter(client);
  if (wait > 0) return tooManyRequests(wait);
  submissions.hit(client);

  const body = await readJson(request);
  if (!body.ok) return body.response;
  const { name, email, subject, message, website } = body.fields;

  // Honeypot: the form always sends `website` and only a bot fills it in, so a
  // request with it missing or filled did not come from a person. Pretend success.
  if (website !== '') return NextResponse.json({ ok: true });

  if (!name || !email || !message) {
    return NextResponse.json(
      { error: 'Name, email, and message are required.' },
      { status: 400 }
    );
  }

  try {
    await sendContactNotification({
      name: String(name).slice(0, 200),
      email: String(email).slice(0, 200),
      subject: String(subject ?? '').slice(0, 200),
      message: String(message).slice(0, 5000),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Contact form error:', err);
    return NextResponse.json(
      { error: 'Something went wrong sending your message. Please email us directly.' },
      { status: 500 }
    );
  }
}
