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
 * Whether the request came from the site's own pages. Sec-Fetch-Site is set by
 * the browser and decides alone when present, so modern browsers never depend
 * on what Host the proxy forwards. Older browsers send only Origin; a request
 * with neither is not a cross-site browser request.
 */
function isSameOrigin(req: Request): boolean {
  const fetchSite = req.headers.get('sec-fetch-site');
  if (fetchSite) return fetchSite === 'same-origin';
  const origin = req.headers.get('origin');
  if (!origin) return true;
  return hostOf(origin) === (req.headers.get('x-forwarded-host') ?? req.headers.get('host'));
}

/**
 * Reads the JSON object a same-origin request sends. The site's own forms
 * always send one. Refusing other origins and other content types stops a
 * cross-site <form>, which can post text/plain with no CORS preflight.
 */
export async function readJson(req: Request): Promise<JsonBody> {
  if (!isSameOrigin(req)) return refuse(403, 'Cross-site requests are not accepted.');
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
