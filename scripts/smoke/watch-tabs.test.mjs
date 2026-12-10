import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { DESKTOP, launchBrowser } from "./browser.mjs";

/** Each tab, as a screen reader sees it, with the panel it controls. */
const tabs = () =>
  [...document.querySelectorAll('[role="tab"]')].map((tab) => {
    const panel = document.getElementById(tab.getAttribute("aria-controls"));
    return {
      label: tab.textContent.trim(),
      selected: tab.getAttribute("aria-selected"),
      inTablist: Boolean(tab.closest('[role="tablist"]')),
      panel: panel ? panel.getAttribute("role") : null,
      panelLabelledByTab: Boolean(panel && panel.getAttribute("aria-labelledby") === tab.id),
      focused: document.activeElement === tab,
    };
  });

/**
 * Presses Tab through the whole page. Returns every element that took focus
 * while hidden (under aria-hidden, or in the panel of an unselected tab), and
 * how many stops fell in the selected tab's panel, which should be most of them.
 */
async function tabThroughPage(page) {
  await page.evaluate(() => {
    document.activeElement?.blur();
    window.scrollTo(0, 0);
  });
  const result = { hidden: [], inSelectedPanel: 0 };
  for (let i = 0; i < 150; i++) {
    await page.key("Tab");
    const stop = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body) return { done: true };
      const panel = el.closest('[role="tabpanel"]');
      const tab = panel && document.querySelector(`[aria-controls="${panel.id}"]`);
      const selected = tab?.getAttribute("aria-selected") === "true";
      const hidden = el.closest('[aria-hidden="true"]') || (tab && !selected);
      return {
        hidden: hidden ? el.getAttribute("aria-label") || el.textContent.trim().slice(0, 60) || el.tagName : null,
        inSelectedPanel: Boolean(panel && selected),
      };
    });
    if (stop.done) break;
    if (stop.hidden) result.hidden.push(stop.hidden);
    if (stop.inSelectedPanel) result.inSelectedPanel++;
  }
  return result;
}

describe("F7 /sabbatical's Worship and Teaching are real tabs, and the hidden one takes no focus", () => {
  let browser;
  let page;
  before(async () => {
    browser = await launchBrowser();
    page = await browser.newPage(DESKTOP);
    await page.goto("/sabbatical");
    await page.hydrated("#teaching");
  });
  after(() => browser.close());

  test("each tab sits in a tablist, says whether it is selected, and names its panel", async () => {
    const found = await page.evaluate(tabs);
    assert.deepEqual(found.map((t) => t.label), ["Worship", "Teaching"]);
    assert.deepEqual(found.map((t) => t.selected), ["true", "false"]);
    for (const tab of found) {
      assert.ok(tab.inTablist, `${tab.label} is not in a tablist`);
      assert.equal(tab.panel, "tabpanel", `${tab.label} controls no tabpanel`);
      assert.ok(tab.panelLabelledByTab, `${tab.label}'s panel is not labelled by it`);
    }
  });

  test("Tab reaches the Worship videos and never stops inside the Teaching panel", async () => {
    const { hidden, inSelectedPanel } = await tabThroughPage(page);
    assert.deepEqual(hidden, []);
    assert.ok(inSelectedPanel > 0, "Tab never reached the Worship panel");
  });

  test("arrow keys move between the tabs and select them", async () => {
    await page.evaluate(() => document.querySelector('[role="tab"][aria-selected="true"]')?.focus());
    await page.key("ArrowRight");
    assert.deepEqual((await page.evaluate(tabs)).map((t) => [t.label, t.selected, t.focused]), [
      ["Worship", "false", false],
      ["Teaching", "true", true],
    ]);
    await page.key("ArrowLeft");
    assert.deepEqual((await page.evaluate(tabs)).map((t) => [t.selected, t.focused]), [
      ["true", true],
      ["false", false],
    ]);
  });

  test("Tab reaches the Teaching videos and never stops inside the Worship panel", async () => {
    await page.click("#teaching");
    // Let the slide finish, so the outgoing panel has gone.
    await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 900)));
    const { hidden, inSelectedPanel } = await tabThroughPage(page);
    assert.deepEqual(hidden, []);
    assert.ok(inSelectedPanel > 0, "Tab never reached the Teaching panel");
  });
});
