import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { newClient } from "./client.mjs";

/** GET /dashboard with `cookie`: 200 when it opens, else where it redirects. */
async function dashboard(client, cookie) {
  const res = await client.get("/dashboard", { cookie });
  return res.status === 200 ? "open" : `${res.status} ${new URL(res.headers.get("location") ?? "", "http://x").pathname}`;
}

describe("O2 signing out ends the session on the server, not only in the browser", () => {
  test("a session cookie copied before sign-out is sent to the login page after it", async () => {
    const client = newClient();
    const cookie = await client.login();
    assert.equal(await dashboard(client, cookie), "open");

    const signOut = await client.post("/api/dashboard/logout", {}, { cookie });
    assert.equal(signOut.status, 200);
    assert.equal(await dashboard(client, cookie), "307 /dashboard/login");
  });

  test("signing out one session leaves another one open", async () => {
    const client = newClient();
    const [kept, ended] = [await client.login(), await client.login()];
    await client.post("/api/dashboard/logout", {}, { cookie: ended });
    assert.equal(await dashboard(client, ended), "307 /dashboard/login");
    assert.equal(await dashboard(client, kept), "open");
  });
});
