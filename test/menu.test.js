import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
const script = await readFile(join(root, "starters/lean/static/assets/js/menu.js"), "utf8");

// A top bar with one menu, a <details> with its button, its list and a link, in a window clientWidth wide whose bar
// has a padding of 8px. The list reaches as far right as right, moved by its style.left.
function load({ clientWidth = 360, right = 300, menus = 1, hasBar = true } = {}) {
  const handlers = {};
  const summary = { focus: () => { document.activeElement = summary; } };
  const list = { style: { left: "" }, getBoundingClientRect: () => ({ right: right + (parseFloat(list.style.left) || 0) }) };
  const link = {};
  const bar = { height: 54, getBoundingClientRect: () => ({ height: bar.height }) };
  const properties = {};
  const menu = {
    open: false,
    addEventListener: (type, handler) => { handlers[`menu ${type}`] = handler; },
    querySelector: selector => ({ summary, "summary + *": list })[selector],
    contains: node => [menu, summary, list, link].includes(node)
  };
  const document = {
    activeElement: null,
    documentElement: { clientWidth, style: { setProperty: (name, value) => { properties[name] = value; } } },
    querySelector: selector => (hasBar && selector === ".site-bar" ? bar : null),
    querySelectorAll: selector => (selector === ".site-bar details, .page-details" ? [menu].slice(0, menus) : []),
    addEventListener: (type, handler) => { handlers[type] = handler; }
  };
  class ResizeObserver {
    constructor(callback) { this.callback = callback; }
    observe(element) { if (element === bar) handlers["bar resize"] = this.callback; }
  }
  runInNewContext(script, { document, ResizeObserver, getComputedStyle: element => ({ paddingRight: element === bar ? "8px" : "0px" }) });
  return { handlers, document, menu, summary, list, link, bar, properties };
}

describe("the menus of the top bar", () => {
  test("close at a click elsewhere, but not at a click within them", () => {
    const { handlers, menu, link } = load();
    menu.open = true;
    handlers.click({ target: link });
    assert.equal(menu.open, true);
    handlers.click({ target: {} });
    assert.equal(menu.open, false);
  });

  test("close at Escape, which moves the focus from within a menu to its button", () => {
    const { handlers, document, menu, summary, link } = load();
    menu.open = true;
    document.activeElement = link;
    handlers.keydown({ key: "Enter" });
    assert.equal(menu.open, true);
    handlers.keydown({ key: "Escape" });
    assert.equal(menu.open, false);
    assert.equal(document.activeElement, summary);
    // The focus elsewhere stays there.
    const elsewhere = {};
    menu.open = true;
    document.activeElement = elsewhere;
    handlers.keydown({ key: "Escape" });
    assert.equal(menu.open, false);
    assert.equal(document.activeElement, elsewhere);
  });

  test("open further left when they would reach beyond the right edge of the window", () => {
    const { handlers, menu, list } = load({ clientWidth: 360, right: 400 });
    menu.open = true;
    handlers["menu toggle"]();
    assert.equal(list.style.left, "-48px");
    // Each opening measures the menu anew, from its own place.
    handlers["menu toggle"]();
    assert.equal(list.style.left, "-48px");
    const fitting = load({ clientWidth: 360, right: 352 });
    fitting.menu.open = true;
    fitting.list.style.left = "-10px";
    fitting.handlers["menu toggle"]();
    assert.equal(fitting.list.style.left, "");
    // The details of a text open on a website without a top bar, too.
    const details = load({ clientWidth: 360, right: 400, hasBar: false });
    details.menu.open = true;
    details.handlers["menu toggle"]();
    assert.equal(details.list.style.left, "-40px");
  });

  test("leave a page without menus alone", () => {
    assert.deepEqual(Object.keys(load({ menus: 0 }).handlers), ["bar resize"]);
  });
});

test("the height of the top bar reaches the stylesheet, also when the bar wraps and unwraps", () => {
  const { handlers, bar, properties } = load({ menus: 0 });
  for (const height of [54, 102.25, 54]) {
    bar.height = height;
    handlers["bar resize"]();
    assert.deepEqual(properties, { "--bar-current-height": `${height}px` });
  }
});
