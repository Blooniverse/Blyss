import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { assertType, siteStatementsOf } from "../src/build/statements.js";
import { useTestContent } from "./site.js";

const cli = fileURLToPath(new URL("../bin/blyss.js", import.meta.url));
const url = "https://example.com/docs/";
const vocabularies = { dcterms: "http://purl.org/dc/terms/", skos: "http://www.w3.org/2004/02/skos/core#" };
const topic = { "@id": "https://example.org/topic" };

describe("the statements that a website adds to its JSON-LD", () => {
  let site;
  let config;
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: site, encoding: "utf8" });
  const text = (path, lines) => writeFile(join(site, "_content", path), `---\ntitle: Title\n${lines}\n---\n\nText.\n`);
  const jsonLdOf = async path => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(await readFile(join(site, "public", path, "index.html"), "utf8"))[1]);
  const graphOf = async language => JSON.parse(await readFile(join(site, "public", language, "graph.jsonld"), "utf8"));
  const nodeOf = ({ "@graph": graph }, id) => graph.find(node => node["@id"] === id);
  const configure = settings => writeFile(join(site, "blyss.config.js"), config.replace("  site: {",
    `  site: {\n${Object.entries(settings).map(([name, value]) => `    ${name}: ${JSON.stringify(value)},\n`).join("")}`));
  const refuses = message => {
    const { status, stderr } = run("check");
    assert.equal(status, 1);
    assert.ok(stderr.includes(message), stderr);
  };

  before(async () => {
    site = await mkdtemp(join(tmpdir(), "blyss-statements-"));
    assert.equal(run("init", ".").status, 0);
    await useTestContent(site);
    config = (await readFile(join(site, "blyss.config.js"), "utf8")).replace('baseUrl: "https://example.com"', 'baseUrl: "https://example.com/docs"');
    await configure({
      vocabularies,
      statements: [
        { "@id": "#publisher", sameAs: ["https://example.org/a", "https://example.org/b"], "dcterms:subject": { "@id": "#topics" } },
        { "@id": "#topics", "@type": ["DefinedTermSet", "skos:ConceptScheme"], name: "Topics </script>" },
        { "@id": "urn:isbn:9780141439761", about: { "@id": "skos:Concept" } }
      ]
    });
    for (const language of ["en", "de"]) {
      await text(`${language}/posts/stated.md`, `type: [NewsArticle, "skos:Concept"]
statements:
  dcterms:subject: ${topic["@id"]}
  skos:note: "A text: with a colon"
  skos:remark: https://example.org/a explains this
  about: [${topic["@id"]}, A topic]
  skos:example:`);
      await text(`${language}/pages/stated.md`, "statements:\n  about: A topic");
      await text(`${language}/pages/404.md`, "statements:\n  about: A missing page");
    }
    const result = run("build");
    assert.equal(result.status, 0, result.stderr);
    assert.doesNotMatch(result.stdout + result.stderr, /"statements"/);
  });
  after(() => rm(site, { recursive: true, force: true }));

  test("declares the vocabularies in the context of every page and graph", async () => {
    for (const path of ["en", "de", "en/posts/stated", "en/posts"]) assert.deepEqual((await jsonLdOf(path))["@context"], ["https://schema.org", vocabularies], path);
    for (const language of ["en", "de"]) assert.deepEqual((await graphOf(language))["@context"], { "@vocab": "http://schema.org/", ...vocabularies, prov: "http://www.w3.org/ns/prov#" });
  });

  test("adds those of a text to its article or, without one, to its page", async () => {
    for (const language of ["en", "de"]) {
      const id = `${url}${language}/posts/stated/`;
      for (const graph of [await jsonLdOf(`${language}/posts/stated`), await graphOf(language)]) {
        const article = nodeOf(graph, `${id}#article`);
        assert.deepEqual(article["@type"], ["NewsArticle", "skos:Concept"]);
        assert.deepEqual(article["dcterms:subject"], topic);
        assert.equal(article["skos:note"], "A text: with a colon");
        assert.equal(article["skos:remark"], "https://example.org/a explains this");
        assert.deepEqual(article.about, [topic, "A topic"]);
        assert.ok(!("skos:example" in article));
        assert.ok(!("about" in nodeOf(graph, `${id}#webpage`)));
      }
      assert.equal(nodeOf(await jsonLdOf(`${language}/pages/stated`), `${url}${language}/pages/stated/#webpage`).about, "A topic");
    }
  });

  test("gives each type of a list to the article or to its page, in any order", async () => {
    const path = join(site, "_content/en/posts/typed.md");
    try {
      for (const [types, article, page] of [["NewsArticle, FAQPage", "NewsArticle", "FAQPage"], ["FAQPage, NewsArticle", "NewsArticle", "FAQPage"],
        ["FAQPage, AboutPage", "BlogPosting", ["FAQPage", "AboutPage"]], ["NewsArticle, Report", ["NewsArticle", "Report"], "WebPage"]]) {
        await text("en/posts/typed.md", `type: [${types}]`);
        assert.equal(run("build").status, 0);
        const graph = await jsonLdOf("en/posts/typed");
        const typeOf = name => nodeOf(graph, `${url}en/posts/typed/#${name}`)["@type"];
        assert.deepEqual([typeOf("article"), typeOf("webpage")], [article, page], types);
      }
    } finally {
      await rm(path);
    }
  });

  test("adds those of a not-found page, also where hosts look for it", async () => {
    for (const [path, language] of [["en/404.html", "en"], ["de/404.html", "de"], ["404.html", "en"]]) {
      const html = await readFile(join(site, "public", path), "utf8");
      const graph = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1]);
      assert.equal(nodeOf(graph, `${url}${language}/404.html#webpage`).about, "A missing page", path);
    }
  });

  test("refuses a prefix that is a term of the website's statements, also without a home page", () => {
    const vocabularies = { about: "https://example.org/" };
    assert.throws(() => siteStatementsOf({ statements: [{ "@id": "#a", about: "A" }], baseUrl: url }, vocabularies), { name: "BlyssError", message: /^Cannot use site\.vocabularies\.about: / });
  });

  test("writes an @id with a prefix as its URL, also within a node, and any other as it is", () => {
    const statements = [{ "@id": "skos:Concept", about: [{ "@id": "dcterms:a/1" }, { "@id": "urn:isbn:1" }, { "@id": "https://example.org/" }] }];
    assert.deepEqual(siteStatementsOf({ statements, baseUrl: url }, vocabularies), [{ "@id": `${vocabularies.skos}Concept`,
      about: [{ "@id": `${vocabularies.dcterms}a/1` }, { "@id": "urn:isbn:1" }, { "@id": "https://example.org/" }] }]);
  });

  test("takes a declared prefix in an @id that could not start a URL", () => {
    const [node] = siteStatementsOf({ statements: [{ "@id": "my_terms:a" }], baseUrl: url }, { my_terms: "https://example.org/terms#" });
    assert.equal(node["@id"], "https://example.org/terms#a");
  });

  test("takes a type that is a URI, and gives a text in HTML the URL of its type, as the graphs lack that of Schema.org", () => {
    const html = type => [{ "@id": "https://example.org/", "@type": ["urn:example:Document", "https://example.org/Document"], text: { "@value": "<p>A</p>", "@type": type } }];
    assert.deepEqual(siteStatementsOf({ statements: html("HTML"), baseUrl: url }, {}), html("http://www.w3.org/1999/02/22-rdf-syntax-ns#HTML"));
    for (const type of ["urn:example:Document", "https://example.org/Document", ["WebPage", "skos:Concept"]]) assertType(type, vocabularies, "Refused");
    assert.throws(() => assertType("foaf:Organization", vocabularies, "Cannot use site.publisher"), { name: "BlyssError", message: /^Cannot use site\.publisher: its type "foaf:Organization" has the prefix/ });
  });

  test("adds those of the website to the home pages and the graphs, not to every page", async () => {
    for (const language of ["en", "de"]) {
      for (const graph of [await jsonLdOf(language), await graphOf(language)]) {
        const publisher = nodeOf(graph, `${url}#publisher`);
        assert.equal(publisher.name, "Example Publisher");
        assert.deepEqual(publisher.sameAs, ["https://example.org/a", "https://example.org/b"]);
        assert.deepEqual(publisher["dcterms:subject"], { "@id": `${url}#topics` });
        assert.deepEqual(nodeOf(graph, `${url}#topics`), { "@id": `${url}#topics`, "@type": ["DefinedTermSet", "skos:ConceptScheme"], name: "Topics </script>" });
      }
      assert.ok(!nodeOf(await jsonLdOf(`${language}/posts/stated`), `${url}#publisher`).sameAs);
    }
  });

  test("stops at settings that would make another JSON-LD than they say", async () => {
    try {
      for (const [settings, message] of [
        [{ vocabularies: { dcterms: "http://purl.org/dc/terms" } }, 'Cannot use site.vocabularies.dcterms "http://purl.org/dc/terms": it must be a URL that ends in "/" or "#"'],
        [{ vocabularies: { "a:b": "http://purl.org/dc/terms/" } }, 'Cannot use site.vocabularies: "a:b" cannot be a prefix.'],
        [{ vocabularies: { schema: "https://schema.org/" } }, "Cannot use site.vocabularies.schema: it is Schema.org"],
        [{ vocabularies: { ...vocabularies, headline: "https://example.org/" } }, "Cannot use site.vocabularies.headline: the JSON-LD has a term of Schema.org with that name."],
        [{ vocabularies: { ...vocabularies, WebSite: "https://example.org/" } }, "Cannot use site.vocabularies.WebSite: the JSON-LD has a term"],
        [{ provenance: "yes" }, 'Cannot use site.provenance "yes": it must be true or false.'],
        [{ provenance: true, vocabularies: { ...vocabularies, prov: "https://example.org/" } }, 'Cannot use site.vocabularies.prov "https://example.org/": it must be "http://www.w3.org/ns/prov#"'],
        [{ statements: { "@id": "#publisher" } }, "Cannot use site.statements: they must be a list of nodes"],
        [{ statements: [{ about: "A" }] }, "Cannot use site.statements: one of its nodes has no @id."],
        [{ statements: [{ "@id": "publisher" }] }, 'Cannot use site.statements: the @id "publisher" must be a URL'],
        [{ statements: [{ "@id": "#a" }, { "@id": "#a" }] }, `two of its nodes have the @id "${url}#a".`],
        [{ statements: [{ "@id": "#a", "@context": {} }] }, '"@context" is no term.'],
        [{ statements: [{ "@id": "#a", about: null }] }, "null is no value."],
        [{ statements: [{ "@id": "#a", about: { "prov:value": 1 } }] }, '"prov:value" has the prefix "prov", which site.vocabularies does not declare.'],
        [{ statements: [{ "@id": "#a", about: { "@id": "prov:Agent" } }] }, '"prov:Agent" has the prefix "prov"'],
        [{ statements: [{ "@id": "#a", about: { "@id": "foaf:people/alice" } }] }, '"foaf:people/alice" has the prefix "foaf"'],
        [{ statements: [{ "@id": "snomed:73211009" }] }, '"snomed:73211009" has the prefix "snomed"'],
        [{ statements: [{ "@id": "#a", "@type": "prov:Agent" }] }, '"prov:Agent" has the prefix "prov"'],
        [{ statements: [{ "@id": "#publisher", name: "Another" }] }, `Cannot use site.statements: Blyss already writes "name" of ${url}#publisher.`],
        [{ statements: [{ "@id": "#website", about: [{ "@id": "#publisher", name: "Another" }] }] }, `Cannot use site.statements: Blyss already writes "name" of ${url}#publisher.`],
        [{ statements: [{ "@id": "#a", about: { "@id": `${url}en/posts/stated/#article`, headline: "Another" } }], vocabularies }, 'Blyss already writes "headline" of'],
        [{ vocabularies: { ...vocabularies, ex: `${url}#` }, statements: [{ "@id": "ex:publisher", name: "Another" }] }, `Blyss already writes "name" of ${url}#publisher.`],
        [{ vocabularies: { ...vocabularies, ex: `${url}#` }, statements: [{ "@id": "#a" }, { "@id": "ex:a" }] }, `two of its nodes have the @id "${url}#a".`],
        // Only the post describes this node.
        [{ vocabularies, statements: [{ "@id": `${url}en/posts/stated/#article`, headline: "Another" }] }, `Cannot use site.statements: Blyss already writes "headline" of ${url}en/posts/stated/#article.`]
      ]) {
        await configure({ vocabularies, ...settings });
        refuses(message);
      }
    } finally {
      await configure({ vocabularies });
    }
  });

  test("attributes the contributions of a text to humans and AI agents with site.provenance", async () => {
    const turn = (options, body) => `:::{contribution}\n${options}\n${body}\n:::\n`;
    const paths = ["en", "de"].map(language => join(site, "_content", language, "posts", "attributed.md"));
    try {
      await configure({ vocabularies, provenance: true });
      for (const path of paths) {
        await writeFile(path, "---\ntitle: Turns\nstatements:\n  prov:value: A text\n---\n\n(article)=\n" + [
          turn(":by: human\n:author: Ada\n:date: 2026-12-04", "A question."),
          turn(":by: agent\n:author: Claude B\n:date: 2026-12-04T10:15+01:00", "An answer."),
          turn(":by: human", "Thanks."),
          turn(":by: agent\n:author: Claude B\n:date: 2026-12-05T08:00:30Z", "Bye."),
          turn(":by: agent", "Unnamed.")
        ].join("\n"));
      }
      const result = run("build");
      assert.equal(result.status, 0, result.stderr);
      const { default: { site: { languages } } } = await import(pathToFileURL(join(site, "blyss.config.js")).href);
      for (const language of ["en", "de"]) {
        const id = `${url}${language}/posts/attributed/`;
        const word = languages[language].labels.contributionAgent ?? "AI agent";
        const [ada, claude, unnamed] = ["human-Ada", "agent-Claude%20B", `agent-${encodeURIComponent(word)}`].map(name => ({ "@id": `${id}#${name}` }));
        const publisher = { "@id": `${url}#publisher` };
        const declared = { prov: "http://www.w3.org/ns/prov#", xsd: "http://www.w3.org/2001/XMLSchema#", ...vocabularies };
        const [ofPage, ofLanguage] = [await jsonLdOf(`${language}/posts/attributed`), await graphOf(language)];
        assert.deepEqual(ofPage["@context"], ["https://schema.org", declared]);
        assert.deepEqual(ofLanguage["@context"], { "@vocab": "http://schema.org/", ...declared });
        for (const graph of [ofPage, ofLanguage]) {
          // The label of the first turn is also the name of this node.
          const article = nodeOf(graph, `${id}#article`);
          assert.equal(article["@type"], "BlogPosting");
          assert.equal(article["prov:value"], "A text");
          assert.deepEqual(article.contributor, [ada, publisher]);
          assert.deepEqual(article["prov:wasAttributedTo"], [ada, claude, publisher, unnamed]);
          assert.deepEqual(nodeOf(graph, ada["@id"]), { "@type": "Person", ...ada, name: "Ada" });
          assert.deepEqual(nodeOf(graph, claude["@id"]), { "@type": ["SoftwareApplication", "prov:SoftwareAgent"], ...claude, name: "Claude B" });
          const at = value => ({ "@value": value, "@type": "xsd:dateTime" });
          assert.deepEqual(article.hasPart.map(part => nodeOf(graph, part["@id"])), [
            { url: `${id}#article`, dateCreated: "2026-12-04", "prov:wasAttributedTo": ada },
            { dateCreated: "2026-12-04T10:15+01:00", "prov:generatedAtTime": at("2026-12-04T10:15:00+01:00"), "prov:wasAttributedTo": claude },
            { "prov:wasAttributedTo": publisher },
            { dateCreated: "2026-12-05T08:00:30Z", "prov:generatedAtTime": at("2026-12-05T08:00:30Z"), "prov:wasAttributedTo": claude },
            { "prov:wasAttributedTo": unnamed }
          ].map((part, index) => ({ "@type": "CreativeWork", "@id": `${id}#contribution-${index + 1}`, ...part })));
        }
      }
    } finally {
      for (const path of paths) await rm(path, { force: true });
      await configure({ vocabularies });
    }
  });

  test("has the sections of a page, a post and a doc as parts of its text, in the graph of the page and of the language", async () => {
    const markdown = "---\ntitle: Sections\n---\n\n### Before\n\n## Über &amp; `a < b`\n\n### Inner\n\n#### Deep\n\n(named)=\n### Second\n\n## Article\n\n## Inner\n\n" +
      "## Half $\\frac{1}{2}$ *and $a<b$*[^1] &ndash; caf&eacute;\n\n## <img src='/assets/img/blyss/logo.svg' alt='The logo'>\n\n[^1]: A note.\n";
    const paths = ["pages", "posts", "books/blyss"].map(directory => `en/${directory}/sectioned`);
    try {
      for (const path of paths) await writeFile(join(site, "_content", `${path}.md`), markdown);
      const result = run("build");
      assert.equal(result.status, 0, result.stderr);
      for (const path of paths) {
        const id = `${url}${path}/`;
        const html = await readFile(join(site, "public", path, "index.html"), "utf8");
        for (const graph of [await jsonLdOf(path), await graphOf("en")]) {
          const partsOf = node => (node.hasPart ?? []).map(({ "@id": part }) => {
            const { "@type": type, "@id": own, url: link, name, position, ...rest } = nodeOf(graph, part);
            const heading = decodeURIComponent(link.split("#")[1]);
            assert.equal(type, "WebPageElement");
            assert.equal(own, link.replace("#", "#section-"));
            assert.ok(html.includes(` id="${heading}"`), heading);
            return [position, heading, name, ...(rest.hasPart ? [partsOf(rest)] : [])];
          });
          assert.deepEqual(partsOf(nodeOf(graph, `${id}#${path.includes("pages") ? "webpage" : "article"}`)), [
            [1, "before", "Before"],
            [2, "über--a--b", "Über & a < b", [[1, "inner", "Inner"], [2, "named", "Second"]]],
            [3, "article", "Article"],
            [4, "inner-1", "Inner"],
            [5, "half-12-and-ab--caf", "Half \\frac{1}{2} and a<b – café"],
            [6, "section", "The logo"]
          ]);
        }
      }
      assert.equal(nodeOf(await jsonLdOf("en"), `${url}en/#webpage`).hasPart, undefined);
    } finally {
      for (const path of paths) await rm(join(site, "_content", `${path}.md`), { force: true });
    }
  });

  test("stops at statements of a text that it cannot add, and names the file", async () => {
    const path = "en/posts/refused.md";
    const file = join("_content", path);
    try {
      for (const [lines, message] of [
        ["type: foaf:Document", 'its type "foaf:Document" has the prefix "foaf", which site.vocabularies does not declare.'],
        ["type:\n  - WebPage\n  - foaf:Document", 'its type "foaf:Document" has the prefix "foaf"'],
        ["type: [WebPage, foaf:Document]", 'its type "foaf:Document" has the prefix "foaf"'],
        ["type: schema:NewsArticle", 'its type "schema:NewsArticle" has the prefix "schema", which site.vocabularies does not declare.\nWrite a term of Schema.org without a prefix'],
        ["statements: A text", "its statements must be a group of fields."],
        ["statements:\n  prov:value: 1", 'in its statements, "prov:value" has the prefix "prov", which site.vocabularies does not declare.'],
        ["statements:\n  id: A", 'in its statements, "id" is no term.'],
        ["statements:\n  about:\n    name: A", 'in its statements, "about" holds a group of fields.'],
        ["statements:\n  headline: Another", `Blyss already writes "headline" of ${url}en/posts/refused/#article.`]
      ]) {
        await text(path, lines);
        refuses(`Cannot build ${file}: ${message}`);
      }
    } finally {
      await rm(join(site, file));
    }
  });
});
