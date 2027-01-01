import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
const script = await readFile(join(root, "starters/lean/static/assets/js/page-outline.js"), "utf8");

// A page with a table of contents, unless outline is false, in a browser that knows popovers, unless popovers is false.
function load({ outline = true, popovers = true } = {}) {
  const handlers = {};
  const state = { hidden: 0 };
  const nav = {
    getAttribute: name => (name === "aria-label" ? "On this page" : null),
    after: element => { state.bar = element; },
    addEventListener: (type, handler) => { handlers[type] = handler; },
    hidePopover: () => { state.hidden += 1; }
  };
  class HTMLElement {}
  if (popovers) HTMLElement.prototype.popover = null;
  runInNewContext(script, {
    HTMLElement,
    ResizeObserver: class {
      constructor(callback) { state.resize = callback; }
      observe(element) { state.observed = element; }
    },
    document: {
      querySelector: selector => (outline && selector === ".page article > header + nav" ? nav : null),
      createElement: tag => ({ tag, offsetHeight: 40, children: [], append(child) { this.children.push(child); } })
    }
  });
  return { nav, handlers, state };
}

describe("the table of contents of a page, a post or a doc", () => {
  test("has the script right below it in the templates of the starter", async () => {
    for (const name of ["page", "post", "book"]) {
      const template = await readFile(join(root, `starters/lean/templates/${name}.html`), "utf8");
      assert.match(template, /<\/header>\s*\{\{bookToc\}\}\s*<script src="\/assets\/js\/page-outline\.js"><\/script>/, name);
    }
  });

  test("becomes a popover with a button of its name", () => {
    const { nav, state } = load();
    const [button] = state.bar.children;
    assert.equal(state.bar.className, "outline-bar");
    assert.equal(nav.popover, "auto");
    assert.equal(button.textContent, "On this page");
    assert.equal(button.type, "button");
    assert.equal(button.popoverTargetElement, nav);
  });

  test("closes at a click on an entry, not beside one", () => {
    const { handlers, state } = load();
    handlers.click({ target: { closest: () => null } });
    assert.equal(state.hidden, 0);
    handlers.click({ target: { closest: selector => (selector === "a" ? {} : null) } });
    assert.equal(state.hidden, 1);
  });

  test("closes when the window changes to a layout without the button", () => {
    const { state } = load();
    assert.equal(state.observed, state.bar);
    state.resize();
    assert.equal(state.hidden, 0);
    state.bar.offsetHeight = 0;
    state.resize();
    assert.equal(state.hidden, 1);
  });

  test("stays as it is in a browser without popovers, and a page without one gets no button", () => {
    const { nav, state } = load({ popovers: false });
    assert.equal(nav.popover, undefined);
    assert.equal(state.bar, undefined);
    assert.equal(load({ outline: false }).state.bar, undefined);
  });
});
