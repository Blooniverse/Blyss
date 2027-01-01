import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { textOf, withDescriptions } from "../src/build/html.js";
import { useTestContent } from "./site.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const script = await readFile(join(root, "starters/lean/static/assets/js/search.js"), "utf8");
// The functions of the script, on a page without a search field.
const { indexSections, findPages, excerptOf } = runInNewContext(`${script};({ indexSections, findPages, excerptOf })`, { document: { querySelector: () => null } });

describe("the index of the search", () => {
  let site;
  let config;
  const run = (...args) => spawnSync(process.execPath, [join(root, "bin", "blyss.js"), ...args], { cwd: site, encoding: "utf8" });
  const output = path => readFile(join(site, "public", path), "utf8");
  const recordsOf = async path => JSON.parse(await output("en/search.json")).records.filter(record => record.url.startsWith(path));

  before(async () => {
    site = await mkdtemp(join(tmpdir(), "blyss-search-"));
    assert.equal(run("init", ".").status, 0);
    await useTestContent(site);
    config = (await readFile(join(site, "blyss.config.js"), "utf8")).replace('baseUrl: "https://example.com"', 'baseUrl: "https://example.com/docs"');
    await writeFile(join(site, "blyss.config.js"), config);
    await writeFile(join(site, "_content/en/posts/found.md"), "---\ntitle: Found & kept\ndescription: What it says\ndate: 2031-01-02\ntags: [Blyss]\n---\n" +
      "First *wor*d &amp; more.[^1]\n\n## One `a < b`\n\n| A | B |\n| - | - |\n| c | d |\n\n### Deeper $\\text{metres}$\n\n$x^2$ stays out.\n\n(own-label)=\n## Two\n\n<!-- hidden -->\n\nLast.\n\n[^1]: The note.\n");
    await writeFile(join(site, "_content/en/posts/unfinished.md"), "---\ntitle: Left out\ndraft: true\n---\nText.\n");
    const result = run("build");
    assert.equal(result.status, 0, result.stderr);
  });
  after(() => rm(site, { recursive: true, force: true }));

  test("has a record for each page, heading and text, in the form of Myst, with the path of the website", async () => {
    const url = "/docs/en/posts/found/";
    const lvl1 = "Found & kept";
    const one = { lvl1, lvl2: "One a < b" };
    const deeper = { ...one, lvl3: "Deeper" };
    const two = { lvl1, lvl2: "Two" };
    const records = await recordsOf(url);
    assert.match(records.at(-1).content, /^Last\. .*The note\.$/);
    assert.deepEqual(records.slice(0, -1), [
      { hierarchy: { lvl1 }, type: "lvl1", url, description: "What it says", tags: ["Blyss"], position: 0 },
      { hierarchy: { lvl1 }, type: "content", url, content: "First word & more.", position: 1 },
      { hierarchy: one, type: "lvl2", url: `${url}#one-a--b`, position: 2 },
      { hierarchy: one, type: "content", url: `${url}#one-a--b`, content: "A B c d", position: 3 },
      { hierarchy: deeper, type: "lvl3", url: `${url}#deeper-metres`, position: 4 },
      { hierarchy: deeper, type: "content", url: `${url}#deeper-metres`, content: "stays out.", position: 5 },
      { hierarchy: two, type: "lvl2", url: `${url}#own-label`, position: 6 }
    ]);
    for (const { url } of records.filter(record => record.url.includes("#"))) {
      assert.ok((await output("en/posts/found/index.html")).includes(` id="${url.split("#")[1]}"`), url);
    }
  });

  test("has a record for the sources of a text, with them and its footnotes below it", async () => {
    const records = (await recordsOf("/docs/en/")).filter(record => record.hierarchy.lvl2 === "References");
    assert.ok(records.length > 1);
    for (const { type, url } of records) assert.match(`${type} ${url}`, /^(?:lvl2|content) .*#references/);
  });

  test("leaves out drafts, lists and the not-found page, and each page names the index of its language", async () => {
    const urls = (await recordsOf("")).map(record => record.url);
    for (const path of ["posts/unfinished/", "posts/", "tags/", "404"]) assert.ok(!urls.some(url => url.split("#")[0] === `/docs/en/${path}`), path);
    for (const path of ["en/index.html", "en/404.html", "en/posts/index.html"]) assert.ok((await output(path)).includes('data-index="/docs/en/search.json"'), path);
    assert.ok((await output("de/index.html")).includes('data-index="/docs/de/search.json"'));
  });

  test("is not written with search: false, and refuses another value or a file in its place", async () => {
    const file = join(site, "blyss.config.js");
    const own = join(site, "static", "en");
    try {
      await writeFile(file, config.replace("search: true", "search: 1"));
      assert.equal(run("build").stderr, "Cannot use search 1: it must be true or false.\n");
      await mkdir(own);
      await writeFile(join(own, "search.json"), "{}");
      await writeFile(file, config);
      assert.match(run("build").stderr, /the build writes the file \/en\/search\.json\.\nDelete the file, or set search to false in blyss\.config\.js\.\n$/);
      await rm(own, { recursive: true });
      await writeFile(file, config.replace("search: true", "search: false"));
      assert.equal(run("build").status, 0);
      assert.ok(!(await readdir(join(site, "public", "en"))).includes("search.json"));
      assert.ok((await output("en/index.html")).includes('data-index=""'));
    } finally {
      await rm(own, { recursive: true, force: true });
      await writeFile(file, config);
    }
  });

  test("reads the text of HTML: words across inline elements, blocks apart, no scripts, drawings or formulas", () => {
    assert.equal(textOf('<p title="a > b">Wo<b>rd</b></p><p>Next&nbsp;one&shy;s</p><svg><text>no</text></svg><math><mi>x</mi></math><script>no</script>'), "Word Next ones");
    assert.equal(textOf("K&ouml;ln &ndash; caf&eacute;, Stra&szlig;e &amp;ouml;"), "Köln – café, Straße &ouml;");
    assert.equal(textOf("Move &rarr; &frac12; &alpha;&Omega; &le; &there4; &amp;rarr; &lt;b&gt; &lang;x&rang; &unknown;"), "Move → ½ αΩ ≤ ∴ &rarr; <b> \u27e8x\u27e9 &unknown;");
  });
});

test("reads the description of an image, however its attributes are written", () => {
  for (const [tag, text] of [
    ['<img src="/a.svg" alt="The logo">', "The logo"], ["<IMG src='/a.svg' ALT='The logo'/>", "The logo"], ["<img alt=Logo src=/a.svg>", "Logo"],
    ['<img title="a > b" alt="c > d" data-note="e > f">', "c > d"], ['<img alt="a <b> &amp; &ouml;">', "a <b> & ö"], ["<img src=/a.svg>", ""], ["<img alt>", ""]
  ]) assert.equal(textOf(withDescriptions(`Of ${tag}.`)), `Of ${text}.`, tag);
});

describe("the search field", () => {
  const page = (name, title, content, more = {}) => [
    { type: "lvl1", url: `/${name}/`, hierarchy: { lvl1: title }, ...more },
    { type: "content", url: `/${name}/`, hierarchy: { lvl1: title }, content }
  ];
  const words = indexSections([
    ...page("config", "Configuration", "Every setting. Configuration configuration configuration."),
    ...page("other", "Other", "The configuration of the host, with a search."),
    { type: "lvl2", url: "/other/#deep", hierarchy: { lvl1: "Other", lvl2: "Übersetzung" } },
    { type: "content", url: "/other/#deep", hierarchy: { lvl1: "Other", lvl2: "Übersetzung" }, content: "Straße und Café. Die Textübertragung." },
    { type: "lvl3", url: "/other/#deeper", hierarchy: { lvl1: "Other", lvl2: "Übersetzung", lvl3: "Format" } },
    { type: "content", url: "/other/#deeper", hierarchy: { lvl1: "Other", lvl2: "Übersetzung", lvl3: "Format" }, content: "Atom, in any Übersetzung." },
    { type: "lvl2", url: "/other/#last", hierarchy: { lvl1: "Other", lvl2: "Last" } },
    { type: "content", url: "/other/#last", hierarchy: { lvl1: "Other", lvl2: "Last" }, content: "Atom." }
  ]);
  const search = query => Array.from(findPages(words, query).results, ({ section }) => section.url);

  test("finds the pages with all words, those in titles first, and links the best section", () => {
    assert.deepEqual(search("configuration"), ["/config/", "/other/"]);
    assert.deepEqual(search("CONFIG"), ["/config/", "/other/"]);
    assert.deepEqual(search("configuration host"), ["/other/"]);
    assert.deepEqual(search("strasse cafe"), ["/other/#deep"]);
    // The title of the page counts for its sections too.
    assert.deepEqual(search("other übersetzung"), ["/other/#deep"]);
    assert.deepEqual(search("other cafe"), ["/other/#deep"]);
    assert.deepEqual(search("other"), ["/other/"]);
    // So does the heading above a section.
    assert.deepEqual(search("übersetzung atom"), ["/other/#deeper"]);
    for (const query of ["übertragung", "uebertragung"]) assert.deepEqual(search(query), ["/other/#deep"], query);
    for (const query of ["Übersetzung", "ubersetzung", "uebersetzung"]) assert.deepEqual(search(query), ["/other/#deep"], query);
    for (const query of ["", "?", "nowhere", "configuration nowhere"]) assert.deepEqual(search(query), [], query);
  });

  test("finds a word with one typo, but none of a short word or if the word is found as it is", () => {
    for (const typo of ["serch", "seerch", "searrch", "saerch", "xearch", "searcj", "earch"]) assert.deepEqual(search(typo), ["/other/"], typo);
    assert.deepEqual(search("confgu"), ["/config/", "/other/"]);
    for (const query of ["sxxrch", "hst", "serhc x"]) assert.deepEqual(search(query), [], query);
    assert.deepEqual([...findPages(words, "host").found], ["host"]);
    assert.deepEqual(search("x".repeat(100000)), []);
  });

  test("shows a part of the text around the first word found, and marks the words", () => {
    const text = `${"before ".repeat(20)}the Café here ${"after ".repeat(60)}`;
    const pieces = Array.from(excerptOf(text, new Set(["cafe"])), piece => ({ ...piece }));
    assert.deepEqual(pieces.filter(piece => piece.found), [{ text: "Café", found: true }]);
    assert.equal(pieces[0].text, "… ");
    assert.ok(pieces.map(piece => piece.text).join("").length < 180);
    assert.equal(Array.from(excerptOf(text, new Set(["cafe"]), Infinity), piece => piece.text).join(""), text);
  });

  // The script on a page whose index loads once answer is called, with the results that it shows.
  function open() {
    const element = (more = {}) => ({ handlers: {}, addEventListener(type, handler) { this.handlers[type] = handler; }, append() {}, ...more });
    const clicked = [];
    let shown = [];
    const list = element({ querySelectorAll: () => [], replaceChildren: (...items) => { shown = items; },
      querySelector: () => shown[0] && { click: () => clicked.push(shown[0].link.href) } });
    const panel = { hidden: true, querySelector: selector => (selector === "ul" ? list : {}) };
    const input = element({ value: "", focus() { this.handlers.focus(); } });
    const field = element({ hidden: true, dataset: { index: "/en/search.json", nothing: "Nothing" }, contains: () => false,
      querySelector: selector => (selector === "input" ? input : panel) });
    const document = element({ querySelector: () => field, createElement: () => element({ append(link) { this.link = link; } }) });
    const records = ["alpha", "beta"].map(name => ({ type: "lvl1", url: `/${name}/`, hierarchy: { lvl1: name } }));
    let answer;
    runInNewContext(script, { document, fetch: () => new Promise(resolve => { answer = () => resolve({ ok: true, json: async () => ({ records }) }); }) });
    const settled = () => new Promise(resolve => setTimeout(resolve, 5));
    return { document, field, input, panel, clicked, settled,
      type: value => { input.value = value; input.handlers.input(); }, press: key => field.handlers.keydown({ key, target: input }),
      answer: () => { answer(); return settled(); } };
  }

  test("closes for good: an index that loads later, or the focus that Escape gives back, does not open it again", async () => {
    for (const leave of [page => page.document.handlers.click({}), page => page.press("Escape")]) {
      const page = open();
      assert.equal(page.field.hidden, false);
      page.type("alpha");
      leave(page);
      await page.answer();
      assert.equal(page.panel.hidden, true);
      page.type("alpha");
      await page.settled();
      assert.equal(page.panel.hidden, false);
      page.press("Escape");
      await page.settled();
      assert.equal(page.panel.hidden, true);
    }
  });

  test("opens the first result at Enter, but none of a word typed after it", async () => {
    const page = open();
    page.type("alpha");
    page.press("Enter");
    page.type("beta");
    await page.answer();
    assert.deepEqual(page.clicked, []);
    page.press("Enter");
    await page.settled();
    assert.deepEqual(page.clicked, ["/beta/"]);
  });
});
