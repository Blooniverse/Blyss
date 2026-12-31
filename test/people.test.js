import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { useTestContent } from "./site.js";

const cli = fileURLToPath(new URL("../bin/blyss.js", import.meta.url));
const url = "https://example.com/docs/";
const publisher = { "@id": `${url}#publisher` };
const ada = "https://orcid.org/0000-0002-1825-0097";

describe("the authors, the licence and the image of a text", () => {
  let site;
  let config;
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: site, encoding: "utf8" });
  const text = (path, frontMatter) => writeFile(join(site, "_content", path), `---\ntitle: Title\n${frontMatter}\n---\n\nText.\n`);
  const html = path => readFile(join(site, "public", path, "index.html"), "utf8");
  const graphOf = async path => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(await html(path))[1])["@graph"];
  // The node of a text: the article of a post or a doc, or else the page.
  const textOf = async path => {
    const nodes = await graphOf(path);
    return ["article", "webpage"].map(name => nodes.find(node => node["@id"] === `${url}${path}/#${name}`)).find(Boolean);
  };
  const nodeOf = async (path, id) => (await graphOf(path)).find(node => node["@id"] === id);
  // The configuration with these settings of site, and with a publisher of this type and name.
  const configure = (settings, type = "Organization", name = "Example Publisher") => writeFile(join(site, "blyss.config.js"),
    config.replace('type: "Organization"', `type: "${type}"`).replace('name: "Example Publisher"', `name: "${name}"`).replace("  site: {", `  site: {\n    ${settings}`));
  const build = () => {
    const result = run("build");
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.split("\n").filter(line => line.startsWith("Warning: "));
  };
  const register = `authors: [
      { id: "ada", name: "Ada Lovelace", orcid: "0000-0002-1825-0097", url: "https://ada.example/", github: "@ada", affiliations: ["engines", "Example Publisher"], email: "ada@example.com" },
      { id: "jean b", name: "Jean Bartik", affiliations: [{ name: "Example Publisher" }, "Penn"] }
    ],
    affiliations: [{ id: "engines", name: "Analytical Engines", url: "https://engines.example/" }, { name: "Penn", url: "https://penn.example/" }],
    license: "CC-BY-SA-4.0",`;
  const own = `authors:
  - name: Grace Hopper
    affiliation: navy; Yale
  - id: jean
    name: Jean
    affiliations:
      - id: navy
        institution: US Navy
        city: Arlington
  - ada`;
  let warnings;

  before(async () => {
    site = await mkdtemp(join(tmpdir(), "blyss-people-"));
    assert.equal(run("init", ".").status, 0);
    await useTestContent(site);
    config = (await readFile(join(site, "blyss.config.js"), "utf8")).replace('baseUrl: "https://example.com"', 'baseUrl: "https://example.com/docs"');
    await configure(register);
    await mkdir(join(site, "static/assets/img"), { recursive: true });
    await writeFile(join(site, "static/assets/img/people test.png"), "image");
    await writeFile(join(site, "_content/en/posts/beside.png"), "beside");
    for (const language of ["en", "de"]) {
      await text(`${language}/posts/known.md`, "authors: [ada, jean b, Ada Lovelace]\nthumbnail: /assets/img/people test.png");
      await text(`${language}/pages/own.md`, `${own}\nlicense: https://example.com/terms\nthumbnail: https://example.com/image.jpg\ndate: 2026-11-10\ndateModified: 2026-11-12`);
      await text(`${language}/books/blyss/doc.md`, "author:\n  id: ada\nlicense: CC0");
    }
    await text("en/posts/beside.md", "thumbnail: beside.png\nlicense: cc-by");
    warnings = build();
  });
  after(() => rm(site, { recursive: true, force: true }));

  test("describes an author of blyss.config.js by the ORCID or the id, in each language", async () => {
    for (const language of ["en", "de"]) {
      const path = `${language}/posts/known`;
      assert.deepEqual((await textOf(path)).author, [{ "@id": ada }, { "@id": `${url}#person-jean%20b` }, { "@type": "Person", name: "Ada Lovelace" }]);
      assert.deepEqual(await nodeOf(path, ada), { "@type": "Person", "@id": ada, name: "Ada Lovelace", url: "https://ada.example/", sameAs: "https://github.com/ada",
        affiliation: [{ "@id": `${url}#organization-engines` }, publisher] });
      assert.deepEqual(await nodeOf(path, `${url}#organization-engines`), { "@type": "Organization", "@id": `${url}#organization-engines`,
        name: "Analytical Engines", url: "https://engines.example/" });
      assert.deepEqual((await nodeOf(path, `${url}#person-jean%20b`)).affiliation,
        [publisher, { "@type": "Organization", name: "Penn", url: "https://penn.example/" }]);
      assert.deepEqual((await textOf(`${language}/books/blyss/doc`)).author, { "@id": ada });
    }
    assert.ok((await html("en/posts/known")).includes('<p class="author">Ada Lovelace, Jean Bartik, and Ada Lovelace</p>'));
  });

  test("describes the authors of a page, whose ids count for that page only, and an affiliation named before it is described", async () => {
    for (const language of ["en", "de"]) {
      const page = `${language}/pages/own`;
      const navy = { "@id": `${url}${page}/#organization-navy` };
      assert.deepEqual((await textOf(page)).author, [{ "@type": "Person", name: "Grace Hopper", affiliation: [navy, { "@type": "Organization", name: "Yale" }] },
        { "@id": `${url}${page}/#person-jean` }, { "@id": ada }]);
      assert.deepEqual(await nodeOf(page, navy["@id"]), { "@type": "Organization", ...navy, name: "US Navy" });
    }
    assert.equal((await textOf("en/pages/about")).author, undefined);
    assert.deepEqual((await textOf("en/books/blyss")).author, publisher);
  });

  test("names the licence of a text or else that of the website, its image, and the dates of a page too", async () => {
    const shareAlike = "https://creativecommons.org/licenses/by-sa/4.0/";
    const beside = await textOf("en/posts/beside");
    assert.equal(beside.license, "https://creativecommons.org/licenses/by/4.0/");
    assert.match(beside.image, /^https:\/\/example\.com\/docs\/components\/blyss-files\/beside-[\da-f]{10}\.png$/);
    assert.equal(await readFile(join(site, "public", beside.image.slice(url.length)), "utf8"), "beside");
    for (const language of ["en", "de"]) {
      const known = await textOf(`${language}/posts/known`);
      assert.deepEqual([known.license, known.image], [shareAlike, `${url}assets/img/people%20test.png`]);
      const own = await textOf(`${language}/pages/own`);
      assert.deepEqual([own.license, own.image], ["https://example.com/terms", "https://example.com/image.jpg"]);
      assert.deepEqual([own.datePublished, own.dateModified], ["2026-11-10", "2026-11-12"]);
      assert.equal((await textOf(`${language}/books/blyss/doc`)).license, "https://creativecommons.org/publicdomain/zero/1.0/");
      assert.equal((await nodeOf(`${language}/posts/known`, `${url}#website`)).license, shareAlike);
    }
    assert.equal((await textOf("en/posts")).license, undefined);
  });

  test("gives the type of a post or a doc to its article, or to its page if it is a type of page", async () => {
    const types = async path => (await graphOf(path)).filter(node => /\/typed\/#(webpage|article)$/.test(node["@id"])).map(node => node["@type"]);
    const files = ["posts", "books/blyss", "pages"].map(section => `en/${section}/typed`);
    try {
      for (const [type, expected] of [["NewsArticle", [["WebPage", "NewsArticle"], ["WebPage", "NewsArticle"], ["NewsArticle"]]],
        ["FAQPage", [["FAQPage", "BlogPosting"], ["FAQPage", "TechArticle"], ["FAQPage"]]]]) {
        for (const file of files) await text(`${file}.md`, `type: ${type}`);
        build();
        assert.deepEqual(await Promise.all(files.map(types)), expected);
      }
    } finally {
      for (const file of files) await rm(join(site, "_content", `${file}.md`), { force: true });
    }
  });

  test("takes a field without a value for a missing one, also in blyss.config.js", async () => {
    const files = ["", ' ""', " null"].map((value, index) => [`en/books/blyss/empty-${index}`, `license:${value}\nthumbnail:${value}`]);
    try {
      for (const [path, fields] of files) await text(`${path}.md`, `${fields}\n${fields.replace("license", "authors").replace("thumbnail", "affiliations")}\ndate:\ndateModified:`);
      await text("en/pages/empty.md", "authors: ~\nauthor:\n  name: Eve\n  url: null\n  affiliation: MIT\n  affiliations: ~");
      await text("en/pages/alias.md", "authors:\n  - name: Eve\n    affiliations:\n    affiliation:\n      id: mit\n      name: MIT\n  - name: Bob\n    affiliation: mit");
      for (const [settings, license] of [[register, "https://creativecommons.org/licenses/by-sa/4.0/"], [register.replace('"CC-BY-SA-4.0"', '""'), undefined]]) {
        await configure(settings);
        build();
        for (const [path] of files) {
          const page = await textOf(path);
          assert.deepEqual([page.license, page.image, page.author, page.datePublished, page.dateModified], [license, undefined, publisher, undefined, undefined]);
        }
        assert.deepEqual((await textOf("en/pages/empty")).author, { "@type": "Person", name: "Eve", affiliation: { "@type": "Organization", name: "MIT" } });
        const [eve, bob] = (await textOf("en/pages/alias")).author;
        assert.ok(bob.affiliation["@id"].endsWith("#organization-mit"));
        assert.deepEqual(bob.affiliation, eve.affiliation);
      }
      // Without its authors, only the texts that name one by its id stop the build.
      await configure("authors: null, affiliations: null, license: null,");
      assert.match(run("build").stderr, /^Cannot build .*its author "ada" has no name/);
    } finally {
      for (const name of ["empty", "alias"]) await rm(join(site, `_content/en/pages/${name}.md`), { force: true });
      for (const [path] of files) await rm(join(site, "_content", `${path}.md`));
      await configure(register);
    }
  });

  test("warns of the fields that only MyST uses, and publishes no email address", async () => {
    const ignored = (file, kind, field) => `Warning: ${file}: Its ${kind} have the MyST field "${field}", which Blyss ignores.`;
    assert.deepEqual(warnings, [ignored("blyss.config.js", "authors", "email"),
      ...["de", "en"].map(language => ignored(join("_content", language, "pages/own.md"), "affiliations", "city"))]);
    assert.doesNotMatch(await readFile(join(site, "public/en/graph.jsonld"), "utf8"), /ada@/);
  });

  test("gives a person who publishes the website the fields of the author of that name", async () => {
    try {
      await configure(register, "Person", "Ada Lovelace");
      build();
      assert.deepEqual((await textOf("en/posts/known")).author, [publisher, { "@id": `${url}#person-jean%20b` }]);
      const { sameAs, affiliation } = await nodeOf("en/pages/about", publisher["@id"]);
      assert.deepEqual(sameAs, [ada, "https://ada.example/", "https://github.com/ada"]);
      assert.deepEqual(affiliation, [{ "@id": `${url}#organization-engines` }, { "@type": "Organization", name: "Example Publisher" }]);
      assert.ok(await nodeOf("en/pages/about", `${url}#organization-engines`));
    } finally {
      await configure(register);
    }
  });

  test("attributes a text to its AI agents, and names a human or the publisher as its author", async () => {
    const files = ["en", "de"].flatMap(language => [`${language}/posts/agent.md`, `${language}/pages/agent.md`, `${language}/posts/both.md`]);
    const agents = "authors:\n  - name: Claude B\n    by: agent\n    url: https://claude.example/\n    github: claude";
    const turns = ":::{contribution}\n:by: agent\n:author: Claude B\nA turn.\n:::\n\n:::{contribution}\n:by: agent\n:author: bot\nBeep.\n:::\n\n:::{contribution}\n:by: agent\n:author: Bot\nBeep.\n:::\n\n:::{contribution}\n:by: human\n:author: Ada\nThanks.\n:::\n";
    try {
      await configure(register.replace("authors: [", 'authors: [{ id: "bot", name: "Bot", by: "agent" },'));
      for (const language of ["en", "de"]) {
        await text(`${language}/posts/agent.md`, agents);
        await text(`${language}/pages/agent.md`, agents);
        await text(`${language}/posts/both.md`, `${agents}\n  - name: Grace Hopper\n    by: human\n  - bot`);
        await appendFile(join(site, "_content", language, "posts/both.md"), `\n${turns}`);
      }
      build();
      for (const language of ["en", "de"]) {
        const claude = path => ({ "@id": `${url}${language}/${path}/#agent-Claude%20B` });
        const { author, "prov:wasAttributedTo": attributed } = await textOf(`${language}/posts/agent`);
        assert.deepEqual([author, attributed], [publisher, [claude("posts/agent")]]);
        assert.deepEqual(await nodeOf(`${language}/posts/agent`, claude("posts/agent")["@id"]), { "@type": ["SoftwareApplication", "prov:SoftwareAgent"],
          ...claude("posts/agent"), name: "Claude B", url: "https://claude.example/", sameAs: "https://github.com/claude" });
        const page = await textOf(`${language}/pages/agent`);
        assert.deepEqual([page.author, page["prov:wasAttributedTo"]], [undefined, [claude("pages/agent")]]);
        // Both agents also wrote turns, which name one of them by its id and by its name.
        const both = await textOf(`${language}/posts/both`);
        assert.deepEqual(both.author, { "@type": "Person", name: "Grace Hopper" });
        assert.deepEqual(both.contributor, [{ "@type": "Person", name: "Ada" }]);
        assert.deepEqual(both["prov:wasAttributedTo"], [claude("posts/both"), { "@id": `${url}#software-bot` }]);
        assert.equal((await nodeOf(`${language}/posts/both`, `${url}#software-bot`)).name, "Bot");
        assert.match(await html(`${language}/posts/both`), /Claude B, Grace Hopper,? (?:and|und) Bot/);
        // Only the pages that name an agent have the prefix, but the graph unites them all.
        assert.match(await html(`${language}/posts/agent`), /"prov": "http:\/\/www\.w3\.org\/ns\/prov#"/);
        assert.match(await html(`${language}/posts/known`), /"@context": "https:\/\/schema\.org",/);
        const context = JSON.parse(await readFile(join(site, "public", language, "graph.jsonld"), "utf8"))["@context"];
        assert.deepEqual(context, { "@vocab": "http://schema.org/", prov: "http://www.w3.org/ns/prov#" });
      }
      for (const [settings, lines, message] of [
        [register, "authors:\n  - name: Claude\n    by: robot", 'its author "Claude" has the by "robot", which must be "human", "organization" or "agent"'],
        [register, "authors:\n  - name: Claude\n    by: agent\n    affiliation: MIT", 'its author "Claude" has by: agent and the field "affiliations", which only a human can have.'],
        [`${register}\n    vocabularies: { prov: "https://example.org/" },`, agents, 'Cannot use site.vocabularies.prov "https://example.org/": it must be "http://www.w3.org/ns/prov#"']
      ]) {
        await configure(settings);
        await text(files[0], lines);
        const { stderr } = run("check");
        assert.ok(stderr.includes(message), stderr);
      }
    } finally {
      for (const file of files) await rm(join(site, "_content", file), { force: true });
      await configure(register);
      build();
    }
  });

  test("describes an organization that writes as one, and as the publisher by its name", async () => {
    const files = ["en", "de"].map(language => `${language}/posts/organization.md`);
    const authors = "authors:\n  - name: Blyss\n    by: organization\n    url: https://blyss.example/\n    github: blyss\n  - name: Example Publisher\n    by: organization\n  - name: Penn\n    id: penn\n    by: organization";
    try {
      for (const file of files) await text(file, authors);
      build();
      for (const language of ["en", "de"]) {
        const path = `${language}/posts/organization`;
        const penn = `${url}${path}/#organization-penn`;
        assert.deepEqual((await textOf(path)).author,
          [{ "@type": "Organization", name: "Blyss", url: "https://blyss.example/", sameAs: "https://github.com/blyss" }, publisher, { "@id": penn }]);
        assert.deepEqual(await nodeOf(path, penn), { "@type": "Organization", "@id": penn, name: "Penn" });
      }
      // A person who publishes the website is no organization of that name.
      await configure(register, "Person");
      build();
      assert.deepEqual((await textOf("en/posts/organization")).author[1], { "@type": "Organization", name: "Example Publisher" });
    } finally {
      for (const file of files) await rm(join(site, "_content", file), { force: true });
      await configure(register);
      build();
    }
  });

  test("keeps two AI agents apart if the id of one is the name of the other", async () => {
    const file = "en/posts/namesake.md";
    try {
      await text(file, "authors:\n  - name: Claude\n    id: Ada\n    by: agent\n  - name: Ada\n    by: agent");
      build();
      const path = "en/posts/namesake";
      const agents = await Promise.all((await textOf(path))["prov:wasAttributedTo"].map(({ "@id": id }) => nodeOf(path, id)));
      assert.deepEqual(agents.map(({ name }) => name), ["Claude", "Ada"]);
    } finally {
      await rm(join(site, "_content", file), { force: true });
    }
  });

  test("unites what the pages tell of a person with an ORCID", async () => {
    const files = ["united-a", "united-b"].map(name => `en/posts/${name}.md`);
    try {
      await text(files[0], "author:\n  name: Eve\n  orcid: https://orcid.org/0000-0001-5109-3700\n  github: eve\n  affiliations: [MIT, Yale]");
      await text(files[1], "author:\n  name: Eve\n  orcid: 0000-0001-5109-3700\n  affiliations: [Yale, Penn State]");
      build();
      const nodes = JSON.parse(await readFile(join(site, "public/en/graph.jsonld"), "utf8"))["@graph"];
      assert.deepEqual(nodes.filter(({ name }) => name === "Eve"),
        [{ "@type": "Person", "@id": "https://orcid.org/0000-0001-5109-3700", name: "Eve", sameAs: "https://github.com/eve",
          affiliation: ["MIT", "Yale", "Penn State"].map(name => ({ "@type": "Organization", name })) }]);
    } finally {
      for (const file of files) await rm(join(site, "_content", file));
    }
  });

  test("keeps the fields of an author of blyss.config.js whom the same text also describes by the ORCID", async () => {
    const file = join(site, "_content/en/posts/twice.md");
    try {
      await text("en/posts/twice.md", "authors:\n  - ada\n  - name: Ada Lovelace\n    orcid: 0000-0002-1825-0097\n    github: countess\n    affiliation: Penn State");
      build();
      assert.deepEqual((await textOf("en/posts/twice")).author, { "@id": ada });
      assert.deepEqual(await nodeOf("en/posts/twice", ada), { "@type": "Person", "@id": ada, name: "Ada Lovelace", url: "https://ada.example/",
        sameAs: ["https://github.com/ada", "https://github.com/countess"],
        affiliation: [{ "@id": `${url}#organization-engines` }, publisher, { "@type": "Organization", name: "Penn State" }] });
      // The JSON-LD, which names her too, is in the head.
      const [, body] = (await html("en/posts/twice")).split("<body");
      const names = [body, await readFile(join(site, "public/en/posts/twice/index.md"), "utf8")].map(output => output.match(/Ada Lovelace/g)?.length);
      // The Markdown names its authors in its front matter and in its byline.
      assert.deepEqual(names, [1, 2]);
      const [item] = (await readFile(join(site, "public/en/feed.xml"), "utf8")).split("<item>").filter(part => part.includes("/en/posts/twice/"));
      assert.equal(item.match(/<dc:creator>/g).length, 1);
    } finally {
      await rm(file, { force: true });
    }
  });

  test("refuses an author without an id and an unknown licence in blyss.config.js", async () => {
    try {
      for (const [settings, message] of [
        ['authors: ["Ada"],', 'Cannot use site.authors and site.affiliations: its author "Ada" has no id, by which a text can name it.\n'],
        ['license: "MIT",', 'Cannot use site.license "MIT": it must be the URL of a licence or an identifier of Creative Commons, such as']
      ]) {
        await configure(settings);
        const result = run("build");
        assert.equal(result.status, 1);
        assert.ok(result.stderr.startsWith(message), result.stderr);
      }
    } finally {
      await configure(register);
    }
  });
});
