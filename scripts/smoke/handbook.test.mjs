import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { DESKTOP, PHONE, launchBrowser } from "./browser.mjs";

const FIRST_HANDBOOK = '#handbook button[aria-controls="handbook-panel"]';

/** Opens the first handbook and reports what its panel shows. */
async function openHandbook(page) {
  await page.goto("/");
  await page.click(FIRST_HANDBOOK);
  return page.waitFor(() => {
    const panel = document.getElementById("handbook-panel");
    return (
      panel && {
        embeds: panel.querySelectorAll("iframe, embed, object").length,
        links: [...panel.querySelectorAll('a[href$=".pdf"]')].filter((a) => a.getClientRects().length > 0).length,
      }
    );
  });
}

describe("F9 the handbook is a link, not a blank embed, where the browser cannot show a PDF inline", () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(() => browser.close());

  test("on a phone it offers the PDF as a link and embeds nothing", async () => {
    const shown = await openHandbook(await browser.newPage(PHONE));
    assert.equal(shown.embeds, 0, "the phone got an embedded PDF");
    assert.ok(shown.links > 0, "the phone got no link to the PDF");
  });

  test("a wide browser with no PDF viewer, like Chrome on an Android tablet, gets the link too", async () => {
    const page = await browser.newPage(DESKTOP);
    await page.beforeLoad(() => Object.defineProperty(Navigator.prototype, "pdfViewerEnabled", { get: () => false }));
    const shown = await openHandbook(page);
    assert.equal(shown.embeds, 0, "a browser without a PDF viewer got an embedded PDF");
    assert.ok(shown.links > 0);
  });

  test("a desktop browser with a PDF viewer still gets it embedded", async () => {
    const shown = await openHandbook(await browser.newPage(DESKTOP));
    assert.equal(shown.embeds, 1);
    assert.ok(shown.links > 0);
  });
});
