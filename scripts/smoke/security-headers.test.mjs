import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { BASE_URL, request } from "./server.mjs";

const PAGES = ["/", "/sabbatical", "/dashboard/login"];

/** "default-src 'self'; img-src 'self' data:" -> Map { "default-src" => ["'self'"], ... } */
function parseCsp(header) {
  return new Map(
    header
      .split(";")
      .map((directive) => directive.trim().split(/\s+/))
      .filter(([name]) => name)
      .map(([name, ...sources]) => [name.toLowerCase(), sources])
  );
}

/** Whether a CSP source list admits `url`: 'self', a scheme, or a host source with an optional path. */
function admits(sources, url) {
  return sources.some((source) => {
    if (source === "'self'") return url.origin === new URL(BASE_URL).origin;
    if (/^[a-z]+:$/.test(source)) return url.protocol === source;
    const host = source.match(/^(https?):\/\/(\*\.)?([^/:]+)(\/.*)?$/);
    if (!host) return false;
    const [, scheme, wildcard, name, path] = host;
    const hostMatches = wildcard ? url.hostname.endsWith(`.${name}`) : url.hostname === name;
    const pathMatches = !path || (path.endsWith("/") ? url.pathname.startsWith(path) : url.pathname === path);
    return url.protocol === `${scheme}:` && hostMatches && pathMatches;
  });
}

const LINK_DIRECTIVE = { stylesheet: "style-src", icon: "img-src", script: "script-src", style: "style-src", font: "font-src", image: "img-src" };
const TAG_DIRECTIVE = { script: "script-src", img: "img-src", video: "media-src", audio: "media-src", source: "media-src", iframe: "frame-src" };
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]?.replace(/&amp;/g, "&");

/** Every subresource the server-rendered HTML loads, with the directive that governs it. */
function subresources(html) {
  const found = [];
  for (const [tag, name] of html.matchAll(/<(script|img|video|audio|source|iframe)\b[^>]*>/g)) {
    const src = attr(tag, "src");
    if (src) found.push({ directive: TAG_DIRECTIVE[name], url: src });
  }
  for (const [tag] of html.matchAll(/<link\b[^>]*>/g)) {
    const rel = attr(tag, "rel");
    const directive = LINK_DIRECTIVE[rel === "preload" ? attr(tag, "as") : rel];
    const href = attr(tag, "href");
    if (directive && href) found.push({ directive, url: href });
  }
  return found;
}

// Framing is limited to the site itself rather than refused outright: the
// handbook viewer frames the site's own PDFs.
describe("S11 every page sends a content security policy and refuses framing by other sites", () => {
  for (const path of PAGES) {
    test(`${path}`, async () => {
      const res = await request(path);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("x-powered-by"), null);
      assert.equal(res.headers.get("x-frame-options"), "SAMEORIGIN");

      const csp = parseCsp(res.headers.get("content-security-policy") ?? "");
      assert.deepEqual(csp.get("frame-ancestors"), ["'self'"]);
      assert.deepEqual(csp.get("object-src"), ["'none'"]);
      assert.ok(csp.has("default-src"), "no default-src");
      for (const source of csp.get("script-src") ?? csp.get("default-src")) {
        assert.ok(!/^(\*|https?:|data:)$/.test(source), `script-src admits all of ${source}`);
      }

      const html = await res.text();
      for (const { directive, url } of subresources(html)) {
        const sources = csp.get(directive) ?? csp.get("default-src");
        assert.ok(admits(sources, new URL(url, BASE_URL)), `${path} loads ${url}, which ${directive} blocks`);
      }
    });
  }
});

// Files under public/videos/ carry a content hash in their name, so a changed
// video gets a new URL and the old one can be cached for good.
describe("S11 videos under /videos/ are cached for a year", () => {
  test("every /videos/ file the pages load is immutable", async (t) => {
    const videos = new Set();
    for (const path of PAGES) {
      const html = await (await request(path)).text();
      for (const { url } of subresources(html)) {
        const { origin, pathname } = new URL(url, BASE_URL);
        if (origin === new URL(BASE_URL).origin && pathname.startsWith("/videos/")) videos.add(pathname);
      }
    }
    if (videos.size === 0) return t.skip("no page loads a file from /videos/ yet");

    for (const video of videos) {
      const res = await request(video, { method: "HEAD" });
      assert.equal(res.status, 200, video);
      assert.equal(res.headers.get("cache-control"), "public, max-age=31536000, immutable", video);
    }
  });
});
