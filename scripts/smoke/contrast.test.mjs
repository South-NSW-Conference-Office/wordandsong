import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { DESKTOP, PHONE, launchBrowser } from "./browser.mjs";

/**
 * Every visible run of text whose ground is a solid colour, checked against
 * WCAG AA with the colours the browser actually computed: 4.5:1, or 3:1 at
 * 24px, or 18.66px bold. The ground is the text's own background and its
 * ancestors', layered. Text over an image, a video or a gradient is skipped:
 * no colour describes that ground.
 */
const lowContrastText = () => {
  const parse = (value) => {
    const m = value.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const parts = m[1].split(/[\s,/]+/).filter(Boolean).map(Number);
    return { rgb: parts.slice(0, 3), alpha: parts[3] ?? 1 };
  };
  const channel = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const luminance = ([r, g, b]) => 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  const over = (top, alpha, bottom) => top.map((c, i) => c * alpha + bottom[i] * (1 - alpha));
  const shown = (el) => {
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const media = [...document.querySelectorAll("img, video, iframe, canvas")].filter(shown).map((el) => el.getBoundingClientRect());
  const overlaps = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

  function ground(el) {
    const layers = [];
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== "none") return null;
      const bg = parse(style.backgroundColor);
      if (bg && bg.alpha > 0) {
        layers.push(bg);
        if (bg.alpha === 1) break;
      }
    }
    return layers.reverse().reduce((rgb, layer) => over(layer.rgb, layer.alpha, rgb), [255, 255, 255]);
  }

  const failures = [];
  for (const el of document.body.querySelectorAll("*")) {
    if (![...el.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim())) continue;
    const style = getComputedStyle(el);
    if (!shown(el) || style.visibility !== "visible") continue;
    if (media.some((rect) => overlaps(el.getBoundingClientRect(), rect))) continue;
    let opacity = 1;
    for (let node = el; node; node = node.parentElement) opacity *= Number(getComputedStyle(node).opacity);
    if (opacity < 0.05) continue;
    const bg = ground(el);
    if (!bg) continue;

    const fg = parse(style.color);
    const text = over(fg.rgb, fg.alpha * opacity, bg);
    const [hi, lo] = [luminance(text), luminance(bg)].sort((a, b) => b - a);
    const ratio = (hi + 0.05) / (lo + 0.05);
    const size = parseFloat(style.fontSize);
    const needed = size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700) ? 3 : 4.5;
    if (ratio >= needed) continue;
    const classes = [...el.classList].filter((c) => /^(text|bg)-/.test(c)).join(" ");
    failures.push(
      `"${el.textContent.trim().slice(0, 40)}" <${el.tagName.toLowerCase()} class="${classes}"> is ` +
        `${(Math.floor(ratio * 100) / 100).toFixed(2)}:1 at ${size}px, needs ${needed}:1`
    );
  }
  return failures;
};

const SCREENS = [
  { name: "/ on a phone", path: "/", viewport: PHONE },
  { name: "/ on a desktop", path: "/", viewport: DESKTOP },
  { name: "/ on a phone with the menu open", path: "/", viewport: PHONE, click: "header button[aria-expanded]" },
  { name: "/sabbatical, Worship tab", path: "/sabbatical", viewport: DESKTOP },
  { name: "/sabbatical, Teaching tab", path: "/sabbatical", viewport: DESKTOP, click: "#teaching" },
  { name: "/sabbatical on a phone", path: "/sabbatical", viewport: PHONE },
];

describe("F6 text meets WCAG AA contrast against the colour behind it", () => {
  let browser;
  before(async () => {
    browser = await launchBrowser();
  });
  after(() => browser.close());

  for (const screen of SCREENS) {
    test(screen.name, async () => {
      const page = await browser.newPage(screen.viewport);
      await page.goto(screen.path);
      if (screen.click) {
        await page.click(screen.click);
        await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 900)));
      }
      assert.deepEqual(await page.evaluate(lowContrastText), []);
    });
  }
});
