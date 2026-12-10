// Headless Chrome for the smoke tests that need a real browser: focus, keys,
// scrolling, layout and computed colours, none of which the server's HTML
// shows. It speaks the DevTools protocol over --remote-debugging-pipe, so it
// needs no npm package and no WebSocket (Node 20 has none built in).
//
// Chrome comes from CHROME_PATH, or the first of google-chrome, chromium on
// PATH. GitHub's ubuntu runners ship google-chrome.
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { BASE_URL } from "./server.mjs";

export const PHONE = { width: 375, height: 812, mobile: true };
export const DESKTOP = { width: 1280, height: 800, mobile: false };

const KEYS = {
  Tab: 9,
  Enter: 13,
  Escape: 27,
  End: 35,
  Home: 36,
  ArrowLeft: 37,
  ArrowRight: 39,
};

function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const dir of (process.env.PATH ?? "").split(":")) {
    for (const name of ["google-chrome", "google-chrome-stable", "chromium", "chromium-browser"]) {
      if (existsSync(join(dir, name))) return join(dir, name);
    }
  }
  throw new Error("No Chrome on PATH. Install Chrome or set CHROME_PATH to run the browser smoke tests.");
}

export async function launchBrowser() {
  const profile = mkdtempSync(join(tmpdir(), "smoke-chrome-"));
  const chrome = spawn(
    chromePath(),
    [
      "--headless=new",
      "--remote-debugging-pipe",
      // GitHub's Ubuntu 24.04 runners block the user namespaces Chrome's
      // sandbox needs. It only ever loads the local server under test.
      "--no-sandbox",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-gpu",
      "--hide-scrollbars",
      "--mute-audio",
      `--user-data-dir=${profile}`,
      "about:blank",
    ],
    { stdio: ["ignore", "ignore", "ignore", "pipe", "pipe"] }
  );
  const [, , , input, output] = chrome.stdio;

  let lastId = 0;
  const pending = new Map();
  const listeners = new Set();
  let buffer = Buffer.alloc(0);
  output.on("data", (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    for (let end = buffer.indexOf(0); end >= 0; end = buffer.indexOf(0)) {
      const message = JSON.parse(buffer.subarray(0, end).toString("utf8"));
      buffer = buffer.subarray(end + 1);
      const call = pending.get(message.id);
      if (call) {
        pending.delete(message.id);
        if (message.error) call.reject(new Error(`${call.method}: ${message.error.message}`));
        else call.resolve(message.result);
      } else {
        for (const listener of listeners) listener(message);
      }
    }
  });
  const exited = new Promise((resolve) => chrome.once("exit", resolve));
  exited.then(() => {
    for (const call of pending.values()) call.reject(new Error(`${call.method}: Chrome exited`));
  });

  function send(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const id = ++lastId;
      pending.set(id, { method, resolve, reject });
      input.write(JSON.stringify({ id, method, params, sessionId }) + "\0");
    });
  }

  async function newPage(viewport = DESKTOP) {
    const { targetId } = await send("Target.createTarget", { url: "about:blank" });
    const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
    const call = (method, params) => send(method, params, sessionId);
    const once = (event) =>
      new Promise((resolve) => {
        const listener = (message) => {
          if (message.sessionId !== sessionId || message.method !== event) return;
          listeners.delete(listener);
          resolve(message.params);
        };
        listeners.add(listener);
      });

    await call("Page.enable");
    await call("Emulation.setDeviceMetricsOverride", {
      width: viewport.width,
      height: viewport.height,
      deviceScaleFactor: viewport.mobile ? 2 : 1,
      mobile: viewport.mobile,
    });

    /** Runs `fn(...args)` in the page and returns its (JSON-able) result. */
    async function evaluate(fn, ...args) {
      const { result, exceptionDetails } = await call("Runtime.evaluate", {
        expression: `(${fn})(...${JSON.stringify(args)})`,
        awaitPromise: true,
        returnByValue: true,
      });
      if (exceptionDetails) {
        throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      }
      return result.value;
    }

    async function waitFor(fn, ...args) {
      const deadline = Date.now() + 10_000;
      for (;;) {
        const value = await evaluate(fn, ...args);
        if (value) return value;
        if (Date.now() > deadline) throw new Error(`Timed out waiting for ${fn}`);
        await new Promise((resolve) => setTimeout(resolve, 50));
      }
    }

    /** Waits until React has hydrated the element, so its handlers are live. */
    const hydrated = (selector) =>
      waitFor((s) => {
        const el = document.querySelector(s);
        return Boolean(el && Object.keys(el).some((key) => key.startsWith("__reactProps")));
      }, selector);

    async function key(name, { shift = false } = {}) {
      const code = KEYS[name];
      const common = { key: name, code: name, windowsVirtualKeyCode: code, nativeVirtualKeyCode: code, modifiers: shift ? 8 : 0 };
      await call("Input.dispatchKeyEvent", { type: "rawKeyDown", ...common });
      await call("Input.dispatchKeyEvent", { type: "keyUp", ...common });
    }

    return {
      evaluate,
      waitFor,
      hydrated,
      key,

      async goto(path) {
        const loaded = once("Page.loadEventFired");
        await call("Page.navigate", { url: BASE_URL + path });
        await loaded;
      },

      /** A real mouse click at the element's centre, as a person would make. */
      async click(selector) {
        await hydrated(selector);
        const { x, y } = await evaluate((s) => {
          const el = document.querySelector(s);
          el.scrollIntoView({ block: "center" });
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        }, selector);
        for (const type of ["mousePressed", "mouseReleased"]) {
          await call("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 });
        }
      },

      /** Turns the mouse wheel over the middle of the viewport. */
      async wheel(deltaY) {
        await call("Input.dispatchMouseEvent", {
          type: "mouseWheel",
          x: viewport.width / 2,
          y: viewport.height / 2,
          deltaX: 0,
          deltaY,
        });
        // Let the scroll land before anyone reads scrollY.
        await evaluate(() => new Promise((resolve) => setTimeout(resolve, 300)));
      },

      /** Answers every request whose URL matches `pattern` with `status` and a JSON body. */
      async intercept(pattern, status, body = {}) {
        listeners.add((message) => {
          if (message.sessionId !== sessionId || message.method !== "Fetch.requestPaused") return;
          call("Fetch.fulfillRequest", {
            requestId: message.params.requestId,
            responseCode: status,
            responseHeaders: [{ name: "content-type", value: "application/json" }],
            body: Buffer.from(JSON.stringify(body)).toString("base64"),
          });
        });
        await call("Fetch.enable", { patterns: [{ urlPattern: pattern }] });
      },

      /** Runs `fn` in every document this page loads, before the page's own scripts. */
      async beforeLoad(fn) {
        await call("Page.addScriptToEvaluateOnNewDocument", { source: `(${fn})()` });
      },

      /** The accessibility tree Chrome exposes to screen readers. */
      async accessibilityTree() {
        const { nodes } = await call("Accessibility.getFullAXTree");
        return nodes.filter((node) => !node.ignored);
      },

      /** An accessibility node's element, as `<tag attr="value" ...>`. */
      async describe(axNode) {
        const { node } = await call("DOM.describeNode", { backendNodeId: axNode.backendDOMNodeId });
        const attributes = [];
        for (let i = 0; i < (node.attributes ?? []).length; i += 2) {
          attributes.push(` ${node.attributes[i]}="${node.attributes[i + 1]}"`);
        }
        return `<${node.localName}${attributes.join("")}>`;
      },

      async screenshot(file) {
        const { data } = await call("Page.captureScreenshot", { format: "png" });
        writeFileSync(file, Buffer.from(data, "base64"));
      },

      close: () => send("Target.closeTarget", { targetId }),
    };
  }

  return {
    newPage,
    async close() {
      await send("Browser.close").catch(() => {});
      await exited;
      rmSync(profile, { recursive: true, force: true });
    },
  };
}
