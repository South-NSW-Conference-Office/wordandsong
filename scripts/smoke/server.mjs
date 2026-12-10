// The server under test: a production build (`next start`) at BASE_URL,
// started with DASHBOARD_PASSWORD=smoke-test-password.
const base = process.env.BASE_URL;
if (!base) {
  throw new Error("Set BASE_URL to a running production server, e.g. BASE_URL=http://localhost:3000 npm run smoke");
}

export const BASE_URL = base.replace(/\/$/, "");
export const SMOKE_PASSWORD = "smoke-test-password";

/** Requests a path from the server under test. Redirects are returned, not followed. */
export function request(path, init = {}) {
  return fetch(BASE_URL + path, { redirect: "manual", ...init });
}

export function postJson(path, body) {
  return request(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}
