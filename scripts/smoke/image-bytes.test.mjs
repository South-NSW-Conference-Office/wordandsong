import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { BASE_URL, request } from "./server.mjs";

// What Chrome asks for when it loads an <img>.
const ACCEPT = "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8";

const bytes = async (res) => (await res.arrayBuffer()).byteLength;

/** Every /_next/image URL the page's markup offers a browser: src, srcset and preload candidates. */
function optimizedImages(html) {
  const urls = new Set();
  for (const [, value] of html.matchAll(/\b(?:src|srcSet|imageSrcSet)="([^"]+)"/g)) {
    for (const candidate of value.replaceAll("&amp;", "&").split(",")) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url.startsWith("/_next/image?")) urls.add(url);
    }
  }
  return [...urls];
}

describe("O7 no image the home page offers is optimized into more bytes than its source file", () => {
  test("every /_next/image candidate on / is no larger than the file it was made from", async () => {
    const html = await (await request("/")).text();
    const images = optimizedImages(html);
    assert.ok(images.length > 0, "the home page offers no optimized images");

    const sources = new Map();
    const larger = [];
    for (const url of images) {
      const source = new URL(url, BASE_URL).searchParams.get("url");
      if (!sources.has(source)) {
        const res = await (source.startsWith("/") ? request(source) : fetch(source));
        assert.equal(res.status, 200, `${source} does not serve`);
        sources.set(source, await bytes(res));
      }
      const res = await request(url, { headers: { accept: ACCEPT } });
      assert.equal(res.status, 200, `${url} does not serve`);
      const size = await bytes(res);
      if (size > sources.get(source)) larger.push(`${url} is ${size} bytes, its source ${sources.get(source)}`);
    }
    assert.deepEqual(larger, []);
  });
});
