import { NextResponse } from 'next/server';
import { buildRegistration, persistRegistration } from '@/lib/store';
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

  const registration = buildRegistration({
    batch: batchKey,
    name,
    email,
    phone: phone ?? '',
    country,
    room: room === 'shared' || room === 'private' ? room : undefined,
    referral: referral ?? '',
  });

  // The email goes FIRST and is the record that matters. This used to run after
  // the disk write, so a failed write returned 500 and the notification never
  // sent — the applicant saw an error and the ministry never heard about them.
  let emailed = false;
  try {
    await sendRegistrationNotification(registration);
    emailed = true;
  } catch (emailErr) {
    console.error('Email notification failed:', emailErr);
  }

  // The JSON file backs the dashboard. Losing it is recoverable from the
  // inbox, so a write failure must not fail the request on its own.
  let stored = false;
  try {
    persistRegistration(registration);
    stored = true;
  } catch (err) {
    console.error('Store error:', err);
  }

  // Only a real failure if the application reached neither the inbox nor disk.
  if (!emailed && !stored) {
    return NextResponse.json(
      { error: 'Failed to record application' },
      { status: 500 },
    );
  }

  return NextResponse.json({ ok: true, id: registration.id });
}
