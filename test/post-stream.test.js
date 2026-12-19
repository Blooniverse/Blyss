import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
const script = await readFile(join(root, "starters/lean/static/assets/js/post-stream.js"), "utf8");

// A stream whose pager links page 2, the last; its observer never reports the pager in view, so that only clicks
// load. The fetch of page 2 resolves when resolve() is called, with an error if it fails.
function load({ fails = false } = {}) {
  const handlers = {};
  const cards = [];
  let resolve;
  const card = { querySelector: () => ({ focus: () => {} }) };
  const nav = { before: (...added) => cards.push(...added), remove: () => { nav.removed = true; } };
  const list = { children: [{}] };
  const link = {
    href: "/en/posts/page/2/",
    closest: selector => ({ nav, ul: list, li: {} })[selector]
  };
  const stream = {
    dataset: { loadingLabel: "Loading older posts…" },
    append: () => {},
    querySelector: () => (nav.removed ? null : link),
    addEventListener: (type, handler) => { handlers[type] = handler; }
  };
  const page = { querySelector: () => ({ querySelectorAll: () => [card], querySelector: () => null }) };
  class IntersectionObserver {
    observe() {}
    disconnect() {}
  }
  const document = {
    querySelector: selector => (selector === "[data-post-stream]" ? stream : null),
    createElement: () => ({ setAttribute: () => {} }),
    importNode: node => node
  };
  const fetch = () => new Promise(done => { resolve = () => done({ ok: !fails, status: 500, url: "/en/posts/page/2/", text: async () => "" }); });
  const location = { assign: url => { location.assigned = url; } };
  runInNewContext(script, {
    document, fetch, IntersectionObserver, window: { IntersectionObserver }, location, console: { error: () => {} },
    DOMParser: class { parseFromString() { return page; } }
  });
  const click = target => {
    const event = { target, button: 0, prevented: false, preventDefault: () => { event.prevented = true; } };
    handlers.click(event);
    return event.prevented;
  };
  const target = node => ({ closest: () => node });
  return { click, link: target(link), other: target(null), cards, nav, location, settle: async () => { resolve(); await new Promise(setImmediate); } };
}

describe("the stream of the posts", () => {
  test("loads the next page in place at a click on the older posts", async () => {
    const stream = load();
    assert.equal(stream.click(stream.link), true);
    await stream.settle();
    assert.equal(stream.cards.length, 1);
    assert.equal(stream.nav.removed, true);
  });

  test("leaves the other links alone, also after the last page", async () => {
    const stream = load();
    assert.equal(stream.click(stream.other), false);
    stream.click(stream.link);
    await stream.settle();
    assert.equal(stream.click(stream.other), false);
  });

  test("follows the older posts when a page fails to load, and no longer loads in place", async () => {
    const stream = load({ fails: true });
    assert.equal(stream.click(stream.link), true);
    await stream.settle();
    assert.equal(stream.location.assigned, "/en/posts/page/2/");
    assert.equal(stream.cards.length, 0);
    assert.equal(stream.click(stream.link), false);
  });

  test("lets a click on the older posts navigate while a page is loading", async () => {
    const stream = load();
    stream.click(stream.link);
    assert.equal(stream.click(stream.link), false);
    await stream.settle();
  });
});
