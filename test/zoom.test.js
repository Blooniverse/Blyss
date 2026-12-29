import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

const root = fileURLToPath(new URL("..", import.meta.url));
const script = await readFile(join(root, "starters/lean/static/assets/js/zoom.js"), "utf8");

// A window of outer pixels, whose toolbars take chrome of them, on a display of a density, at a zoom. As Chrome does,
// it gives the size of the page in pixels of the zoom, and that of the window without it.
function open({ outer = [1920, 1080], chrome = [0, 88], density = 1, zoom = 1, pinch = 1, framed = false } = {}) {
  const handlers = {};
  const attributes = {};
  const window = {
    visualViewport: { scale: pinch },
    addEventListener: (type, handler) => { handlers[type] = handler; },
    document: {
      documentElement: {
        style: { setProperty: (name, value) => { attributes[name] = value; } },
        toggleAttribute: (name, on) => { attributes[name] = on; }
      }
    }
  };
  window.window = window;
  window.parent = framed ? {} : window;
  const resize = (zoom, size = outer) => {
    [window.outerWidth, window.outerHeight] = size;
    [window.innerWidth, window.innerHeight] = size.map((length, axis) => Math.floor((length - chrome[axis]) / zoom));
    window.devicePixelRatio = density * zoom;
  };
  resize(zoom);
  // The script compares parent with window, so that both have to be the global object of its context.
  runInNewContext(`if (parent === window) parent = globalThis; window = globalThis;\n${script}`, window);
  return { attributes, window, handlers, resize: (...size) => { resize(...size); handlers.resize(); } };
}

const zoomOf = options => Number(open(options).attributes["--zoom"].toFixed(2));

describe("the zoom of the browser", () => {
  test("is found at each step, on displays of each density", () => {
    for (const density of [1, 1.25, 1.5, 2, 3]) {
      for (const zoom of [0.5, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5]) {
        assert.equal(zoomOf({ density, zoom }), zoom, `${zoom * 100}% at a density of ${density}`);
      }
    }
  });

  test("is found at steps of a browser's own", () => {
    assert.equal(zoomOf({ zoom: 1.44 }), 1.44);
    assert.equal(zoomOf({ zoom: 1.3, density: 2 }), 1.3);
  });

  test("is not mistaken for a sidebar, for toolbars or for a page in a frame", () => {
    assert.equal(zoomOf({ chrome: [400, 88] }), 1);
    assert.equal(zoomOf({ chrome: [400, 200], density: 2 }), 1);
    assert.equal(zoomOf({ chrome: [400, 88], zoom: 1.5 }), 1.5);
    assert.equal(zoomOf({ outer: [1000, 600], chrome: [320, 121], density: 1.25 }), 1);
    assert.equal(zoomOf({ outer: [1600, 860], chrome: [240, 121], density: 1.2 }), 1);
    assert.equal(zoomOf({ outer: [1200, 752], chrome: [240, 121], density: 1.6 }), 1);
    assert.equal(zoomOf({ chrome: [384, 121], density: 1.5 }), 1);
    assert.equal(zoomOf({ outer: [1600, 900], chrome: [60, 88], density: 1.25, zoom: 1.1 }), 1.1);
    assert.equal(zoomOf({ outer: [1536, 816], chrome: [184, 121], density: 2.5, zoom: 1.1 }), 1.1);
    assert.equal(zoomOf({ zoom: 2, framed: true }), 1);
  });

  test("is found on displays of an uncommon density and in full screen", () => {
    for (const density of [1.1, 1.2, 1.4, 1.6, 1.8]) {
      for (const zoom of [1, 1.1, 1.25, 1.5, 2, 2.5, 5]) {
        for (const chrome of [[0, 88], [16, 121]]) {
          assert.equal(zoomOf({ density, zoom, chrome }), zoom, `${zoom * 100}% at a density of ${density}, toolbars ${chrome}`);
        }
      }
    }
    assert.equal(zoomOf({ density: 1.6, zoom: 1.1, chrome: [16, 88] }), 1.1);
    assert.equal(zoomOf({ chrome: [0, 0], zoom: 1.75 }), 1.75);
  });

  test("is not mistaken for the desktop site on a phone or a tablet", () => {
    for (const [outer, density] of [[[412, 839], 2.625], [[393, 760], 3], [[800, 1200], 2]]) {
      const zoom = outer[0] / 980;
      // The page is 980px wide and shrunk to the display, whose density stays.
      assert.equal(zoomOf({ outer, chrome: [0, 0], density: density / zoom, zoom, pinch: zoom }), 1);
    }
  });

  test("stays 1 in a browser that gives the size of the window with the zoom, as Firefox does", () => {
    assert.equal(zoomOf({ outer: [960, 540], chrome: [0, 44], density: 2 }), 1);
  });

  test("follows a change, but not two fingers", () => {
    const page = open();
    page.resize(1.5);
    assert.equal(page.attributes["--zoom"], 1.5);
    page.window.visualViewport.scale = 2;
    page.resize(2);
    assert.equal(page.attributes["--zoom"], 1.5);
  });

  test("does not mark a window as narrow while it prints", () => {
    const { attributes, handlers, window } = open({ zoom: 2 });
    for (const pinch of [1, 2]) {
      window.visualViewport.scale = pinch;
      handlers.beforeprint();
      assert.equal(attributes["data-narrow"], false);
      handlers.afterprint();
      assert.equal(attributes["data-narrow"], true);
    }
  });

  test("marks a window as narrow or low for its text, but none without zoom", () => {
    const marksOf = options => { const { attributes } = open(options); return [attributes["data-narrow"], attributes["data-low"]]; };
    assert.deepEqual(marksOf({ zoom: 1.5 }), [false, false]);
    assert.deepEqual(marksOf({ zoom: 2 }), [true, false]);
    assert.deepEqual(marksOf({ zoom: 3 }), [true, true]);
    assert.deepEqual(marksOf({ outer: [3840, 2160], zoom: 3 }), [true, true]);
    for (const outer of [[1920, 1080], [800, 880], [600, 1000], [900, 300]]) assert.deepEqual(marksOf({ outer }), [false, false]);
  });
});
