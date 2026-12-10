import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { SMOKE_PASSWORD, postJson, request } from "./server.mjs";

// The literal the dashboard password fell back to before #5. It is public in
// this repository's history, so no deployment may accept it. The development
// fallback must not work in production either.
const PUBLIC_PASSWORDS = ["wordandsong2026", "dev-only-not-a-secret"];

const sessionCookies = (res) => res.headers.getSetCookie().map((cookie) => cookie.split(";")[0]);

/** The dashboard either refuses outright or sends the visitor to the login page. */
function assertRefused(res) {
  assert.notEqual(res.status, 200, "the dashboard was served");
  if (res.status >= 300 && res.status < 400) {
    assert.equal(new URL(res.headers.get("location"), "http://x").pathname, "/dashboard/login");
  }
}

describe("S1 dashboard refuses the old public password", () => {
  let cookieName;

  // Without this the refusals below would also pass on a dashboard that lets
  // nobody in.
  test("the configured password opens the dashboard", async () => {
    const login = await postJson("/api/dashboard/login", { password: SMOKE_PASSWORD });
    assert.equal(login.status, 200);
    const cookies = sessionCookies(login);
    assert.equal(cookies.length, 1, "login should set one session cookie");
    cookieName = cookies[0].split("=")[0];

    const dashboard = await request("/dashboard", { headers: { cookie: cookies[0] } });
    assert.equal(dashboard.status, 200);
  });

  for (const password of PUBLIC_PASSWORDS) {
    test(`logging in with "${password}" sets no session`, async () => {
      const login = await postJson("/api/dashboard/login", { password });
      assert.equal(login.ok, false);
      assert.deepEqual(sessionCookies(login), []);
    });

    test(`a session cookie holding "${password}" does not open the dashboard`, async () => {
      assert.ok(cookieName, "needs the session cookie name from the login test");
      assertRefused(await request("/dashboard", { headers: { cookie: `${cookieName}=${password}` } }));
    });
  }
});
