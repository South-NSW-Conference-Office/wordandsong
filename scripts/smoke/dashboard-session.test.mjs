import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { newClient } from "./client.mjs";
import { SMOKE_PASSWORD, request } from "./server.mjs";

const ONE_DAY = 24 * 60 * 60;

/** The cookie a successful login sets, split into its value and attributes. */
async function loginCookie() {
  const res = await newClient().post("/api/dashboard/login", { password: SMOKE_PASSWORD });
  assert.equal(res.status, 200);
  const [pair, ...attributes] = res.headers.getSetCookie()[0].split(";").map((part) => part.trim());
  const [name, value] = [pair.slice(0, pair.indexOf("=")), pair.slice(pair.indexOf("=") + 1)];
  return { name, value, attributes: attributes.map((a) => a.toLowerCase()) };
}

const opens = async (cookie) => (await request("/dashboard", { headers: { cookie } })).status === 200;

describe("S6 the dashboard session cookie is opaque, HttpOnly and expiring", () => {
  test("the session cookie does not carry the password", async () => {
    const { value } = await loginCookie();
    const decoded = decodeURIComponent(value);
    for (const encoding of ["utf8", "base64", "base64url", "hex"]) {
      assert.ok(!decoded.includes(Buffer.from(SMOKE_PASSWORD).toString(encoding)), `the cookie holds the password as ${encoding}`);
    }
  });

  test("the session cookie is HttpOnly, SameSite and expires within a day", async () => {
    const { attributes } = await loginCookie();
    assert.ok(attributes.includes("httponly"));
    assert.ok(attributes.some((a) => a === "samesite=lax" || a === "samesite=strict"));
    const maxAge = Number(attributes.find((a) => a.startsWith("max-age="))?.split("=")[1]);
    assert.ok(maxAge > 0 && maxAge <= ONE_DAY, `max-age is ${maxAge}`);
  });

  test("a valid session opens the dashboard and an altered one does not", async () => {
    const { name, value } = await loginCookie();
    assert.ok(await opens(`${name}=${value}`));
    const middle = Math.floor(value.length / 2);
    const flip = (s, i) => s.slice(0, i) + (s[i] === "A" ? "B" : "A") + s.slice(i + 1);
    for (const altered of [flip(value, 0), flip(value, middle), flip(value, value.length - 1), `${value}0`]) {
      assert.equal(await opens(`${name}=${altered}`), false, `${altered} opened the dashboard`);
    }
  });
});

describe("S6 repeated wrong passwords lock that client out", () => {
  test("after ten failures even the right password is refused, for that client only", async () => {
    const client = newClient();
    for (let i = 0; i < 10; i++) {
      await client.post("/api/dashboard/login", { password: `wrong-${i}` });
    }
    const locked = await client.post("/api/dashboard/login", { password: SMOKE_PASSWORD });
    assert.equal(locked.status, 429);
    assert.deepEqual(locked.headers.getSetCookie(), []);
    assert.ok(Number(locked.headers.get("retry-after")) > 0, "no Retry-After");

    const other = await newClient().post("/api/dashboard/login", { password: SMOKE_PASSWORD });
    assert.equal(other.status, 200);
  });
});

describe("S13 only the login page itself is open without a session", () => {
  const lookalikes = ["/dashboard/login-backup", "/dashboard/login/export", "/api/dashboard/loginx", "/api/dashboard/login/x"];
  for (const path of lookalikes) {
    test(`${path} sends an anonymous visitor to the login page`, async () => {
      const res = await request(path);
      assert.equal(res.status, 307);
      assert.equal(new URL(res.headers.get("location"), "http://x").pathname, "/dashboard/login");
    });
  }

  test("/dashboard/login serves without a session", async () => {
    assert.equal((await request("/dashboard/login")).status, 200);
  });
});
