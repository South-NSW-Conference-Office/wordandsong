import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { repoFiles } from "../lib/repo.mjs";
import { PHONE, launchBrowser } from "./browser.mjs";

/** The public pages: every page.tsx under src/app/(site). */
const PAGES = repoFiles()
  .map((file) => file.match(/^src\/app\/\(site\)\/(?:(.+)\/)?page\.tsx$/))
  .filter(Boolean)
  .map((m) => `/${m[1] ?? ""}`)
  .sort();

/** Each tab on the page, with what a screen reader learns of the panel it names. */
const tabs = () =>
  [...document.querySelectorAll('[role="tab"]')].map((tab) => {
    const panel = tab.getAttribute("aria-controls") && document.getElementById(tab.getAttribute("aria-controls"));
    return {
      label: tab.textContent.trim(),
      id: tab.id,
      controls: tab.getAttribute("aria-controls"),
      panelRole: panel ? panel.getAttribute("role") : null,
      panelLabelledBy: panel ? panel.getAttribute("aria-labelledby") : null,
    };
  });

/** For each tablist shown on the page: its tabs' labels, which is selected, and which has focus. */
const tablists = () =>
  [...document.querySelectorAll('[role="tablist"]')]
    .filter((list) => list.getClientRects().length > 0)
    .map((list) =>
      [...list.querySelectorAll('[role="tab"]')].map((tab) => ({
        label: tab.textContent.trim(),
        selected: tab.getAttribute("aria-selected") === "true",
        focused: document.activeElement === tab,
      }))
    );

describe("O6 every tab controls a tabpanel labelled by it, and arrow keys move between tabs", () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(() => browser.close());

  let found = 0;
  for (const path of PAGES) {
    test(`${path}: each tab names an existing tabpanel, and that panel names the tab back`, async () => {
      const page = await browser.newPage(PHONE);
      await page.goto(path);
      for (const tab of await page.evaluate(tabs)) {
        found++;
        assert.ok(tab.id, `the "${tab.label}" tab has no id for its panel to name`);
        assert.equal(tab.panelRole, "tabpanel", `the "${tab.label}" tab's aria-controls="${tab.controls}" names no tabpanel`);
        assert.equal(tab.panelLabelledBy, tab.id, `the "${tab.label}" tab's panel is not aria-labelledby it`);
      }
      await page.close();
    });

    test(`${path}: ArrowRight and ArrowLeft move focus and selection along each tablist`, async () => {
      const page = await browser.newPage(PHONE);
      await page.goto(path);
      const count = (await page.evaluate(tablists)).length;
      for (let i = 0; i < count; i++) {
        await page.hydrated('[role="tab"]');
        await page.evaluate((n) => {
          const list = [...document.querySelectorAll('[role="tablist"]')].filter((l) => l.getClientRects().length > 0)[n];
          list.querySelector('[role="tab"]').click();
          list.querySelector('[role="tab"]').focus();
        }, i);
        const start = (await page.evaluate(tablists))[i];
        assert.deepEqual(start.map((t) => [t.selected, t.focused]).slice(0, 2), [[true, true], [false, false]]);

        await page.key("ArrowRight");
        const right = (await page.evaluate(tablists))[i];
        assert.deepEqual(right.map((t) => [t.selected, t.focused]).slice(0, 2), [[false, false], [true, true]], `ArrowRight in ${start.map((t) => t.label).join(" / ")}`);

        await page.key("ArrowLeft");
        const left = (await page.evaluate(tablists))[i];
        assert.deepEqual(left.map((t) => [t.selected, t.focused]).slice(0, 2), [[true, true], [false, false]], `ArrowLeft in ${start.map((t) => t.label).join(" / ")}`);
      }
      await page.close();
    });
  }

  test("the pages have tabs to check", () => {
    assert.ok(found > 0, `no role="tab" on ${PAGES.join(", ")}`);
  });
});
