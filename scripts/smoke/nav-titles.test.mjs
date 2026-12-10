import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { request } from "./server.mjs";

const text = (html) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();

/** The header nav's links, as { label, href }. */
async function navLinks() {
  const html = await (await request("/")).text();
  const nav = html.match(/<header\b[\s\S]*?<nav\b[\s\S]*?<\/nav>/)?.[0] ?? "";
  return [...nav.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map(([, href, label]) => ({
    href,
    label: text(label),
  }));
}

describe("O5 a page the nav links to is titled with the nav's name for it", () => {
  test("every nav link to a page of its own lands on a <title> that contains its label", async () => {
    // Links into a section of a page (/#contact) share that page's title.
    const routes = (await navLinks()).filter(({ href }) => href.startsWith("/") && !href.includes("#"));
    assert.ok(routes.length > 0, "the nav links to no page of its own");
    for (const { href, label } of routes) {
      const res = await request(href);
      assert.equal(res.status, 200, `${href} does not serve`);
      const title = text((await res.text()).match(/<title>([^<]*)<\/title>/)?.[1] ?? "");
      assert.ok(title.includes(label), `the nav calls ${href} "${label}", its <title> is "${title}"`);
    }
  });
});
