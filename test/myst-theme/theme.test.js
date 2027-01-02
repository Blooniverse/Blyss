// Builds websites with the theme for Myst, with mystmd and Jupyter Book. scripts/test-myst-theme.sh installs the two and runs this.
import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer as createWebServer } from "node:http";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const test = dirname(fileURLToPath(import.meta.url));
const site = join(test, "site");
const theme = join(test, "../../starters/lean/_authoring/desktop/myst-theme");
const tool = name => join(process.env.MYST_TOOLS, "node_modules/.bin", name);
const output = mkdtempSync(join(tmpdir(), "myst-theme-"));
after(() => rmSync(output, { recursive: true, force: true }));

// Builds the test website with a tool and returns its files and what the tool said.
async function build(name, env = {}, cwd = site) {
  rmSync(join(cwd, "_build"), { recursive: true, force: true });
  const { stdout, stderr } = await promisify(execFile)(tool(name), ["build", "--html"], { cwd, env: { ...process.env, BASE_URL: "", ...env }, maxBuffer: 1e8 });
  const folder = mkdtempSync(join(output, "website-"));
  cpSync(join(cwd, "_build/html"), folder, { recursive: true });
  const read = path => readFileSync(join(folder, path.endsWith("/") ? `${path}index.html` : path), "utf8");
  const pages = readdirSync(folder, { recursive: true }).filter(file => file.endsWith("index.html") || file.endsWith("404.html")).map(file => `/${file.replaceAll("\\", "/").replace(/index\.html$/, "")}`);
  return { folder, read, pages, log: stdout + stderr };
}
const graphOf = html => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1])["@graph"];
const nodeOf = (html, type) => graphOf(html).find(node => node["@type"] === type);

// Every link, image, script and stylesheet of every page leads to a file, and every fragment to an id, which is the only
// one of its name.
function assertLinks({ folder, read, pages }, basePath = "") {
  const idsOf = html => [...html.matchAll(/\sid="([^"]*)"/g)].map(([, id]) => id);
  for (const page of pages) {
    const html = read(page);
    const ids = idsOf(html);
    assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), [], `${page} has an id twice`);
    for (const [, url] of html.matchAll(/\s(?:href|src|data-(?:css|module|index))="([^"]*)"/g)) {
      if (/^(?:https?:|data:)/.test(url) || !url || url.endsWith("/en/nowhere/")) continue;
      const [path, fragment] = url.split("#");
      assert.ok(!path || path.startsWith(`${basePath}/`), `${page}: ${url} leaves ${basePath}`);
      const target = path.slice(path ? basePath.length : 0) || page;
      const file = join(folder, decodeURIComponent(target.endsWith("/") ? `${target}index.html` : target));
      assert.ok(existsSync(file), `${page}: ${url} leads nowhere`);
      if (fragment) assert.ok(idsOf(readFileSync(file, "utf8")).includes(decodeURIComponent(fragment)), `${page}: ${url} has no such id`);
    }
  }
}

