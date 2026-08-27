import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AUTH_COOKIE, isValidPassword } from '@/lib/auth';
import { updateRegistrationStatus, deleteRegistration } from '@/lib/store';
import type { Registration } from '@/lib/types';

async function isAuthed() {
  const cookieStore = await cookies();
  return isValidPassword(cookieStore.get(AUTH_COOKIE)?.value);
}

const handlers: Record<string, (body: Record<string, string>) => boolean> = {
  status: ({ id, status }) => updateRegistrationStatus(id, status as Registration['status']),
  delete: ({ id }) => deleteRegistration(id),
};

export async function POST(req: Request) {
  if (!(await isAuthed())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json();
  const handler = handlers[body.action];

  if (!handler) {
    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  }

  return NextResponse.json({ ok: handler(body) });
}
