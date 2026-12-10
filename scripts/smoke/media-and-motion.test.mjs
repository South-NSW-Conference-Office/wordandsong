import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import { request } from "./server.mjs";

// What the home page's markup does before any script runs. Autoplay written
// into the HTML starts before the page can read prefers-reduced-motion, so
// motion has to start from script, and every moving thing needs a control.
let html;
before(async () => {
  const res = await request("/");
  assert.equal(res.status, 200);
  html = await res.text();
});

const videos = () => [...html.matchAll(/<video\b([^>]*)>([\s\S]*?)<\/video>/g)].map(([, attrs, body]) => ({ attrs, body }));
const buttonLabels = () => [...html.matchAll(/<button\b[^>]*\baria-label="([^"]*)"/g)].map((m) => m[1]);

describe("F8 moving content has a pause control and honours prefers-reduced-motion", () => {
  test("the home page has videos to check", () => {
    assert.ok(videos().length >= 2, `expected the hero and rooms videos, found ${videos().length}`);
  });

  test("no video autoplays from markup", () => {
    for (const { attrs } of videos()) {
      assert.doesNotMatch(attrs, /\bautoplay\b/i, `<video${attrs}> autoplays before reduced motion can be read`);
    }
  });

  test("every video has a play/pause button", () => {
    const controls = buttonLabels().filter((label) => /^(Play|Pause) video\b/.test(label));
    assert.equal(controls.length, videos().length, `labels found: ${buttonLabels().join(" | ")}`);
  });

  test("the photo slideshow has a play/pause button", () => {
    assert.ok(
      buttonLabels().some((label) => /^(Play|Pause) slideshow\b/.test(label)),
      `labels found: ${buttonLabels().join(" | ")}`
    );
  });
});

describe("P2 the remote rooms video waits until it nears the viewport", () => {
  test("it asks the browser to fetch nothing on arrival", () => {
    const remote = videos().filter(({ attrs, body }) => /https:\/\//.test(attrs + body));
    assert.ok(remote.length > 0, "no remote video on the home page");
    for (const { attrs } of remote) {
      assert.match(attrs, /\bpreload="none"/, `<video${attrs}> should start with preload="none"`);
    }
  });
});

describe("F12 the header logo is served near the 128px it renders at", () => {
  // The source PNG is 176 KB at 1157px. In standalone mode next/image needs
  // `sharp` to resize; without it every width gets that whole file.
  test("its 1x candidate is resized and recompressed", async () => {
    const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";
    const srcset = header.match(/<img\b[^>]*\balt="Word &amp; Song"[^>]*\bsrcSet="([^"]+)"/)?.[1];
    assert.ok(srcset, "no header logo with a srcset");
    const first = srcset.split(",")[0].trim().split(/\s+/)[0].replaceAll("&amp;", "&");
    assert.match(first, /[?&]w=(128|256)\b/, `1x candidate ${first} is not near 128px`);
    const res = await request(first, { headers: { accept: "image/avif,image/webp,*/*" } });
    assert.equal(res.status, 200);
    const bytes = (await res.arrayBuffer()).byteLength;
    assert.ok(bytes < 30 * 1024, `${first} is ${bytes} bytes; is sharp installed?`);
  });
});

describe("P1 the hero video is served small", () => {
  test("every local video the page names is served and under 12 MB", async () => {
    const local = videos()
      .flatMap(({ attrs, body }) => [...(attrs + body).matchAll(/\bsrc="(\/[^"]+)"/g)].map((m) => m[1]));
    assert.ok(local.length > 0, "no local video on the home page");
    for (const src of local) {
      const res = await request(src, { method: "HEAD" });
      assert.equal(res.status, 200, `${src} is not served`);
      const bytes = Number(res.headers.get("content-length"));
      assert.ok(bytes > 0 && bytes <= 12 * 1024 * 1024, `${src} is ${bytes} bytes`);
    }
  });
});
