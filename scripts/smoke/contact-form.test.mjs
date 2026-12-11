import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { DESKTOP, launchBrowser } from "./browser.mjs";

// The browser answers /api/contact itself, so nothing reaches the server and
// no mail is sent, whatever SMTP is configured.
const CONTACT_API = "*/api/contact";
const FIELD_ROLES = new Set(["textbox", "searchbox", "combobox", "listbox", "checkbox", "radio", "spinbutton", "slider"]);

let browser;
before(async () => {
  browser = await launchBrowser();
});
after(() => browser.close());

async function submitContactForm(status) {
  const page = await browser.newPage(DESKTOP);
  await page.intercept(CONTACT_API, status, status === 200 ? { ok: true } : { error: "Smoke test" });
  await page.goto("/");
  await page.hydrated('#contact button[type="submit"]');
  await page.evaluate(() => {
    const form = document.querySelector("#contact form");
    const values = { name: "Smoke Test", email: "smoke@example.com", subject: "Smoke test", message: "Smoke test." };
    for (const [name, value] of Object.entries(values)) form.elements.namedItem(name).value = value;
  });
  await page.click('#contact button[type="submit"]');
  return page;
}

describe("F2 every form field on the home page has a label", () => {
  test("each field has a name a screen reader announces", async () => {
    const page = await browser.newPage(DESKTOP);
    await page.goto("/");
    const fields = (await page.accessibilityTree()).filter((node) => FIELD_ROLES.has(node.role?.value));
    assert.ok(fields.length >= 5, `found only ${fields.length} form fields`);
    const unnamed = [];
    for (const field of fields) if (!field.name?.value?.trim()) unnamed.push(await page.describe(field));
    assert.deepEqual(unnamed, []);
  });

  test("each visible label in the contact form belongs to a field", async () => {
    const page = await browser.newPage(DESKTOP);
    await page.goto("/");
    const orphans = await page.evaluate(() =>
      [...document.querySelectorAll("#contact label")]
        .filter((label) => label.getClientRects().length > 0 && !label.control)
        .map((label) => label.textContent.trim())
    );
    assert.deepEqual(orphans, []);
  });
});

describe("F3 a failed send shows the address to write to instead", () => {
  test("the error message links the address it tells you to email", async () => {
    const page = await submitContactForm(500);
    const links = await page.waitFor(() => {
      const message = [...document.querySelectorAll("#contact *")].filter((el) => /went wrong/i.test(el.textContent)).pop();
      return message && [...message.querySelectorAll('a[href^="mailto:"]')].map((a) => ({ href: a.getAttribute("href"), text: a.textContent.trim() }));
    });
    assert.ok(links.length > 0, "the error message names no address");
    for (const { href, text } of links) assert.equal(href, `mailto:${text}`, "the link does not show the address it mails");
  });
});

describe("F10 the sent confirmation is a modal dialog that Escape closes", () => {
  test("it is announced as a dialog, holds focus, and closes on Escape", async () => {
    const page = await submitContactForm(200);
    await page.waitFor(() => document.body.innerText.includes("Message Sent"));

    const dialogs = (await page.accessibilityTree()).filter((node) => node.role?.value === "dialog");
    assert.deepEqual(dialogs.map((node) => node.name?.value), ["Message Sent"]);

    const dialogState = () => {
      const dialog = document.querySelector("dialog[open], [role='dialog']");
      const focus = document.activeElement;
      return {
        open: Boolean(dialog),
        modal: Boolean(dialog && (dialog.matches(":modal") || dialog.getAttribute("aria-modal") === "true")),
        focusInside: Boolean(dialog?.contains(focus)),
        focusOutside: Boolean(dialog && focus !== document.body && !dialog.contains(focus)),
      };
    };
    const opened = await page.evaluate(dialogState);
    assert.ok(opened.modal, "the dialog is not modal");
    assert.ok(opened.focusInside, "focus did not move into the dialog");

    for (let i = 0; i < 4; i++) {
      await page.key("Tab");
      assert.equal((await page.evaluate(dialogState)).focusOutside, false, `Tab ${i + 1} left the dialog`);
    }

    await page.key("Escape");
    assert.equal((await page.evaluate(dialogState)).open, false, "Escape did not close the dialog");
  });
});
