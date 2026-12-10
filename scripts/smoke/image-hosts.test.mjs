import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { request } from "./server.mjs";

const optimize = (url) => request(`/_next/image?url=${encodeURIComponent(url)}&w=64&q=75`);
const NOT_ALLOWED = '"url" parameter is not allowed';

// The site's own images: the logo in the ministry's Wasabi folder, and YouTube
// thumbnails. Anything else on those hosts is someone else's content.
const ALLOWED = [
  "https://s3.ap-southeast-2.wasabisys.com/adventistcommunityservices/wordandsong/logo.png",
  "https://i.ytimg.com/vi/N1-ubqSjhBA/hqdefault.jpg",
];
const REFUSED = [
  "https://s3.ap-southeast-2.wasabisys.com/another-bucket/photo.jpg",
  "https://s3.ap-southeast-2.wasabisys.com/adventistcommunityservices/another-site/photo.jpg",
  "https://i.ytimg.com/an_webp/N1-ubqSjhBA/mqdefault_6s.webp",
];

describe("S5 the image optimizer fetches only the site's own remote images", () => {
  for (const url of ALLOWED) {
    test(`optimizes ${url}`, async () => {
      const res = await optimize(url);
      assert.equal(res.status, 200, await res.text());
      assert.match(res.headers.get("content-type"), /^image\//);
    });
  }

  for (const url of REFUSED) {
    test(`refuses ${url}`, async () => {
      const res = await optimize(url);
      assert.equal(res.status, 400);
      assert.equal(await res.text(), NOT_ALLOWED);
    });
  }
});
