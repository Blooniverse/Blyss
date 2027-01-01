import assert from "node:assert/strict";
import { test } from "node:test";
import { escapeHtml } from "../src/build/html.js";

const load = async name => (await import(`../starters/lean/components/component${name}/component${name}.data.js`)).default;
const values = frontMatter => ({
  settings: {}, content: "", source: "", texts: [], labels: {}, languageKey: "en", renderDocument: text => text, escapeHtml, frontMatter,
  refuse: (setting, value, requirement) => new Error(`${setting}: ${value} is not ${requirement}`)
});

test("heads a component only with a title of its own, and names it for screen readers in any case", async () => {
  const ariaLabel = "Bild & Ton";
  for (const name of ["Gallery", "Slider", "Flower", "LiveDemo", "VideoPlayer", "AudioPlayer", "MediaPlayer"]) {
    const data = await load(name);
    const shown = frontMatter => {
      const { heading, name } = data(values(frontMatter));
      return [heading, name];
    };
    assert.deepEqual(shown({ ariaLabel }), ["", "Bild &amp; Ton"], name);
    assert.deepEqual(shown({ ariaLabel, title: "" }), ["<h3></h3>", "Bild &amp; Ton"], name);
    assert.deepEqual(shown({ ariaLabel, title: "Dawn & dusk" }), ["<h3>Dawn &amp; dusk</h3>", "Dawn &amp; dusk"], name);
    assert.ok(shown({})[1], name);
  }
});

test("gives a diagram a caption only with a title of its own", async () => {
  for (const name of ["Mermaid", "Flowchart", "VegaLite"]) {
    const data = await load(name);
    assert.equal(data(values({})).caption, "", name);
    assert.equal(data(values({ title: "A & B" })).caption, "<figcaption>A &amp; B</figcaption>", name);
  }
});
