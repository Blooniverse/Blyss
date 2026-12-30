import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";
import { marked } from "marked";
import { escapeHtml } from "../src/build/html.js";
import { useTestContent } from "./site.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const cli = join(root, "bin", "blyss.js");
const script = await readFile(join(root, "starters/lean/static/assets/js/copy-markdown.js"), "utf8");

// Runs the script on a page with the button, whose link leads to the text of a file, and returns what a click does.
function open({ text, kind = "book", link = true, ok = true, secure = true, clipboard, ClipboardItem }) {
  const status = { textContent: "" };
  const requested = [];
  let click;
  let clear;
  const container = {
    hidden: true,
    dataset: { copied: "Copied", failed: "Failed", unavailable: "Unavailable" },
    querySelector: selector => (selector === "button" ? { addEventListener: (event, handler) => { click = handler; } } : status)
  };
  runInNewContext(script, {
    document: {
      body: { dataset: { kind } },
      querySelector: selector => (selector === ".copy-markdown" ? container : link ? { href: "https://example.com/index.md" } : null)
    },
    fetch: async url => { requested.push(url); return { ok, status: ok ? 200 : 404, text: async () => text }; },
    navigator: { clipboard }, window: { isSecureContext: secure, ClipboardItem }, ClipboardItem, Blob,
    setTimeout: callback => { clear = callback; }, clearTimeout() {}
  });
  return { container, status, requested, click: () => click(), clear: () => clear() };
}

// What the button copies of a text.
async function copyOf(text) {
  let copied;
  await open({ text, clipboard: { writeText: async value => { copied = value; } } }).click();
  return copied;
}