describe("a website with Myst", () => {
  let built;
  before(async () => { built = await build("myst"); });

  it("gives every page an address below its language", () => {
    assert.deepEqual(built.pages.filter(page => !/\/(?:tags|posts)\//.test(page)).sort(), ["/", "/404.html", "/de/", "/de/404.html", "/de/guide/komponenten/", "/en/", "/en/404.html", "/en/guide/components/", "/en/guide/syntax/"]);
    assert.match(built.read("/"), /http-equiv="refresh" content="0; url=\/en\/"/);
    assert.match(built.read("/de/"), /<html lang="de">/);
  });

  it("leads every link to a file and every fragment to an id, and names the one that is dead", () => {
    assertLinks(built);
    assert.match(built.log, /1 link leads to no page: \/en\/nowhere\//);
  });

  it("shows every block of the test website", () => {
    assert.doesNotMatch(built.log, /does not show|unknown directive|unknown role|cannot read/);
    const html = built.read("/en/guide/syntax/");
    assert.match(html, /<details class="admonition tip dropdown">/);
    assert.match(html, /<th style="text-align: right">Right<\/th>/);
    assert.match(html, /<figcaption><span class="caption-number">Figure\s1:<\/span> Three waves<\/figcaption>/);
    assert.match(html, /<math [^>]*display="block"/);
    assert.match(html, /<p class="card-title"><a href="\/en\/guide\/components\/">A card<\/a><\/p>/);
    assert.match(html, /class="hljs-string">&quot;&lt;b&gt;&quot;/);
    assert.match(html, /\(<a href="#cite-knuth1984">Knuth, 1984<\/a>\)/);
    assert.match(html, /Theorem 1 \(Euclid\)/);
    // The callout that the author has named keeps the id.
    assert.match(html, /<h3 id="twice-1">Twice<\/h3>\n<div id="twice"/);
  });

  it("speaks the language of the page", () => {
    const html = built.read("/de/");
    assert.match(html, /<p class="admonition-title">Anmerkung<\/p>/);
    assert.match(html, /placeholder="Suchen"/);
    assert.match(built.read("/de/guide/komponenten/"), /aria-label="Abspielen"/);
  });

  it("links translations, with or without the same file name", () => {
    const html = built.read("/en/guide/components/");
    assert.match(html, /hreflang="de" href="https:\/\/example\.com\/de\/guide\/komponenten\/"/);
    assert.match(html, /<a href="\/de\/guide\/komponenten\/" hreflang="de"/);
    // A page without a translation leads to the start of the other language.
    assert.match(built.read("/en/guide/syntax/"), /<a href="\/de\/" hreflang="de"/);
  });

  it("shows the navigation of its language only", () => {
    const html = built.read("/de/guide/komponenten/");
    const navigation = /<div class="book">\n(<nav[\s\S]*?<\/nav>)/.exec(html)[1];
    assert.match(navigation, /Anleitung/);
    assert.doesNotMatch(navigation, /Guide|\/en\//);
    assert.doesNotMatch(html, />Syntax</);
  });

  it("lists posts over several pages, and tags with the number of their texts", () => {
    assert.ok(built.pages.includes("/en/posts/page/2/"));
    const html = built.read("/en/posts/");
    assert.ok(html.indexOf("Post 3") < html.indexOf("Post 2"));
    assert.match(built.read("/en/tags/"), /data-weight="9"><a href="\/en\/tags\/beta\/">beta<\/a> <span class="tag-count">\(4\)/);
    assert.match(built.read("/en/"), /2026-12-03<\/time> <a href="\/en\/posts\/261203-post-3\/">Post 3<\/a>/);
  });

  it("shows the tags of a text from A to Z, not in the order of its front matter", () => {
    const expected = ["alpha", "Über uns"];
    const html = built.read("/en/guide/syntax/");
    const card = /<a href="\/en\/guide\/syntax\/">[\s\S]*?<p class="post-card-tags">(.*?)<\/p>/.exec(built.read("/en/tags/alpha/"))[1];
    for (const shown of [html, card]) assert.deepEqual([...shown.matchAll(/rel="tag">([^<]*)</g)].map(([, name]) => name), expected);
    assert.deepEqual(graphOf(html).filter(node => node["@type"] === "DefinedTerm").map(({ name }) => name), expected);
  });

  it("describes a text in JSON-LD, whose references all have a node", () => {
    const html = built.read("/en/guide/syntax/");
    const article = nodeOf(html, "TechArticle");
    assert.equal(article.citation[0].name, "Knuth, D. E. (1984). The TeXbook. Addison-Wesley. 10.1000/texbook");
    assert.equal(article.headline, "Syntax & more");
    assert.equal(article.datePublished, "2026-12-01");
    assert.equal(article.dateModified, "2026-12-24");
    assert.equal(article.license, "https://creativecommons.org/licenses/by/4.0/");
    assert.deepEqual(article.author, { "@id": "https://orcid.org/0000-0002-1825-0097" });
    assert.equal(nodeOf(html, "Person").affiliation.name, "Analytical Engines");
    assert.deepEqual(article.citation.map(({ url }) => url), ["https://doi.org/10.1000/texbook"]);
    assert.equal(nodeOf(built.read("/en/posts/261203-post-3/"), "BlogPosting").headline, "Post 3");
    assert.deepEqual(nodeOf(built.read("/en/"), "TechArticle").workTranslation, [{ "@id": "https://example.com/de/#article" }]);
    for (const page of built.pages.filter(url => url !== "/" && !url.endsWith("404.html"))) {
      const graph = graphOf(built.read(page));
      const ids = new Set(graph.map(node => node["@id"]));
      for (const node of graph) for (const [field, value] of Object.entries(node)) {
        if (field === "workTranslation") continue; // a node of the other page
        for (const item of [value].flat()) if (item?.["@id"] && Object.keys(item).length === 1) assert.ok(ids.has(item["@id"]), `${page}: ${field} ${item["@id"]}`);
      }
    }
  });

  it("writes the sitemap, the feeds and the search index with the addresses of the website", () => {
    const sitemap = built.read("/sitemap.xml");
    const listed = [...sitemap.matchAll(/<loc>https:\/\/example\.com([^<]*)<\/loc>/g)].map(([, url]) => url).sort();
    assert.deepEqual(listed, built.pages.filter(url => url !== "/" && !url.endsWith("404.html")).sort());
    assert.match(built.read("/en/feed.xml"), /<link>https:\/\/example\.com\/en\/posts\/261203-post-3\/<\/link>/);
    assert.match(built.read("/en/feed.xml"), /The &amp;lt;em&amp;gt; of post 3/);
    const { records } = JSON.parse(built.read("/blyss-theme/search/en.json"));
    assert.ok(records.every(({ url }) => url.startsWith("/en/")));
    assert.deepEqual(records.find(({ type, url }) => type === "lvl1" && url === "/en/guide/syntax/").tags, ["alpha", "Über uns"]);
    // The heading gives its name to the callout of this label (see "shows every block").
    assert.equal(records.find(({ type, hierarchy }) => type === "lvl3" && hierarchy.lvl3 === "Twice").url, "/en/guide/syntax/#twice-1");
    assert.equal(JSON.parse(built.read("/myst.xref.json")).references.find(({ kind, identifier }) => kind === "heading" && identifier === "twice").html_id, "twice-1");
    assert.match(built.read("/robots.txt"), /Sitemap: https:\/\/example\.com\/sitemap\.xml/);
  });

  it("fills the components from their blocks", () => {
    const html = built.read("/en/guide/components/");
    const video = /<component-video-player[\s\S]*?<\/component-video-player>/.exec(html)[0];
    assert.match(video, /data-repeat="all"/);
    assert.match(video, /<h3>At the lake<\/h3>/);
    assert.match(video, /<li data-kind="video"><a class="title" href="\/dawn-\w+\.mp4">Dawn<\/a><img class="poster"/);
    assert.match(video, /class="track" href="[^"]*\.en\.vtt" hreflang="en">English/);
    assert.match(html, /<li data-kind="text">/);
    assert.match(html, /<figcaption>The <em>waves<\/em><\/figcaption>/);
    assert.match(html, /<data value="6">6<\/data> <span>Half a year<\/span>/);
    assert.match(html, /<data value="8">8<\/data> <span>Eight<\/span>/);
    assert.match(html, /contribution-agent[\s\S]*?Claude/);
    assert.match(html, /<script type="application\/json">\{"count":3,"text":"\\u003c\/script\\u003e"\}<\/script>/);
  });
});

describe("a website with Jupyter Book 2 below a path", () => {
  let built;
  before(async () => { built = await build("jupyter-book", { BASE_URL: "/docs" }); });

  it("leads every link to a file below the path", () => assertLinks(built, "/docs"));
  it("names the path in the JSON-LD, the sitemap and the search index", () => {
    assert.equal(nodeOf(built.read("/en/guide/syntax/"), "TechArticle").url, "https://example.com/docs/en/guide/syntax/");
    assert.match(built.read("/sitemap.xml"), /<loc>https:\/\/example\.com\/docs\/en\/<\/loc>/);
    assert.match(built.read("/blyss-theme/search/en.json"), /"url":"\/docs\/en\/guide\/syntax\/"/);
  });
});

// A website with one language, no settings of the theme but its address, and contents that are less tidy.
describe("a website with one language", () => {
  const cwd = join(output, "one");
  const files = {
    "myst.yml": `version: 1
project:
  title: One
  bibliography: [sources.bib]
  plugins: ["${join(theme, "plugin/blyss.mjs")}"]
  toc:
    - file: index.md
    - file: search.md
      title: Short in the contents
    - file: 概要.md
    - file: 入門.md
    - file: ordner/index.md
    - file: ordner/概要.md
    - url: https://outside.example/
      title: Outside
      children:
        - file: below.md
    - file: posts/trip/index.md
    - file: posts/plain.md
    - file: posts/unfinished.md
    - file: posts/secret.md
      hidden: true
site:
  template: ${theme}
  parts:
    footer: footer.md
  options:
    tag_order: author
    url: https://example.com
    language: de
    folders: true
`,
    "sources.bib": readFileSync(join(site, "sources.bib"), "utf8"),
    "index.md": `# One

## Contact

A note[^a]. See [](#quote), [](#card), [](#tab-two) and [the posts](/posts/), [a tag](/tags/c/) and [the feed](/feed.xml).

[^a]: Of the page.

(quote)=
> A quotation

(card)=
:::{card} Card
Body
:::

::::{tab-set}
:::{tab-item} Two
:name: tab-two
Text
:::
::::

\`\`\`{image} media/100% #1.svg
:alt: Full
\`\`\`

See also [](#terms), [](#newest), [](#pictures) and [a page in a folder](ordner/概要.md#inside).

(terms)=
\`\`\`{glossary}
Term
: What it means
\`\`\`

(newest)=
\`\`\`{recentPosts}
\`\`\`

(pictures)=
\`\`\`{componentGallery}
- ![Full](<media/plain.svg>)
\`\`\`

Cited {cite:p}\`knuth1984\`.

## References

\`\`\`{bibliography}
\`\`\`

After the sources.
`,
    "footer.md": "## Contact\n\nFooter[^a].\n\n[^a]: Of the footer.\n",
    "search.md": "---\ntitle: A very long title about the search\ntags: [Python, C, C++, C#, Python 入門]\n---\n\nText.\n",
    "概要.md": "# 概要\n\nText.\n",
    "入門.md": "# 入門\n\nText.\n",
    "ordner/index.md": "---\ntitle: Folder\n---\n\nText.\n",
    "ordner/概要.md": "---\ntitle: Inside\nthumbnail: \"../media/100% #1.svg\"\n---\n\n(inside)=\n## Part\n\nText.\n",
    "below.md": "---\nkernelspec:\n  name: python3\n  display_name: Python 3\n---\n\n# Below\n\n```{code-cell} python\n:tags: [remove-input]\nREMOVED = 1\n```\n\n```{code-cell} python\n:tags: [hide-input]\nFOLDED = 1\n```\n",
    "posts/trip/index.md": "---\ntitle: Trip\ndate: 2026-12-02\n---\n\nText.\n",
    "posts/plain.md": "---\ntitle: Plain\ndate: 2026-12-01\n---\n\nText.\n",
    // All lines of a front matter can be indented.
    "posts/unfinished.md": "---\n  title: Unfinished\n  draft: true # not yet\n  date: 2026-12-04\n  tags: [early]\n---\n\n(early-label)=\n## Part\n\n![Draft](../media/draft-only.svg)\n",
    "media/draft-only.svg": `${readFileSync(join(site, "media/rings.svg"), "utf8")}<!-- unfinished -->`,
    "posts/secret.md": "---\ntitle: Secret\ndate: 2026-12-03\ntags: [hush]\n---\n\nText.\n",
    "media/plain.svg": readFileSync(join(site, "media/rings.svg"), "utf8"),
    "media/100% #1.svg": readFileSync(join(site, "media/waves.svg"), "utf8")
  };
  let built;
  before(async () => {
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(cwd, path)), { recursive: true });
      writeFileSync(join(cwd, path), content);
    }
    built = await build("myst", {}, cwd);
  });

  it("leads every link to a file and every fragment to one id, and reports none that works", () => {
    assertLinks(built);
    assert.doesNotMatch(built.log, /to no page|has no file/);
    assert.match(built.read("/"), /<html lang="de">/);
  });
  it("gives a page with a name in another script its own address, or tells why it cannot", () => {
    assert.ok(built.pages.includes("/入門/"));
    assert.match(built.read("/"), /href="\/ordner\/概要\/#inside"/);
    assert.match(nodeOf(built.read("/ordner/概要/"), "TechArticle").image, /%25.*%231.*\.svg$/);
    assert.match(built.read("/sitemap.xml"), /<loc>https:\/\/example\.com\/%E5%85%A5%E9%96%80\/<\/loc>/);
    // The server of Myst does not deliver the first page of this kind.
    assert.match(built.log, /Myst has no address for the page "概要"/);
  });
  it("keeps tags apart that differ in a sign or a script", () => {
    for (const slug of ["c", "c-plus-plus", "c-sharp", "python", "python-入門"]) assert.ok(built.pages.includes(`/tags/${slug}/`), slug);
  });
  it("keeps the tags in the order of the front matter with tag_order: author", () => {
    assert.deepEqual([...built.read("/search/").matchAll(/rel="tag">([^<]*)</g)].map(([, name]) => name), ["Python", "C", "C++", "C#", "Python 入門"]);
  });
  it("shows a hidden post at its address alone", () => {
    assert.ok(built.pages.some(page => page.endsWith("/secret/")));
    for (const path of ["/posts/", "/feed.xml", "/sitemap.xml", "/tags/", "/blyss-theme/search/de.json"]) assert.doesNotMatch(built.read(path), /Secret|secret|hush/, path);
    assert.match(built.read("/posts/"), /Trip[\s\S]*Plain/);
  });
  it("leaves no trace of a draft", () => {
    for (const file of readdirSync(built.folder, { recursive: true, withFileTypes: true }).filter(entry => entry.isFile())) {
      assert.doesNotMatch(file.name, /unfinished|draft-only/i);
      if (/\.(?:html|xml|json|md|svg|txt)$/.test(file.name)) assert.doesNotMatch(readFileSync(join(file.parentPath, file.name), "utf8"), /unfinished|early/i, file.name);
    }
  });
  it("leaves out the code that a notebook removes, and folds what it hides", () => {
    const html = built.read("/below/");
    assert.doesNotMatch(html, /REMOVED/);
    assert.match(html, /<summary class="admonition-title">Code anzeigen<\/summary>\n<pre[\s\S]*FOLDED/);
  });
  it("lists the sources where the author asks for them", () => {
    const html = built.read("/");
    assert.equal(html.match(/<h\d id="references/g).length, 1);
    assert.ok(html.indexOf('id="cite-knuth1984"') < html.indexOf("After the sources."));
  });
  it("names a page in the navigation as the table of contents does, and keeps other websites out of the breadcrumb", () => {
    assert.match(built.read("/"), />Short in the contents<\/a>/);
    assert.match(built.read("/below/"), /href="https:\/\/outside\.example\/"/);
    assert.ok(!JSON.stringify(graphOf(built.read("/below/"))).includes("outside"));
  });
  it("keeps the search beside a page named search", () => assert.ok(JSON.parse(built.read("/blyss-theme/search/de.json")).records.length));
});

// Each language has two start pages, in either order of the table of contents.
describe("a website with an index.md and a pages/index.md", () => {
  it("keeps both at the addresses of their files", async () => {
    const cwd = join(output, "two");
    const order = { en: ["index", "pages/index"], de: ["pages/index", "index"] };
    const files = { "myst.yml": `version: 1\nproject:\n  title: Two\n  toc:\n${Object.entries(order).flatMap(([language, names]) => names.map(name => `    - file: ${language}/${name}.md\n`)).join("")}` +
      `site:\n  template: ${theme}\n  options: {folders: true, languages: [en, de], url: "https://example.com"}\n` };
    for (const [language, names] of Object.entries(order)) for (const name of names) files[`${language}/${name}.md`] = `# ${language} ${name}\n\nText.\n`;
    for (const [path, content] of Object.entries(files)) {
      mkdirSync(dirname(join(cwd, path)), { recursive: true });
      writeFileSync(join(cwd, path), content);
    }
    const built = await build("myst", {}, cwd);
    for (const language of ["en", "de"]) {
      assert.match(built.read(`/${language}/`), new RegExp(`<h1>${language} index</h1>`));
      assert.match(built.read(`/${language}/pages/`), new RegExp(`<h1>${language} pages/index</h1>`));
    }
    assert.doesNotMatch(built.log, /share the address/);
  });
});

// Small websites, each of the files given and a myst.yml with the plugin.
describe("drafts and keys in the front matter", () => {
  const buildOf = (name, files, options = "") => {
    const cwd = join(output, name);
    const all = { ...files, "myst.yml": `version: 1\nproject:\n  title: Small\n  plugins: ["${join(theme, "plugin/blyss.mjs")}"]\n  toc:\n${Object.keys(files).map(file => `    - file: ${file}\n`).join("")}` +
      `site:\n  template: ${theme}\n  options: {url: "https://example.com", folders: true${options}}\n` };
    for (const [path, content] of Object.entries(all)) {
      mkdirSync(dirname(join(cwd, path)), { recursive: true });
      writeFileSync(join(cwd, path), content);
    }
    return build("myst", {}, cwd);
  };

  it("stops at a draft that is neither true nor false", async () => {
    await assert.rejects(buildOf("misspelt", { "index.md": "# Start\n", "page.md": "---\ntitle: Page\ndraft: treu\n---\n\nText.\n" }),
      ({ stdout, stderr }) => /page\.md: its draft "treu" is neither true nor false/.test(stdout + stderr));
    assert.ok(!existsSync(join(output, "misspelt/_build/html/page")));
  });
  it("builds a website whose pages are all drafts", async () => {
    for (const [name, options] of [["empty", ""], ["empty-languages", ", languages: [en, de]"]]) {
      const built = await buildOf(name, { "en/index.md": "---\ntitle: Start\ndraft: true\n---\n\nText.\n" }, options);
      assert.match(built.log, /All pages are drafts/);
      assert.match(built.read("/"), /<h1>Page not found<\/h1>/);
      assert.doesNotMatch(built.read("/"), /http-equiv="refresh"/);
    }
  });
  // Each way to write a draft that Myst accepts either hides the page or stops the build, but never publishes it.
  it("publishes no draft, however its front matter is written", async () => {
    const notebook = (source, metadata = {}) => JSON.stringify({ cells: [{ cell_type: "markdown", metadata: {}, source }], metadata: { kernelspec: { name: "python3", display_name: "Python 3" }, ...metadata }, nbformat: 4, nbformat_minor: 5 });
    const drafts = {
      "braces.md": "---\n{title: Page, draft: true}\n---\n\nText.\n", "json.md": "---\n{\n  \"title\": \"Page\",\n  \"draft\": true\n}\n---\n\nText.\n",
      "words.md": "---\n{title: Page, description: 'draft: false', draft: true}\n---\n\nText.\n",
      "long.md": "---\ntitle: Page\ndraft: true\n-----\n\nText.\n", "indented.md": "---\ntitle: Page\ndraft: true\n ---\n\nText.\n", "four.md": "----\ntitle: Page\ndraft: true\n----\n\nText.\n",
      "fenced.md": "```yaml\ntitle: Page\ndraft: true\n```\n\nText.\n", "returns.md": "---\rtitle: Page\rdraft: true\r---\r\rText.\r", "open.md": "---\ntitle: Page\ndraft: true\n",
      "upper.MD": "---\ntitle: Page\n\"draft\" : True\n---\n\nText.\n", "upper-notebook.IPYNB": notebook(["---\n", "title: Page\n", "draft: true\n", "---\n", "\n", "Text."]),
      "cell.ipynb": notebook("---\ntitle: Page\ndraft: true\n---\n\nText."), "metadata.ipynb": notebook("Text.", { title: "Page", draft: true })
    };
    const built = await buildOf("written", { "index.md": "---\ntitle: Start\nabstract: |\n  The draft: a story\n---\n\nText.\n", "guide.md": "---\n{\"title\": \"Writing a draft: a guide\"}\n---\n\nText.\n", ...drafts });
    assert.deepEqual(built.pages.sort(), ["/", "/404.html", "/guide/"]);
    for (const [name, field] of [["next-line", "draft:\n  true"], ["question", "? draft\n: true"]]) {
      await assert.rejects(buildOf(name, { "index.md": "# Start\n", "page.md": `---\ntitle: Page\n${field}\n---\n\nText.\n` }), ({ stdout, stderr }) => /neither true nor false/.test(stdout + stderr), name);
    }
  });
  it("keeps what follows a # in quotes, and the texts of widgets and of the JSON-LD", async () => {
    const page = (title, key) => `---\ntitle: "${title} href='/en/'"\ntranslationKey: ${key}\n---\n\nText.\n`;
    const built = await buildOf("keys", { "en/index.md": page("One", '"guide #1"'), "en/two.md": page("Two", "'guide #2' # the second"), "de/index.md": page("Eins", "guide #1") , "de/zwei.md": page("Zwei", '"guide #2"') }, ", languages: [en, de]");
    assert.match(built.read("/en/two/"), /hreflang="de" href="https:\/\/example\.com\/de\/zwei\/"/);
    assert.doesNotMatch(built.read("/en/"), /rel="alternate" hreflang="de"/);
    const { jsonInHtml, withBasePath } = await import(join(theme, "src/html.js"));
    assert.deepEqual(JSON.parse(withBasePath(jsonInHtml({ text: " href='/en/' </script>" }), "/docs")), { text: " href='/en/' </script>" });
  });
});

// The files that a release brings, loaded from an address as a website without Blyss does.
describe("the theme and its plugin from a release", () => {
  it("builds a website with both tools", async () => {
    const files = join(output, "release");
    await promisify(execFile)(join(test, "../../scripts/pack-myst-theme.sh"), [files]);
    const served = new Map(readdirSync(files).map(name => [`/${name}`, readFileSync(join(files, name))]));
    assert.deepEqual([...served.keys()].sort(), ["/blyss-myst-plugin.mjs", "/blyss-myst-theme.zip"]);
    const server = createWebServer((request, response) => {
      const content = served.get(request.url);
      response.writeHead(content ? 200 : 404).end(content);
    });
    await new Promise(resolve => server.listen(0, "localhost", resolve));
    try {
      const address = `http://localhost:${server.address().port}`;
      const cwd = join(output, "elsewhere");
      mkdirSync(cwd);
      writeFileSync(join(cwd, "index.md"), "---\ntitle: Start\ntags: [one]\n---\n\n```{componentSlider}\n:end: 10\nA slider.\n```\n");
      writeFileSync(join(cwd, "myst.yml"), `version: 1\nproject:\n  title: Elsewhere\n  plugins: ["${address}/blyss-myst-plugin.mjs"]\n` +
        `site:\n  template: ${address}/blyss-myst-theme.zip\n  options: {url: "https://example.com", folders: true}\n`);
      for (const name of ["myst", "jupyter-book"]) {
        const built = await build(name, {}, cwd);
        assertLinks(built);
        assert.match(built.read("/"), /<component-slider/);
        assert.ok(built.pages.includes("/tags/one/"));
      }
    } finally {
      server.close();
    }
  });
});

describe("myst start", () => {
  // A copy beside the test website, as the test changes a file.
  const copy = join(test, "_start");
  let server;
  let address;
  const freePort = () => new Promise(resolve => {
    const probe = createServer().listen(0, "localhost", () => {
      const { port } = probe.address();
      probe.close(() => resolve(port));
    });
  });
  before(async () => {
    rmSync(copy, { recursive: true, force: true });
    cpSync(site, copy, { recursive: true, filter: source => !source.includes("_build") });
    const [port, contentPort] = [await freePort(), await freePort()];
    address = `http://localhost:${port}`;
    server = spawn(tool("myst"), ["start", "--port", port, "--server-port", contentPort], { cwd: copy, detached: true, env: { ...process.env, BASE_URL: "" } });
    await new Promise((resolve, reject) => {
      let log = "";
      const read = data => { if ((log += data).includes("Server started")) resolve(); };
      server.stdout.on("data", read);
      server.stderr.on("data", read);
      server.on("exit", () => reject(new Error(log)));
      setTimeout(() => reject(new Error(log)), 60000).unref();
    });
  });
  after(() => {
    try { process.kill(-server.pid); } catch {}
    rmSync(copy, { recursive: true, force: true });
  });

  it("shows pages, files and the page for what is missing", async () => {
    const page = await fetch(`${address}/en/guide/components`);
    assert.equal(page.url, `${address}/en/guide/components/`);
    const html = await page.text();
    const [, image] = /<img class="poster"[^>]* src="([^"]*)"/.exec(html);
    assert.equal((await fetch(`${address}${image}`)).headers.get("content-type"), "image/svg+xml");
    const [, video] = /href="([^"]*\.mp4)"/.exec(html);
    const part = await fetch(`${address}${video}`, { headers: { range: "bytes=0-9" } });
    assert.equal(part.status, 206);
    assert.equal((await part.arrayBuffer()).byteLength, 10);
    assert.equal(Number((await fetch(`${address}${video}`, { method: "HEAD" })).headers.get("content-length")), (await (await fetch(`${address}${video}`)).arrayBuffer()).byteLength);
    for (const language of ["en", "de"]) {
      const missing = await fetch(`${address}/${language}/missing/`);
      assert.equal(missing.status, 404);
      assert.match(await missing.text(), new RegExp(`<html lang="${language}">`));
    }
  });

  it("shows drafts", async () => {
    writeFileSync(join(copy, "en/posts/261202-post-2.md"), "---\ntitle: Unfinished\ndraft: true\n---\n\nText.\n");
    for (let tries = 0; tries < 50; tries++) {
      if ((await (await fetch(`${address}/en/posts/261202-post-2/`)).text()).includes("<h1>Unfinished</h1>")) return;
      await new Promise(resolve => setTimeout(resolve, 200));
    }
    assert.fail("no draft");
  });

  it("tells an open page of a change and then shows it", async () => {
    const control = new AbortController();
    const events = await fetch(`${address}/blyss-theme/reload`, { signal: control.signal });
    const reader = events.body.getReader();
    await reader.read(); // the start of the stream
    writeFileSync(join(copy, "en/posts/261201-post-1.md"), "---\ntitle: Renamed\ndate: 2026-12-01\n---\n\nChanged.\n");
    const { value } = await Promise.race([reader.read(), new Promise((_, reject) => setTimeout(() => reject(new Error("no reload")), 30000).unref())]);
    assert.match(new TextDecoder().decode(value), /reload/);
    control.abort();
    assert.match(await (await fetch(`${address}/en/posts/261201-post-1/`)).text(), /<h1>Renamed<\/h1>[\s\S]*Changed\./);
  });
});
