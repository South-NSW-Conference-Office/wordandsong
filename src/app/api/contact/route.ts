import { NextResponse } from 'next/server';
import { sendContactNotification } from '@/lib/mailer';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, subject, message, website } = body ?? {};

    // Honeypot — real users never fill this hidden field
    if (website) {
      return NextResponse.json({ ok: true });
    }

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, email, and message are required.' },
        { status: 400 }
      );
    }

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
