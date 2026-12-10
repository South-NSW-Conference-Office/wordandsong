// A client with its own address. The form rate limits and the login throttle
// key on X-Real-IP, which nginx-proxy sets in production, so a test that spends
// a limit takes a fresh client and leaves every other test's budget alone.
import { randomInt } from "node:crypto";
import { SMOKE_PASSWORD, request } from "./server.mjs";

export function newClient() {
  const ip = `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}`;
  const withIp = (headers = {}) => ({ "x-real-ip": ip, ...headers });

  const client = {
    get: (path, headers) => request(path, { headers: withIp(headers) }),

    /** POSTs `body` as JSON unless a content-type header says otherwise. */
    post: (path, body, headers = {}) =>
      request(path, {
        method: "POST",
        headers: withIp({ "content-type": "application/json", ...headers }),
        body: JSON.stringify(body),
      }),

    /** Logs in and returns the session as a `name=value` cookie pair. */
    async login(password = SMOKE_PASSWORD) {
      const res = await client.post("/api/dashboard/login", { password });
      if (res.status !== 200) throw new Error(`login answered ${res.status}`);
      return res.headers.getSetCookie()[0].split(";")[0];
    },
  };
  return client;
}

/** The dashboard's HTML as a freshly logged-in client sees it. */
export async function dashboardHtml() {
  const client = newClient();
  const cookie = await client.login();
  const res = await client.get("/dashboard", { cookie });
  return { status: res.status, html: await res.text() };
}
