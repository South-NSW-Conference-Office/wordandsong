import { NextResponse } from 'next/server';

// The site's forms send a few fields of text. Anything longer is not one of them.
const MAX_BODY_LENGTH = 16_000;

type JsonBody = { ok: true; fields: Record<string, unknown> } | { ok: false; response: NextResponse };

export const badRequest = (error: string) => NextResponse.json({ error }, { status: 400 });

const refuse = (status: number, error: string): JsonBody => ({
  ok: false,
  response: NextResponse.json({ error }, { status }),
});

function hostOf(origin: string): string | null {
  try {
    return new URL(origin).host;
  } catch {
    return null;
  }
}

/**
 * Reads the JSON object a same-origin request sends. The site's own forms
 * always send one. Refusing other origins and other content types stops a
 * cross-site <form>, which can post text/plain with no CORS preflight.
 */
export async function readJson(req: Request): Promise<JsonBody> {
  const origin = req.headers.get('origin');
  const fetchSite = req.headers.get('sec-fetch-site');
  const crossOrigin = origin !== null && hostOf(origin) !== req.headers.get('host');
  if (crossOrigin || (fetchSite !== null && fetchSite !== 'same-origin')) {
    return refuse(403, 'Cross-site requests are not accepted.');
  }
  if (!/^application\/json\s*(;|$)/i.test(req.headers.get('content-type') ?? '')) {
    return refuse(415, 'Send the form as JSON.');
  }

  const text = await req.text();
  if (text.length > MAX_BODY_LENGTH) return refuse(413, 'The form is too large.');
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return refuse(400, 'Invalid JSON.');
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return refuse(400, 'Expected a JSON object.');
  }
  return { ok: true, fields: value as Record<string, unknown> };
}
