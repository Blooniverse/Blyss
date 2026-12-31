import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { prepare } from "../src/build/build.js";
import { createMarkdownFiles, heroMarkdown, renderGraph, withoutComments } from "../src/build/exports.js";
import { parseFrontMatter } from "../src/build/front-matter.js";
import { useTestContent } from "./site.js";

const cli = fileURLToPath(new URL("../bin/blyss.js", import.meta.url));

describe("the files for programs that read no HTML", () => {
  let site;
  let config;
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: site, encoding: "utf8" });
  const output = path => readFile(join(site, "public", path), "utf8");
  const build = () => {
    const result = run("build");
    assert.equal(result.status, 0, result.stderr);
  };
  const withConfig = (search, replacement) => {
    assert.ok(config.includes(search), search);
    return writeFile(join(site, "blyss.config.js"), config.replace(search, replacement));
  };

  before(async () => {
    site = await mkdtemp(join(tmpdir(), "blyss-exports-"));
    assert.equal(run("init", ".").status, 0);
    await useTestContent(site);
    const file = join(site, "blyss.config.js");
    config = (await readFile(file, "utf8")).replace('baseUrl: "https://example.com"', 'baseUrl: "https://example.com/docs"');
    await writeFile(file, config);
    await writeFile(join(site, "_content/en/posts/export-test.md"), '---\ntitle: "A \\"quoted\\" *title*"\nsubtitle: 2. *Below*\ndescription: "What [it] says"\n' +
      "date: 2031-01-02\ndateModified: 2031-01-03\nauthors:\n  - Ada\n  - Grace\ntags: [Blyss, C++]\ntranslationKey: export-test\nremark: a note\n---\n\nText\n\n<!--\nhidden\n-->\n\n`<!-- code -->`\n");
    await writeFile(join(site, "_content/en/posts/export-draft.md"), "---\ntitle: Left out\ndraft: true\n---\nText.\n");
    await mkdir(join(site, "_content/en/books/exports"), { recursive: true });
    for (const [name, title, order] of [["index", "Exports (all)", 1], ["a", "Second", 2], ["b", "First", 1]]) {
      await writeFile(join(site, `_content/en/books/exports/${name}.md`), `---\ntitle: ${title}\norder: ${order}\n---\nText.\n`);
    }
    await writeFile(join(site, "_content/en/pages/brackets.md"), "---\ntitle: Brackets\nslug: a(b)\n---\nText.\n");
    build();
  });
  after(() => rm(site, { recursive: true, force: true }));

  test("writes the Markdown of a page with only the known fields and without comments, and links it", async () => {
    const markdown = await output("en/posts/export-test/index.md");
    assert.equal(markdown, '---\ntitle: "A \\"quoted\\" *title*"\nsubtitle: "2. *Below*"\ndescription: "What [it] says"\nurl: "https://example.com/docs/en/posts/export-test/"\n' +
      'language: "en"\ndate: "2031-01-02"\ndateModified: "2031-01-03"\nauthors:\n  - "Ada"\n  - "Grace"\ntags:\n  - "Blyss"\n  - "C++"\n---\n\n# A "quoted" \\*title\\*\n\n2\\. \\*Below\\*\n\n' +
      'Ada and Grace · 2031-01-02 (updated 2031-01-03) · <https://example.com/docs/en/posts/export-test/>\n\nText\n\n`<!-- code -->`\n');
    assert.equal(parseFrontMatter(markdown).metadata.title, 'A "quoted" *title*');
    const link = '<link rel="alternate" type="text/markdown" href="/docs/en/posts/export-test/index.md">';
    assert.ok((await output("en/posts/export-test/index.html")).includes(link));
    for (const path of ["en/posts/index.html", "en/404.html"]) assert.doesNotMatch(await output(path), /type="text\/markdown"/, path);
    for (const path of ["en/posts", "en/tags"]) assert.ok(!(await readdir(join(site, "public", path))).includes("index.md"), path);
  });

  test("tells the authors and the dates of a post as its page does, those of a page and a doc, and only the URL without them", async () => {
    const posts = {
      "en/posts/byline-list": ["authors: 3. Klasse", "3\\. Klasse · "],
      "en/posts/byline-change": ['authors: "*Ada*"\ndateModified: 2031-01-03', "\\*Ada\\* · Updated 2031-01-03 · "],
      "de/posts/byline-german": ["authors: [Ada, Grace]\ndate: 2031-01-02\ndateModified: 2031-01-03", "Ada und Grace · 2031-01-02 (aktualisiert am 2031-01-03) · "],
      "en/posts/byline-none": ["date: 2031-01-02\ndateModified: 2031-01-02", "2031-01-02 · "],
      "en/pages/byline-page": ["author: Ada\ndate: 2031-01-02", "Ada · 2031-01-02 · "],
      "en/books/exports/byline-doc": ["authors:\n  - name: Ada\n    github: ada\n  - Grace", "Ada and Grace · "],
      "en/pages/byline-empty": ["authors:\ndate:", ""]
    };
    const fileOf = path => join(site, "_content", `${path}.md`);
    try {
      for (const [path, [fields]] of Object.entries(posts)) await writeFile(fileOf(path), `---\ntitle: Byline\n${fields}\n---\nText.\n`);
      build();
      for (const [path, [, byline]] of Object.entries(posts)) {
        assert.ok((await output(`${path}/index.md`)).endsWith(`\n---\n\n# Byline\n\n${byline}<https://example.com/docs/${path}/>\n\nText.\n`), path);
      }
      assert.ok((await output("en/books/exports/a/index.md")).endsWith("# Second\n\n<https://example.com/docs/en/books/exports/a/>\n\nText.\n"));
    } finally {
      await Promise.all(Object.keys(posts).map(path => rm(fileOf(path), { force: true })));
    }
    build();
  });

  test("adds the hero of a home page with the fragments that its template shows, in every language", async () => {
    const template = join(site, "templates/hero.html");
    const documentFile = join(site, "templates/document.html");
    const files = [template, documentFile, ...["en", "de"].flatMap(key => ["hero", "heroAfter"].map(name => join(site, `_content/${key}/${name}.md`)))];
    const originals = await Promise.all(files.map(file => readFile(file, "utf8")));
    const below = async path => (await output(path)).replace(/^---\n[\s\S]*?\n---\n\n/, "");
    try {
      for (const key of ["en", "de"]) {
        await writeFile(join(site, `_content/${key}/pages/index.md`), `---\ntitle: Home ${key}\ntranslationKey: home\n---\n\nText ${key}.\n`);
        await writeFile(join(site, `_content/${key}/hero.md`), `<!--\na note\n-->\n\n### Why ${key}\n\n<!--\n\`\`\`{componentSlider}\n\`\`\`\n\nhidden --> still\n-->\n\n- a\n\n<!--\nx\ny\n-->\n\n- b\n`);
        await writeFile(join(site, `_content/${key}/heroAfter.md`), `---\ntitle: Start *now* ${key}\n---\n\n<!--\na note\n-->\n\nAfter ${key}.\n`);
      }
      build();
      const hero = key => `### Why ${key}\n\n<!---->\n\n- a\n\n<!---->\n\n- b`;
      for (const key of ["en", "de"]) {
        assert.equal(await below(`${key}/index.md`), `# Home ${key}\n\n<https://example.com/docs/${key}/>\n\nText ${key}.\n\n${hero(key)}\n\n### Start \\*now\\* ${key}\n\nAfter ${key}.\n`);
      }
      assert.doesNotMatch(await output("en/posts/export-test/index.md"), /Why en|After en/);
      // The template decides what the hero shows, and in which order.
      await writeFile(template, "<div>{{heroAfterContent}}</div>\n<aside>{{content}}</aside>\n");
      build();
      assert.equal(await below("en/index.md"), `# Home en\n\n<https://example.com/docs/en/>\n\nText en.\n\nAfter en.\n\n${hero("en")}\n`);
      // A language whose hero shows nothing has none, nor has a website that shows none.
      await writeFile(join(site, "_content/de/hero.md"), "<!--\nnothing\n-->\n");
      await writeFile(documentFile, originals[1].replace("{{hero}}", ""));
      build();
      for (const key of ["en", "de"]) assert.equal(await below(`${key}/index.md`), `# Home ${key}\n\n<https://example.com/docs/${key}/>\n\nText ${key}.\n`);
      await writeFile(documentFile, originals[1]);
      build();
      assert.equal(await below("de/index.md"), "# Home de\n\n<https://example.com/docs/de/>\n\nText de.\n");
    } finally {
      await Promise.all(files.map((file, index) => writeFile(file, originals[index])));
    }
    build();
  });

  test("gives the feeds and all generated files to a program that prepares a website", async () => {
    const { feeds, generated } = await prepare(site);
    assert.ok(feeds.length && feeds.every(feed => feed.outputFile.endsWith("feed.xml") && generated.some(file => file.outputFile === feed.outputFile)));
    assert.ok(generated.some(file => file.outputFile.endsWith("llms.txt")));
  });

  test("lists each Markdown file once in llms.txt, the docs in reading order", async () => {
    const llms = await output("llms.txt");
    assert.match(llms, /^# My Website\n\n> [^\n]+\n\n## English\n\n- \[/);
    assert.ok(llms.includes('- [A "quoted" \\*title\\*](https://example.com/docs/en/posts/export-test/index.md): What \\[it\\] says\n'));
    assert.ok(llms.includes("## English – Exports (all)\n\n- [Exports (all)](https://example.com/docs/en/books/exports/index.md)\n" +
      "- [First](https://example.com/docs/en/books/exports/b/index.md)\n- [Second](https://example.com/docs/en/books/exports/a/index.md)\n"));
    assert.ok(llms.includes("(https://example.com/docs/en/pages/a%28b%29/index.md)"));
    assert.doesNotMatch(llms, /Left out/);
    assert.ok(llms.indexOf("\n## English") < llms.indexOf("\n## Deutsch"));
    const listed = [...llms.matchAll(/\]\(https:\/\/example\.com\/docs\/([^)]+\.md)\)/g)].map(match => decodeURIComponent(match[1]));
    const files = (await readdir(join(site, "public"), { recursive: true })).map(file => file.replaceAll("\\", "/")).filter(file => file.endsWith("index.md"));
    assert.deepEqual(listed.sort(), files.sort());
  });

  test("unites the JSON-LD of all pages of a language in one graph, with each node once, and links it", async () => {
    const files = (await readdir(join(site, "public"), { recursive: true })).map(file => file.replaceAll("\\", "/")).filter(file => file.endsWith(".html"));
    for (const language of ["en", "de"]) {
      const { "@context": context, "@graph": graph } = JSON.parse(await output(`${language}/graph.jsonld`));
      // Unlike the pages, a graph needs no file of Schema.org. An AI agent wrote a turn of one of its texts.
      assert.deepEqual(context, { "@vocab": "http://schema.org/", prov: "http://www.w3.org/ns/prov#" });
      const byId = new Map(graph.map(node => [node["@id"], node]));
      assert.equal(byId.size, graph.length);
      const ids = new Set();
      for (const file of files.filter(file => file.startsWith(`${language}/`))) {
        const html = await output(file);
        const link = `<link rel="alternate" type="application/ld+json" href="/docs/${language}/graph.jsonld">`;
        assert.equal(html.includes(link), !file.endsWith("404.html"), file);
        if (file.endsWith("404.html")) continue;
        for (const node of JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1])["@graph"]) {
          ids.add(node["@id"]);
          assert.deepEqual({ ...byId.get(node["@id"]), ...node }, byId.get(node["@id"]), `${file}: ${node["@id"]}`);
        }
      }
      assert.deepEqual([...byId.keys()].sort(), [...ids].sort());
      assert.ok((await output("llms.txt")).includes(`(https://example.com/docs/${language}/graph.jsonld)`));
    }
  });

  test("connects the graphs of the languages: translations name each other, and each is in the graph of its language", async () => {
    const graphs = await Promise.all(["en", "de"].map(async language => JSON.parse(await output(`${language}/graph.jsonld`))["@graph"]));
    for (const [own, other] of [graphs, graphs.toReversed()]) {
      const byId = new Map(other.map(node => [node["@id"], node]));
      const translated = own.filter(node => node.workTranslation);
      // Not only the texts have translations, but also the lists that the build makes.
      for (const type of ["WebPage", "BlogPosting", "TechArticle", "CollectionPage"]) assert.ok(translated.some(node => node["@type"] === type), type);
      for (const node of translated) {
        assert.equal(node.workTranslation.length, 1, node["@id"]);
        assert.deepEqual(byId.get(node.workTranslation[0]["@id"])?.workTranslation, [{ "@id": node["@id"] }], node["@id"]);
      }
    }
    // A page without a translation names none, even if it has a translationKey.
    const untranslated = graphs[0].find(node => node["@id"] === "https://example.com/docs/en/posts/export-test/#article");
    assert.ok(untranslated && !untranslated.workTranslation);
    // The graphs leave out the not-found pages, so these name no translations.
    for (const language of ["en", "de"]) assert.doesNotMatch(await output(`${language}/404.html`), /workTranslation/);
  });

  test("writes no graph with exports.graph false", async () => {
    try {
      await withConfig("graph: true", "graph: false");
      build();
      await assert.rejects(output("en/graph.jsonld"), { code: "ENOENT" });
      assert.doesNotMatch(await output("en/index.html"), /rel="alternate" type="application\/ld\+json"/);
      assert.doesNotMatch(await output("llms.txt"), /graph\.jsonld/);
    } finally {
      await writeFile(join(site, "blyss.config.js"), config);
    }
    build();
  });

  test("writes none of them with exports.markdown false, and keeps a static/llms.txt", async () => {
    try {
      await writeFile(join(site, "static/llms.txt"), "My own list\n");
      build();
      assert.equal(await output("llms.txt"), "My own list\n");
      await output("en/index.md");
      await rm(join(site, "static/llms.txt"));
      await withConfig("markdown: true", "markdown: false");
      build();
      for (const path of ["llms.txt", "en/index.md"]) await assert.rejects(output(path), { code: "ENOENT" });
      assert.doesNotMatch(await output("en/index.html"), /type="text\/markdown"/);
    } finally {
      await rm(join(site, "static/llms.txt"), { force: true });
      await writeFile(join(site, "blyss.config.js"), config);
    }
    build();
  });

  test("refuses a setting that is no boolean, a file in static/ and a page in the place of its files", async () => {
    const refuses = message => {
      const result = run("build");
      assert.equal(result.status, 1);
      assert.equal(result.stderr, message);
    };
    await withConfig("markdown: true", 'markdown: "yes"');
    refuses('Cannot use exports.markdown "yes": it must be true or false.\n');
    await writeFile(join(site, "blyss.config.js"), config);
    await mkdir(join(site, "static/en"), { recursive: true });
    await writeFile(join(site, "static/en/index.md"), "");
    refuses(`Cannot build with ${join("static", "en", "index.md")}: the build writes the file /en/index.md.\nDelete the file, or set exports.markdown to false in blyss.config.js.\n`);
    await rm(join(site, "static/en"), { recursive: true });
    await output("en/index.html");
    // Neither a file nor a link can be the directory of a page or of its files: the build would write where a link leads.
    const outside = join(site, "outside");
    await mkdir(outside);
    for (const [path, put] of [["en", file => writeFile(file, "")], ["en", file => symlink(outside, file, "junction")], ["en/tags", file => writeFile(file, "")],
      ["en/index.html", file => symlink(outside, file, "junction")]]) {
      const file = join(site, "static", path);
      await mkdir(dirname(file), { recursive: true });
      await put(file);
      const { status, stderr } = run("build");
      assert.equal(status, 1, path);
      assert.ok(stderr.startsWith(`Cannot build with ${join("static", path)}: the build writes the `), stderr);
      assert.ok(stderr.endsWith(`${path.endsWith(".html") ? " there" : " into a directory of that name"}.\nRename or delete it.\n`), stderr);
      await output("en/index.html"); // the output of the last build stays
      await rm(join(site, "static/en"), { recursive: true });
    }
    assert.deepEqual(await readdir(outside), []);
    // A page replaces a file of its name.
    await mkdir(join(site, "static/en"));
    await writeFile(join(site, "static/en/index.html"), "old");
    build();
    assert.match(await output("en/index.html"), /<h1/);
    await rm(join(site, "static/en"), { recursive: true });
    // A static/ that is no directory holds no file in the way.
    await writeFile(join(site, "blyss.config.js"), config.replace('static: "static"', 'static: "package.json"').replace(/^  hosting: \[.*\]/m, "  hosting: []"));
    build();
    await output("en/index.md");
    await writeFile(join(site, "blyss.config.js"), config);
    const doc = join("_content", "en", "books", "exports", "taken.md");
    await writeFile(join(site, doc), "---\ntitle: Taken\nslug: index.md\n---\n");
    refuses(`Cannot build ${doc}: its URL /en/books/exports/index.md/ lies below the file /en/books/exports/index.md.\nGive it another slug, or set exports.markdown to false in blyss.config.js.\n`);
    await rm(join(site, doc));
  });
});

