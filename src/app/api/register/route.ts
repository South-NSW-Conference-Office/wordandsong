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

  const { batch, name, email, phone, country, room, referral } = body;

  // `room` is no longer collected by the form, so it is not required here —
  // requiring it would reject every real submission.
  if (!name || !email || !country) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // Anything other than the two known intakes is dropped rather than stored —
  // a junk value here would be worse than an absent one when sorting applicants.
  const batchKey = batch === 'fall' || batch === 'winter' ? batch : undefined;

  let registration;
  try {
    registration = saveRegistration({
      batch: batchKey,
      name,
      email,
      phone: phone ?? '',
      country,
      room: room === 'shared' || room === 'private' ? room : undefined,
      referral: referral ?? '',
    });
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
