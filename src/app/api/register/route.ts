import { NextResponse } from 'next/server';
import { saveRegistration } from '@/lib/store';
import { sendRegistrationNotification } from '@/lib/mailer';

export async function POST(req: Request) {
  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const { name, email, phone, country, room, referral } = body;

  if (!name || !email || !country || !room) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  let registration;
  try {
    registration = saveRegistration({ name, email, phone: phone ?? '', country, room: room as 'shared' | 'private', referral: referral ?? '' });
  } catch (err) {
    console.error('Store error:', err);
    return NextResponse.json({ error: 'Failed to save registration' }, { status: 500 });
  }

  try {
    await sendRegistrationNotification(registration);
  } catch (emailErr) {
    console.error('Email notification failed:', emailErr);
  }

  return NextResponse.json({ ok: true, id: registration.id });
}