test("keeps all that a page tells of itself where another one describes it in part, in either order", () => {
  const own = { "@context": "c", "@graph": [{ "@id": "a", name: "A", description: "All" }] };
  const part = { "@context": "c", "@graph": [{ "@id": "a", name: "A" }] };
  for (const graphs of [[own, part], [part, own]]) assert.deepEqual(JSON.parse(renderGraph(graphs))["@graph"], own["@graph"]);
});

test("links the graphs in llms.txt below a base URL with a parenthesis", () => {
  const config = { site: { name: "Site", defaultLanguage: "en", languages: { en: { label: "English", labels: {} } } } };
  const [llms] = createMarkdownFiles(config, [], { locate: () => ({}), booksOf: () => [],
    graphs: [{ languageKey: "en", canonicalUrl: "https://example.com/docs)archive/en/graph.jsonld" }] });
  assert.ok(llms.text.includes("- [English: JSON-LD](https://example.com/docs%29archive/en/graph.jsonld)\n"), llms.text);
});

test("leaves out the comments on lines of their own, and keeps every other text as written", () => {
  for (const [markdown, expected] of [
    ["<!-- x -->\na", "a"],
    ["a\n\n<!--\nx\n\ny\n-->\n\nb", "a\n\nb"],
    ["a\n\n<!-- x -->\n<!-- y -->\n\nb", "a\n\nb"],
    ["```\n\n<!-- x -->\n```\n\n<!-- y -->\n\nb", "```\n\n<!-- x -->\n```\n\nb"],
    ["```md\n> ```\n\n<!-- x -->\n```\n\n<!-- y -->", "```md\n> ```\n\n<!-- x -->\n```\n\n"],
    [":::{note}\na\n\n<!-- x -->\n:::\n\n<!-- y -->\nb", ":::{note}\na\n\n<!-- x -->\n:::\n\nb"],
    ["::: {note}\na\n\n<!-- x -->\n:::\n\n<!-- y -->\nb", "::: {note}\na\n\n<!-- x -->\n:::\n\nb"],
    ["```md\n- ```\n\n<!-- x -->\n```\n\n<!-- y -->\nb", "```md\n- ```\n\n<!-- x -->\n```\n\nb"],
    ["~~~\n~~~a~~~\n\n<!-- x -->\n~~~\n\n<!-- y -->\nb", "~~~\n~~~a~~~\n\n<!-- x -->\n~~~\n\nb"],
    ["- ```\n  a\n  ```\n\n<!-- x -->\nb", "- ```\n  a\n  ```\n\nb"],
    ["<textarea>\n\n<!-- x -->\n\n</textarea>\n\n<!-- y -->\nb", "<textarea>\n\n<!-- x -->\n\n</textarea>\n\nb"],
    ["<p>a <textarea\n name=\"a\">\n\n```\n\n<!-- x -->\n\n</textarea></p>\n\n<!-- y -->\nb"],
    ["    ```\n\n<!-- x -->\nb", "    ```\n\nb"],
    ["```\n    ```\n\n<!-- x -->\n```\n\n<!-- y -->\nb", "```\n    ```\n\n<!-- x -->\n```\n\nb"],
    ["- ```\n  a\n\n<!-- x -->\nb", "- ```\n  a\n\nb"],
    ["> ```\n> a\n\n<!-- x -->\nb", "> ```\n> a\n\nb"],
    ["a\n<!--\n```\n-->\n\n<!-- x -->\nb", "a\n<!--\n```\n-->\n\nb"],
    ["a\n\n<!-- x --!>\n\nb\n\n<!-- y -->\n\nc", "a\n\n<!-- x --!>\n\nb\n\n<!-- y -->\n\nc"],
    ["a\n\n<!-->\n\nb\n\n<!-- x -->\n\nc", "a\n\n<!-->\n\nb\n\nc"],
    ["> [!NOTE]\n> a\n\n<!-- y -->\nb", "> [!NOTE]\n> a\n\nb"],
    ["$$\na\n\n<!-- x -->\n$$\n\n[^1]: a\n\n<!-- y -->\nb", "$$\na\n\n<!-- x -->\n$$\n\n[^1]: a\n\nb"],
    ["<script>a</script>\n\n<!-- <pre> -->\n\n<!-- x -->\nb", "<script>a</script>\n\nb"],
    ["<kbd>Tab</kbd> leaves a `<textarea>`:\n\n```\n<textarea></textarea>\n\n<!-- x -->\n```\n\n<!-- y -->\nb",
      "<kbd>Tab</kbd> leaves a `<textarea>`:\n\n```\n<textarea></textarea>\n\n<!-- x -->\n```\n\nb"],
    ["a <!-- x --> `b\nc` <!-- y -->"],
    ["a\n<!-- x -->\nb"],
    ["- a\n\n    <!-- x -->\n- b"],
    ["<div>\n<!-- x -->\na\n</div>"],
    ["1. a\n\n<!-- x -->\n\n1. b"],
    ["- a\n\n<!-- x -->\n\n    b"],
    ["a\n\n<!-- x"],
    ["a\n\n<!-- x --> b"]
  ]) assert.equal(withoutComments(markdown), expected ?? markdown, markdown);
});

