import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readBibtex } from "../src/build/bibtex.js";
import { cites, indexSources } from "../src/build/citations.js";
import { isDirective, ownDirectives, ownRoles } from "../src/build/directives.js";
import { citeWith, renderDocument } from "../src/build/markdown.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const cli = join(root, "bin", "blyss.js");
const starter = join(root, "starters", "lean");

// The rows of each table of a text, without its header, as lists of cells.
function tablesOf(markdown) {
  const tables = [];
  let lines = [];
  for (const line of [...markdown.split("\n"), ""]) {
    if (line.startsWith("|")) lines.push(line);
    else if (lines.length) {
      tables.push(lines.slice(2).map(row => row.split(/(?<!\\)\|/).slice(1, -1).map(cell => cell.trim())));
      lines = [];
    }
  }
  return tables;
}

// The tables of the book on Myst tell what Blyss reads of it. They follow Blyss: a part of Myst that Blyss starts to read
// needs its new status there, in every language, and a step in the roadmap beside them (see "Alignment with Myst" in AGENTS.md).
describe("the tables of the book on Myst", () => {
  const books = {};
  const directivesIn = cell => [...cell.matchAll(/`\{([\w:-]+)\}`/g)].map(([, name]) => name);
  const fieldsIn = cell => [...cell.matchAll(/`([A-Za-z_]+)`/g)].map(([, name]) => name);
  // Each name in the first cells of a table with the place of its status in the first table: 0 works, 1 partly, and so on.
  const statusesOf = ({ statuses }, table, namesIn) =>
    new Map(table.flatMap(([names, status]) => namesIn(names).map(name => [name, statuses.indexOf(status)])));
  const isRead = status => status === 0 || status === 1;

  before(async () => {
    for (const [language, doc] of [["en", "specs.md"], ["de", "tabellen.md"]]) {
      const markdown = await readFile(join(starter, "_content", language, "books", "myst", doc), "utf8");
      const [status, syntax, directives, roles, fields, project, own] = tablesOf(markdown);
      books[language] = { statuses: status.map(([name]) => name), rated: [syntax, directives, roles, fields, project], directives, roles, fields, own };
    }
  });

  test("give every row a status, and the same one in every language", () => {
    const { en, de } = books;
    for (const { statuses, rated } of [en, de]) {
      assert.equal(statuses.length, 5);
      for (const row of rated.flat()) assert.ok(statuses.includes(row[1]), row.join(" | "));
    }
    for (const [index, table] of en.rated.entries()) {
      assert.deepEqual(de.rated[index].map(row => de.statuses.indexOf(row[1])), table.map(row => en.statuses.indexOf(row[1])));
    }
    for (const [table, namesIn] of [["directives", directivesIn], ["roles", directivesIn], ["fields", fieldsIn]]) {
      assert.deepEqual(de[table].map(([names]) => namesIn(names)), en[table].map(([names]) => namesIn(names)));
    }
    assert.deepEqual(de.own.map(([names]) => names.match(/`[^`]+`/g)), en.own.map(([names]) => names.match(/`[^`]+`/g)));
  });

  test("tell of each directive whether Blyss reads it, and name all that it reads", async () => {
    const served = new Map();
    const components = join(starter, "components");
    for (const name of await readdir(components)) {
      const file = join(components, name, `${name}.data.js`);
      const { directives = [] } = await import(pathToFileURL(file).href).catch(error => (error.code === "ERR_MODULE_NOT_FOUND" ? {} : Promise.reject(error)));
      for (const directive of directives) served.set(directive.name, directive);
    }
    const { en } = books;
    const statuses = statusesOf(en, en.directives, directivesIn);
    for (const [name, status] of statuses) assert.equal(isRead(status), isDirective(name, served), `{${name}} is "${en.statuses[status]}" in the book`);
    const own = en.own.flatMap(([names]) => directivesIn(names));
    for (const name of [...ownDirectives, ...served.keys()]) assert.ok(statuses.has(name) || own.includes(name), `{${name}} is missing in the book`);
  });

  test("tell of each role whether Blyss reads it, and name all that it reads", async () => {
    const { default: config } = await import(pathToFileURL(join(starter, "blyss.config.js")).href);
    const { en } = books;
    const statuses = statusesOf(en, en.roles, directivesIn);
    const { labels } = config.site.languages.en;
    citeWith(indexSources(readBibtex("@misc{source, title = {Source}}", "sources.bib")), { en: { labels } });
    for (const name of ownRoles) assert.ok(statuses.has(name), `{${name}} is missing in the book`);
    for (const [name, status] of statuses) {
      const target = name === "eq" ? "formula" : cites.includes(name) ? "source" : "heading";
      const html = renderDocument(`(heading)=\n## Heading\n\n$$\na\n$$ (formula)\n\nA role: {${name}}\`${target}\`.\n`, "this text", labels);
      assert.equal(isRead(status), !html.includes(`{${name}}`), `{${name}} is "${en.statuses[status]}" in the book`);
    }
  });

  describe("on the front matter", () => {
    let site;
    before(async () => { site = await mkdtemp(join(tmpdir(), "blyss-myst-book-")); });
    after(() => rm(site, { recursive: true, force: true }));

    test("tell of each field whether Blyss reads it, and name all that it reads", async () => {
      const run = args => spawnSync(process.execPath, [cli, ...args], { cwd: site, encoding: "utf8" });
      assert.equal(run(["init", "."]).status, 0);
      const { en } = books;
      const statuses = statusesOf(en, en.fields, fieldsIn);
      const values = { date: "2026-12-26", tags: "[Myst]" };
      // author is another name of authors, and a text has only one of the two.
      for (const [file, fields] of [["one", [...statuses.keys()].filter(name => name !== "author")], ["two", ["title", "author"]]]) {
        await writeFile(join(site, "_content", "en", "posts", `${file}.md`), `---\n${fields.map(name => `${name}: ${values[name] ?? "Text"}`).join("\n")}\n---\n\nText.\n`);
      }
      const { errors, warnings } = JSON.parse(run(["check", "--json"]).stdout);
      assert.deepEqual(errors, []);
      const messages = warnings.map(({ message }) => /^Its field "(\w+)" is none that Blyss knows.*: the fields are (.*)\.$/.exec(message)).filter(Boolean);
      const unknown = messages.map(([, name]) => name);
      for (const [name, status] of statuses) assert.equal(isRead(status), !unknown.includes(name), `${name} is "${en.statuses[status]}" in the book`);
      const own = en.own.flatMap(([names]) => fieldsIn(names));
      for (const name of messages[0][2].split(", ")) assert.ok(statuses.has(name) || own.includes(name), `${name} is missing in the book`);
    });
  });
});
