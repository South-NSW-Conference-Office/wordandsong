import { NextResponse } from 'next/server';
import { saveRegistration } from '@/lib/store';
import { sendRegistrationNotification } from '@/lib/mailer';

export async function POST(req: Request) {
  try {
    const { name, email, phone, country, room, referral } = await req.json();

    if (!name || !email || !country || !room) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const registration = saveRegistration({ name, email, phone, country, room, referral });

    // Await the email — Vercel kills fire-and-forget before it completes
    try {
      await sendRegistrationNotification(registration);
    } catch (emailErr) {
      // Log but don't fail the registration if email errors
      console.error('Email notification failed:', emailErr);
    }

    return NextResponse.json({ ok: true, id: registration.id });
  } catch (err) {
    console.error('Registration error:', err);
    return NextResponse.json({ error: 'Failed to save registration' }, { status: 500 });
  }
}
