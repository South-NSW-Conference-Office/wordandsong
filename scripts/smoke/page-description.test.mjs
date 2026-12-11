import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { read } from "../lib/repo.mjs";
import { request } from "./server.mjs";

const text = (html) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();

/** The video categories content/videos.ts knows, e.g. ["worship", "teaching", "sermons"]. */
function videoCategories() {
  const union = read("src/content/videos.ts").match(/category:\s*((?:"[a-z]+"\s*\|?\s*)+);/)?.[1] ?? "";
  return [...union.matchAll(/"([a-z]+)"/g)].map(([, category]) => category);
}

describe("O8 the Watch page's description names only the tabs the page shows", () => {
  test("every video category in /sabbatical's meta description is one of its tabs", async () => {
    const categories = videoCategories();
    assert.ok(categories.length > 0, "found no video categories in src/content/videos.ts");

    const html = await (await request("/sabbatical")).text();
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
    assert.ok(description, "/sabbatical has no meta description");
    const tabs = [...html.matchAll(/<[^>]*\brole="tab"[^>]*>([\s\S]*?)<\/button>/g)].map(([, label]) =>
      text(label).toLowerCase()
    );
    assert.ok(tabs.length > 0, "/sabbatical shows no tabs");

    for (const category of categories) {
      if (!new RegExp(`\\b${category}\\b`, "i").test(description)) continue;
      assert.ok(
        tabs.includes(category),
        `the description "${description}" promises ${category}, but the page's tabs are ${tabs.join(", ")}`
      );
    }
  });
});
