import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { repoFiles } from "../lib/repo.mjs";
import { BASE_URL, request } from "./server.mjs";

/** The public pages: every page.tsx under src/app/(site). */
const PAGES = repoFiles()
  .map((file) => file.match(/^src\/app\/\(site\)\/(?:(.+)\/)?page\.tsx$/))
  .filter(Boolean)
  .map((m) => `/${m[1] ?? ""}`)
  .sort();

function meta(html, key) {
  const tag = html.match(new RegExp(`<meta[^>]*(?:property|name)="${key}"[^>]*>`))?.[0];
  return tag?.match(/content="([^"]*)"/)?.[1];
}

/** Fetches an absolute URL from the site under test, whatever origin it names. */
const local = (url) => request(new URL(url).pathname);

describe("F5 crawlers and link previews get a title, description, image, robots.txt and sitemap", () => {
  test("robots.txt keeps crawlers out of the dashboard and API and names the sitemap", async () => {
    const res = await request("/robots.txt");
    assert.equal(res.status, 200);
    const robots = await res.text();
    assert.match(robots, /^Disallow: \/dashboard$/m);
    assert.match(robots, /^Disallow: \/api\/$/m);
    const sitemap = robots.match(/^Sitemap: (\S+)$/m)?.[1];
    assert.ok(sitemap, "robots.txt names no sitemap");
    assert.equal(new URL(sitemap).pathname, "/sitemap.xml");
  });

  test(`sitemap.xml lists exactly the public pages (${PAGES.join(", ")}), and each serves`, async () => {
    const res = await request("/sitemap.xml");
    assert.equal(res.status, 200);
    const urls = [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    assert.deepEqual(urls.map((url) => new URL(url).pathname).sort(), PAGES);
    for (const url of urls) {
      assert.equal(new URL(url).protocol, "https:", `${url} is not https`);
      assert.equal((await local(url)).status, 200, `${url} does not serve`);
    }
  });

  test("the home page's title names the Sabbatical", async () => {
    const html = await (await request("/")).text();
    assert.match(html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "", /Sabbatical/);
  });

  for (const path of PAGES) {
    test(`${path} carries Open Graph and Twitter card tags with an image that serves`, async () => {
      const html = await (await request(path)).text();
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
      for (const key of ["og:title", "og:description", "og:image", "og:site_name", "twitter:card"]) {
        assert.ok(meta(html, key), `${path} has no ${key}`);
      }
      assert.equal(meta(html, "og:title"), title, "og:title differs from the page's <title>");
      assert.equal(meta(html, "twitter:card"), "summary_large_image");

      const image = meta(html, "og:image");
      assert.match(image, /^https:\/\//, `og:image ${image} is not an absolute https URL`);
      const res = await local(image);
      assert.equal(res.status, 200, `${image} does not serve from ${BASE_URL}`);
      assert.match(res.headers.get("content-type") ?? "", /^image\//);
    });
  }
});
