// K1 and K2: the ministry asked that "Send a Message" reach Sabbatical@koivikko.org,
// and that the page list the address for people who would rather email directly.
import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";
import { request } from "./server.mjs";
import { newClient } from "./client.mjs";

const ADDRESS = "Sabbatical@koivikko.org";
const MAILTO = `href="mailto:${ADDRESS}"`;

describe("K1 contact messages are mailed to Sabbatical@koivikko.org", () => {
  test("a contact message is delivered to that address and nobody else", async () => {
    const logFile = process.env.SMOKE_SMTP_LOG;
    assert.ok(
      logFile,
      "SMOKE_SMTP_LOG is unset. Start scripts/smoke/smtp-sink.mjs, point the server's SMTP_HOST/SMTP_PORT at it, and pass its log file here."
    );

    const subject = `smoke-k1-${Date.now()}`;
    const res = await newClient().post("/api/contact", {
      name: "Smoke Test",
      email: "visitor@example.com",
      subject,
      message: "Checking where contact messages go.",
      website: "",
    });
    assert.equal(res.status, 200, "the contact form accepts the message");

    let envelope;
    for (let i = 0; i < 50 && !envelope; i++) {
      envelope = readFileSync(logFile, "utf8")
        .split("\n")
        .filter(Boolean)
        .map((line) => JSON.parse(line))
        .find((m) => m.subject.includes(subject));
      if (!envelope) await delay(100);
    }
    assert.ok(envelope, "the server handed the message to SMTP");
    assert.deepEqual(
      envelope.to.map((a) => a.toLowerCase()),
      [ADDRESS.toLowerCase()],
      `recipients were ${envelope.to.join(", ")}`
    );
  });
});

describe("K2 the page lists Sabbatical@koivikko.org", () => {
  test("the home page links the address under the form and in the footer", async () => {
    const html = await (await request("/")).text();
    const contact = html.slice(html.indexOf('id="contact"'));
    const footer = html.slice(html.lastIndexOf("<footer"));
    assert.ok(html.includes('id="contact"'), "the home page has its contact section");
    assert.ok(contact.split("<footer")[0].includes(MAILTO), "the contact section links the address");
    assert.ok(footer.includes(MAILTO), "the footer links the address");
  });

  test("no page still shows the old contact address", async () => {
    for (const path of ["/", "/sabbatical"]) {
      const html = await (await request(path)).text();
      assert.ok(!html.includes("wordandsong@outlook.com"), `${path} still shows wordandsong@outlook.com`);
    }
  });
});
