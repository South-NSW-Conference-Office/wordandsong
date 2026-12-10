import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { dashboardHtml, newClient } from "./client.mjs";
import { BASE_URL, SMOKE_PASSWORD } from "./server.mjs";

// Every request here is invalid or trips the honeypot, so none of them sends
// mail or stores a subscriber on a server that handles them correctly.

describe("S3 the public forms are rate limited per client", () => {
  for (const path of ["/api/contact", "/api/newsletter"]) {
    test(`${path} answers a burst from one client with 429, and serves another client`, async () => {
      const client = newClient();
      const statuses = [];
      for (let i = 0; i < 20; i++) statuses.push((await client.post(path, {})).status);
      assert.ok(statuses.includes(429), `20 requests answered ${statuses.join(", ")}`);
      assert.notEqual((await newClient().post(path, {})).status, 429);
    });
  }
});

describe("S3 the newsletter honeypot holds when a bot leaves the field out", () => {
  test("a signup with no website field is not stored", async () => {
    const email = `no-honeypot-${Date.now()}@example.com`;
    const res = await newClient().post("/api/newsletter", { email, source: "footer" });
    const body = await res.json().catch(() => ({}));
    assert.notEqual(body.created, true, "the signup was stored");

    const dashboard = await dashboardHtml();
    assert.equal(dashboard.status, 200);
    assert.ok(!dashboard.html.includes(email), "the signup is on the dashboard");
  });
});

describe("S7 the newsletter stores only a short text source", () => {
  const sources = [
    ["an object", { nested: true }],
    ["a number", 42],
    ["a list", ["footer"]],
    ["2,000 characters", "x".repeat(2000)],
  ];
  sources.forEach(([label, source], i) => {
    test(`a signup whose source is ${label} is refused`, async () => {
      const email = `bad-source-${Date.now()}-${i}@example.com`;
      const res = await newClient().post("/api/newsletter", { email, source, website: "" });
      assert.equal(res.status, 400);
    });
  });

  test("the dashboard still renders", async () => {
    assert.equal((await dashboardHtml()).status, 200);
  });
});

describe("S9 the contact form takes exactly one valid reply address", () => {
  const emails = [
    "not-an-email",
    "a@example.com, b@example.com",
    "a@example.com;b@example.com",
    "a@example.com\r\nBcc: b@example.com",
    "Someone <a@example.com>",
    `${"a".repeat(250)}@example.com`,
  ];
  for (const email of emails) {
    test(`refuses ${JSON.stringify(email.slice(0, 40))}`, async () => {
      const res = await newClient().post("/api/contact", {
        name: "Smoke test",
        email,
        message: "Refused before any mail is sent.",
        website: "",
      });
      assert.equal(res.status, 400);
    });
  }
});

describe("S10 the form endpoints accept only same-origin JSON", () => {
  // Bodies that would succeed if the transport checks were missing. The two
  // public forms trip their honeypot, so even then nothing is mailed or stored.
  const endpoints = [
    ["/api/contact", { name: "Bot", email: "bot@example.com", message: "Hi", website: "x" }],
    ["/api/newsletter", { email: "bot@example.com", website: "x" }],
    ["/api/dashboard/login", { password: SMOKE_PASSWORD }],
  ];
  for (const [path, body] of endpoints) {
    test(`${path} refuses a text/plain body with 415`, async () => {
      const res = await newClient().post(path, body, { "content-type": "text/plain" });
      assert.equal(res.status, 415);
      assert.deepEqual(res.headers.getSetCookie(), []);
    });

    test(`${path} refuses a cross-site Origin with 403`, async () => {
      const res = await newClient().post(path, body, { origin: "https://evil.example" });
      assert.equal(res.status, 403);
      assert.deepEqual(res.headers.getSetCookie(), []);
    });

    test(`${path} refuses a cross-site fetch with 403`, async () => {
      const res = await newClient().post(path, body, { "sec-fetch-site": "cross-site" });
      assert.equal(res.status, 403);
    });
  }

  // The other way to get this wrong: refusing the site's own forms.
  const sameOrigin = [
    ["a current browser", { origin: BASE_URL, "sec-fetch-site": "same-origin" }],
    ["a browser that sends only Origin", { origin: BASE_URL }],
  ];
  for (const [label, headers] of sameOrigin) {
    test(`the login form's own request from ${label} is accepted`, async () => {
      const res = await newClient().post("/api/dashboard/login", { password: SMOKE_PASSWORD }, headers);
      assert.equal(res.status, 200);
    });
  }
});