test("closes a code block that lacks its closing line only if a text follows, and none that ends by itself", () => {
  for (const [markdown, expected] of [
    ["a\n\n~~~~js\ncode\n", "a\n\n~~~~js\ncode\n~~~~"],
    ["```\ncode", "```\ncode\n```"],
    ["```\ncode\n```\n"],
    ["::: {note}\na\n:::\n"],
    ["::: {note}\na", "::: {note}\na\n:::"],
    ["```\ncode\n    ```\n", "```\ncode\n    ```\n```"],
    ["> ```\n> code\n"],
    ["- ```\n  code\n"]
  ]) {
    assert.equal(withoutComments(markdown), markdown);
    assert.equal(withoutComments(markdown, { followed: true }), expected ?? markdown);
  }
});

test("shows the title of a fragment where the template of the hero does, and its text once", () => {
  const fragments = { heroAfter: { title: "After", markdown: "Text." }, heroMore: { title: "More", markdown: "" }, content: { markdown: "Own." } };
  for (const [template, expected] of [
    ["{{heroMoreTitle}}{{content}}", "### More\n\nHero."],
    ["{{heroAfterContent}}{{heroAfterTitle}}", "Text.\n\n### After"],
    ["{{heroAfterTitle}}{{content}}{{heroAfterSections}}{{heroAfterContent}}", "### After\n\nHero.\n\nText."],
    ["{{content}}{{contentContent}}", "Hero.\n\nOwn."],
    ["{{heroOtherTitle}}{{site}}", ""]
  ]) assert.equal(heroMarkdown({ template, markdown: "Hero." }, fragments), expected, template);
});
