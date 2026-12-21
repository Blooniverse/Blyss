import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
const script = await readFile(join(root, "starters/lean/static/assets/js/book-navigation.js"), "utf8");

// A navigation 400px high, 100px below the top of the window, whose content is 2000px high; its current doc's link,
// 20px high, lies offset px below the start of its content. stored is the session storage, null if unavailable.
function load({ offset = 1500, book = "/en/books/guide/", stored = new Map(), current = true } = {}) {
  const handlers = {};
  const navigation = {
    top: 0,
    get scrollTop() { return this.top; },
    set scrollTop(value) { this.top = Math.max(0, Math.min(1600, value)); },
    getBoundingClientRect: () => ({ top: 100, bottom: 500, height: 400 }),
    querySelector: selector => (selector === "a" ? { getAttribute: () => book } : current ? link : null)
  };
  const link = {
    getBoundingClientRect: () => ({ top: 100 + offset - navigation.top, bottom: 120 + offset - navigation.top, height: 20 })
  };
  const sessionStorage = stored && { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, value) };
  const window = {};
  Object.defineProperty(window, "sessionStorage", { get() { if (!sessionStorage) throw new Error("blocked"); return sessionStorage; } });
  runInNewContext(script, {
    window,
    document: { querySelector: selector => (selector === ".book > nav" ? navigation : null) },
    addEventListener: (type, handler) => { handlers[type] = handler; }
  });
  return { navigation, handlers, stored };
}

describe("the navigation of a book", () => {
  test("scrolls the current doc into its middle", () => {
    assert.equal(load().navigation.scrollTop, 1500 - 190);
  });

  test("opens where the doc before in the same book left it, if it shows the current doc there", () => {
    const first = load({ offset: 1500 });
    first.navigation.scrollTop = 1400;
    first.handlers.pagehide();
    assert.equal(load({ offset: 1600, stored: first.stored }).navigation.scrollTop, 1400);
    // A current doc out of view moves into the middle.
    assert.equal(load({ offset: 300, stored: first.stored }).navigation.scrollTop, 300 - 190);
    // Another book starts from its top.
    assert.equal(load({ offset: 200, stored: first.stored, book: "/en/books/other/" }).navigation.scrollTop, 0);
  });

  test("shows the current doc without session storage", () => {
    const { navigation, handlers } = load({ stored: null });
    assert.equal(navigation.scrollTop, 1310);
    handlers.pagehide();
  });

  test("leaves a navigation without a current doc alone", () => {
    const { navigation, handlers } = load({ current: false });
    assert.equal(navigation.scrollTop, 0);
    assert.deepEqual(handlers, {});
  });
});