describe("copying Markdown", () => {
  let site;
  const body = '\nGrüße & <tag href="/hello"> "quoted"\n\n```{componentSlider}\n```\n\n```html\n</script>\n```\n';
  const title = 'Copy: "test" *bold* & <tag> [link](https://example.com) # person@example.com www.example.com $HOME/$USER';
  const copied = `# Copy: "test" \\*bold\\* &amp; \\<tag\\> \\[link\\](https\\://example.com) \\# person\\@example.com www\\.example.com \\$HOME/\\$USER\n\n<https://example.com/docs/en/books/manual/copy-test/>\n${body}`;
  const run = args => spawnSync(process.execPath, [cli, ...args], { cwd: site, encoding: "utf8" });
  const page = path => readFile(join(site, "public", path, "index.html"), "utf8");
  // A book of the test's own, beside those of the content.
  const book = "books/manual";

  before(async () => {
    site = await mkdtemp(join(tmpdir(), "blyss-copy-"));
    let result = run(["init", "."]);
    assert.equal(result.status, 0, result.stderr);
    await useTestContent(site);
    const config = join(site, "blyss.config.js");
    await writeFile(config, (await readFile(config, "utf8")).replace('baseUrl: "https://example.com"', 'baseUrl: "https://example.com/docs"'));
    // The docs need the start page of their book.
    for (const language of ["en", "de"]) {
      await mkdir(join(site, "_content", language, book), { recursive: true });
      await writeFile(join(site, "_content", language, book, "index.md"), "---\ntitle: Manual\ntranslationKey: manual\n---\n\nText.\n");
    }
    await writeFile(join(site, `_content/de/${book}/kopieren.md`), "---\ntitle: Kopieren\n---\n\nDer *Text*.\n");
    await writeFile(join(site, `_content/en/${book}/copy-test.md`),
      `---\ntitle: ${JSON.stringify(title)}\ndescription: Private description\ntranslationKey: copy-test\n---\n${body}`);
    await writeFile(join(site, `_content/en/${book}/untitled.md`), "---\ndescription: Private description\n---\n\nUntitled body.\n");
    await writeFile(join(site, `_content/en/${book}/no-front-matter.md`), "No front matter.\n");
    await writeFile(join(site, `_content/en/${book}/no-blank-line.md`), "---\ntitle: Tight\n---\nBody immediately follows.\n");
    await writeFile(join(site, `_content/en/${book}/code.md`), "---\ntitle: Code\n---\n\n    code\n\n---\n\nText.\n");
    await writeFile(join(site, "_content/en/posts/copy-test-post.md"), "---\ntitle: Post\n---\n\nPost body.\n");
    result = run(["build"]);
    assert.equal(result.status, 0, result.stderr);
  });
  after(() => rm(site, { recursive: true, force: true }));

  const markdown = path => readFile(join(site, "public", path, "index.md"), "utf8");

  test("copies the title as a heading, the URL and the authored body, in both languages", async () => {
    assert.equal(await copyOf(await markdown(`en/${book}/copy-test`)), copied);
    assert.equal(marked.parse(copied).split("\n")[0], `<h1>${escapeHtml(title)}</h1>`);
    assert.equal(await copyOf(await markdown(`de/${book}/kopieren`)), "# Kopieren\n\n<https://example.com/docs/de/books/manual/kopieren/>\n\nDer *Text*.\n");
    assert.equal(await copyOf(await markdown("en/posts/copy-test-post")), "# Post\n\n<https://example.com/docs/en/posts/copy-test-post/>\n\nPost body.\n");
    const html = await page(`en/${book}/copy-test`);
    assert.match(html, /<button type="button">Copy Markdown<\/button>/);
    assert.match(html, /src="\/docs\/assets\/js\/copy-markdown\.js"/);
    assert.match(await page(`de/${book}/kopieren`), /<button type="button">Markdown kopieren<\/button>/);
  });

  test("leaves out the front matter, and no other text between lines of ---", async () => {
    for (const [path, heading, text] of [["untitled", "", "Untitled body.\n"], ["no-front-matter", "", "No front matter.\n"],
      ["no-blank-line", "# Tight\n\n", "Body immediately follows.\n"], ["code", "# Code\n\n", "    code\n\n---\n\nText.\n"]]) {
      assert.equal(await copyOf(await markdown(`en/${book}/${path}`)), `${heading}<https://example.com/docs/en/${book}/${path}/>\n\n${text}`);
    }
  });

  test("shows the button only where the page links to its Markdown, and never on a home page", async () => {
    const link = /<link rel="alternate" type="text\/markdown"/;
    for (const path of ["en/pages/about", "en/posts/copy-test-post", `en/${book}/copy-test`]) assert.match(await page(path), link);
    for (const html of [await page("en/posts"), await readFile(join(site, "public", "en", "404.html"), "utf8")]) assert.doesNotMatch(html, link);
    for (const [settings, hidden] of [[{}, false], [{ link: false }, true], [{ kind: "home" }, true]]) {
      assert.equal(open(settings).container.hidden, hidden);
    }
  });

  test("reads the Markdown only on a click, and reports success or failure", async () => {
    let written;
    const clipboard = { writeText: async text => { written = text; } };
    const opened = open({ text: "---\ntitle: \"A\"\n---\n\n# Ä\n", clipboard });
    assert.deepEqual(opened.requested, []);
    await opened.click();
    assert.deepEqual(opened.requested, ["https://example.com/index.md"]);
    assert.equal(written, "# Ä\n");
    assert.equal(opened.status.textContent, "Copied");
    opened.clear();
    assert.equal(opened.status.textContent, "");
    clipboard.writeText = async () => { throw new Error("Permission denied"); };
    await opened.click();
    assert.equal(opened.status.textContent, "Failed");
    // The page of an error is no Markdown to copy.
    written = undefined;
    const missing = open({ text: "Not found", ok: false, clipboard: { writeText: async text => { written = text; } } });
    await missing.click();
    assert.equal(written, undefined);
    assert.equal(missing.status.textContent, "Failed");
  });

  test("starts to write before the Markdown arrives where the browser takes a promise, as Safari asks", async () => {
    class ClipboardItem { constructor(data) { this.data = data; } }
    let item;
    const clipboard = { writeText: () => assert.fail("too late for Safari"), write: async items => { item = items[0]; await item.data["text/plain"]; } };
    const opened = open({ text: "---\ntitle: \"A\"\n---\n\n# A\n", clipboard, ClipboardItem });
    const done = opened.click();
    assert.ok(item, "write runs within the click");
    await done;
    assert.equal(await (await item.data["text/plain"]).text(), "# A\n");
    assert.equal(opened.status.textContent, "Copied");
    const missing = open({ text: "", ok: false, clipboard, ClipboardItem });
    await missing.click();
    assert.equal(missing.status.textContent, "Failed");
  });

  test("explains when clipboard access is unavailable", async () => {
    for (const settings of [{ clipboard: undefined }, { clipboard: { writeText() {} }, secure: false }]) {
      const opened = open(settings);
      assert.equal(opened.container.hidden, false);
      assert.equal(opened.status.textContent, "");
      await opened.click();
      assert.equal(opened.status.textContent, "Unavailable");
      assert.deepEqual(opened.requested, []);
    }
  });
});
