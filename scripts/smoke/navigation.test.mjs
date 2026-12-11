import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { DESKTOP, PHONE, launchBrowser } from "./browser.mjs";
import { request } from "./server.mjs";

const textOf = (html) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();

describe("F1 the nav calls the video page Watch", () => {
  for (const path of ["/", "/sabbatical"]) {
    test(`every link to /sabbatical on ${path} reads Watch`, async () => {
      const html = await (await request(path)).text();
      const labels = [...html.matchAll(/<a\b[^>]*\bhref="\/sabbatical"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => textOf(m[1]));
      assert.ok(labels.length > 0, `no link to /sabbatical on ${path}`);
      assert.deepEqual([...new Set(labels)], ["Watch"]);
    });
  }
});

const MENU_BUTTON = "header button[aria-expanded]";

/** Where focus is, and whether the phone menu is showing. */
const state = () => {
  const button = document.querySelector("header button[aria-expanded]");
  const menu = [...document.querySelectorAll("header nav")].find((nav) => nav.getClientRects().length > 0);
  const focus = document.activeElement;
  return {
    expanded: button.getAttribute("aria-expanded"),
    menuShowing: Boolean(menu),
    focusInMenu: Boolean(menu?.contains(focus)),
    focusOnButton: focus === button,
    focusBehind: Boolean(focus?.closest("main, footer")),
    scrollY: window.scrollY,
  };
};

describe("F10 the phone menu takes focus, closes on Escape and holds the page still", () => {
  let browser;
  let page;
  before(async () => {
    browser = await launchBrowser();
  });
  after(() => browser.close());

  async function openMenu() {
    await page?.close();
    page = await browser.newPage(PHONE);
    await page.goto("/");
    await page.click(MENU_BUTTON);
    await page.waitFor(() => document.querySelector("header button[aria-expanded]").getAttribute("aria-expanded") === "true");
  }

  test("opening it moves focus into the menu", async () => {
    await openMenu();
    const s = await page.evaluate(state);
    assert.ok(s.menuShowing, "the menu did not open");
    assert.ok(s.focusInMenu, "focus stayed outside the menu");
  });

  test("Tab stays out of the page hidden behind it", async () => {
    await openMenu();
    for (let i = 0; i < 12; i++) {
      await page.key("Tab");
      assert.equal((await page.evaluate(state)).focusBehind, false, `Tab ${i + 1} reached the page behind the menu`);
    }
  });

  test("the page behind it does not scroll", async () => {
    await openMenu();
    await page.wheel(400);
    assert.equal((await page.evaluate(state)).scrollY, 0);
  });

  test("Escape closes it and puts focus back on the menu button", async () => {
    await openMenu();
    await page.key("Escape");
    const s = await page.evaluate(state);
    assert.equal(s.expanded, "false");
    assert.ok(!s.menuShowing, "the menu is still showing");
    assert.ok(s.focusOnButton, "focus is not on the menu button");
  });

  test("once it closes, the page scrolls again", async () => {
    await openMenu();
    await page.key("Escape");
    await page.wheel(400);
    assert.ok((await page.evaluate(state)).scrollY > 0, "the page stayed locked after the menu closed");
  });
});

describe("F16 in-page links land below the sticky header", () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(() => browser.close());

  for (const viewport of [PHONE, DESKTOP]) {
    test(`every #anchor linked from / clears the header at ${viewport.width}px`, async () => {
      const page = await browser.newPage(viewport);
      await page.goto("/");
      const { ids, misses } = await page.evaluate(async () => {
        const hrefs = [...document.querySelectorAll('a[href^="#"], a[href^="/#"]')].map((a) => a.getAttribute("href"));
        const ids = [...new Set(hrefs.map((href) => href.split("#")[1]).filter(Boolean))];
        const header = document.querySelector("header");
        const frame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const out = [];
        for (const id of ids) {
          const target = document.getElementById(id);
          if (!target) {
            out.push(`#${id} has no target`);
            continue;
          }
          history.replaceState(null, "", location.pathname);
          window.scrollTo(0, 0);
          location.hash = id;
          await frame();
          const top = target.getBoundingClientRect().top;
          const edge = header.getBoundingClientRect().bottom;
          if (top < edge - 1) out.push(`#${id} lands at ${Math.round(top)}px, under the header, which ends at ${Math.round(edge)}px`);
        }
        return { ids, misses: out };
      });
      assert.ok(ids.includes("details") && ids.includes("handbook"), `found only ${ids.join(", ")}`);
      assert.deepEqual(misses, []);
    });
  }
});
