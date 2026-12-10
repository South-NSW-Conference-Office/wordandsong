import { NextResponse } from 'next/server';
import { parseEmail } from '@/lib/email';
import { sendContactNotification } from '@/lib/mailer';
import { clientIp, createRateLimit, tooManyRequests } from '@/lib/rate-limit';
import { badRequest, readJson } from '@/lib/request';

// A person sends a message, perhaps a correction. Five in ten minutes is a script.
const submissions = createRateLimit({ max: 5, windowMs: 10 * 60_000 });

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';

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

  const replyTo = parseEmail(email);
  if (!isText(name) || !isText(message) || !replyTo) {
    return badRequest('Name, a valid email address, and a message are required.');
  }

  try {
    await sendContactNotification({
      name: name.slice(0, 200),
      email: replyTo,
      subject: typeof subject === 'string' ? subject.slice(0, 200) : '',
      message: message.slice(0, 5000),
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
