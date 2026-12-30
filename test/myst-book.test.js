import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readBibtex } from "../src/build/bibtex.js";
import { pageFields } from "../src/build/build.js";
import { cites, indexSources } from "../src/build/citations.js";
import { isDirective, ownDirectives, ownRoles } from "../src/build/directives.js";
import { citeWith, renderDocument } from "../src/build/markdown.js";
import { isSystemFile } from "../src/build/paths.js";
import { useTestContent } from "./site.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const cli = join(root, "bin", "blyss.js");
const starter = join(root, "starters", "lean");
const { default: config } = await import(pathToFileURL(join(starter, "blyss.config.js")).href);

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
// Only these facts count here. The docs, their words and the order of their tables and rows may change: the tests find
// a table by the names that its rows start with, and leave out a language whose book has none. Only the first two rows of
// the table that explains the statuses keep their place: they are those of what Blyss reads.
describe("the tables of the book on Myst", () => {
  const namesIn = {
    directives: cell => [...cell.matchAll(/`\{([\w:-]+)\}`/g)].map(([, name]) => name),
    roles: cell => [...cell.matchAll(/`\{([\w:-]+)\}`/g)].map(([, name]) => name),
    fields: cell => [...cell.matchAll(/`([A-Za-z_]+)`/g)].map(([, name]) => name)
  };
  // A row is about the names that it starts with, also in a link; a name further on is a part of its text.
  const braced = ([cell]) => /^\[?`\{[\w:-]+\}`/.test(cell);
  const plain = ([cell]) => /^\[?`[A-Za-z_]+`/.test(cell);
  // The directives of the components, by their names.
  const served = new Map();
  // All that Blyss reads of each kind.
  let known;
  // For each language: each name of a kind with its status, and the cells that name Blyss's own additions.
  const books = [];

  before(async () => {
    const components = join(starter, "components");
    for (const name of await readdir(components)) {
      const file = join(components, name, `${name}.data.js`);
      const { directives = [] } = await import(pathToFileURL(file).href).catch(error => (error.code === "ERR_MODULE_NOT_FOUND" ? {} : Promise.reject(error)));
      for (const directive of directives) served.set(directive.name, directive);
    }
    known = { directives: [...ownDirectives, ...served.keys()], roles: [...ownRoles], fields: pageFields };
    for (const language of Object.keys(config.site.languages)) {
      const directory = join(starter, "_content", language, "books", "myst");
      const docs = (await readdir(directory, { recursive: true }).catch(error => (error.code === "ENOENT" ? [] : Promise.reject(error)))).filter(file => file.endsWith(".md") && !isSystemFile(file));
      const tables = (await Promise.all(docs.map(async doc => tablesOf(await readFile(join(directory, doc), "utf8"))))).flat();
      // The table of the statuses is the one whose first cells most rows of the others have as their second.
      const statusesIn = table => new Set(table.map(([name]) => name));
      const uses = table => tables.filter(other => other !== table).flat().filter(row => statusesIn(table).has(row[1])).length;
      const [status] = tables.filter(uses).sort((one, other) => uses(other) - uses(one));
      const statuses = status ? [...statusesIn(status)] : [];
      const book = { language, directives: [], roles: [], fields: [], own: [] };
      const formOf = table => [braced, plain].find(form => table.filter(form).length > table.length / 2);
      // Without a table that explains the statuses, none of the others is checked. That is right for a book that tells
      // none; where tables of names share second cells, they still do.
      const shared = status ? [] : tables.filter(formOf).flatMap(table => [...new Set(table.map(row => row[1]))]).filter((cell, index, cells) => cell && cells.indexOf(cell) !== index);
      assert.deepEqual(shared, [], `no table of the book (${language}) explains these statuses`);
      for (const table of tables.filter(table => table !== status)) {
        // The additions of Blyss stand in a table without statuses.
        if (!table.some(row => statuses.includes(row[1]))) {
          book.own.push(...table.map(([names]) => names));
          continue;
        }
        const form = formOf(table);
        const hits = kind => table.flatMap(([names]) => namesIn[kind](names)).filter(name => known[kind].includes(name)).length;
        // A name can be both a directive and a role, such as math: a table of such names alone tells of both. So does
        // a table of names in braces that Blyss reads as neither. Names without braces can be anything, such as options,
        // unless a field of Blyss is among them.
        const kinds = form === braced ? ["directives", "roles"] : form === plain ? ["fields"].filter(hits) : [];
        // In a table of these kinds, or where most rows have a status, another word is a misspelt one.
        if (kinds.length || table.filter(row => statuses.includes(row[1])).length > table.length / 2) {
          for (const row of table) assert.ok(statuses.includes(row[1]), `a row without a status of the book (${language}): ${row.join(" | ")}`);
        }
        if (!kinds.length) continue;
        const most = Math.max(...kinds.map(hits));
        for (const kind of kinds.filter(kind => hits(kind) === most)) {
          for (const [names, name] of table) for (const part of namesIn[kind](names)) book[kind].push({ part, name, read: statuses.indexOf(name) < 2 });
        }
      }
      books.push(book);
    }
  });

  // Compares what each book tells of a kind with what Blyss reads, and looks for all that it reads.
  function compare(t, kind, isRead) {
    const telling = books.filter(book => book[kind].length);
    if (!telling.length) return t.skip(`no table of ${kind} in the book`);
    for (const { language, own, [kind]: statuses } of telling) {
      for (const { part, name, read } of statuses) assert.equal(read, isRead(part), `${part} is "${name}" in the book (${language})`);
      const additions = own.flatMap(namesIn[kind]);
      for (const name of known[kind]) assert.ok(statuses.some(({ part }) => part === name) || additions.includes(name), `${name} is missing in the book (${language})`);
    }
  }

  test("tell of each directive whether Blyss reads it, and name all that it reads", t => {
    compare(t, "directives", name => isDirective(name, served));
  });

  test("tell of each role whether Blyss reads it, and name all that it reads", t => {
    const { labels } = config.site.languages.en;
    citeWith(indexSources(readBibtex("@misc{source, title = {Source}}", "sources.bib")), { en: { labels } });
    compare(t, "roles", name => {
      const target = name === "eq" ? "formula" : cites.includes(name) ? "source" : "heading";
      const html = renderDocument(`(heading)=\n## Heading\n\n$$\na\n$$ (formula)\n\nA role: {${name}}\`${target}\`.\n`, "this text", labels);
      return !html.includes(`{${name}}`);
    });
  });

  describe("on the front matter", () => {
    let site;
    before(async () => { site = await mkdtemp(join(tmpdir(), "blyss-myst-book-")); });
    after(() => rm(site, { recursive: true, force: true }));

    test("tell of each field whether Blyss reads it, and name all that it reads", async t => {
      const run = args => spawnSync(process.execPath, [cli, ...args], { cwd: site, encoding: "utf8" });
      assert.equal(run(["init", "."]).status, 0);
      await useTestContent(site);
      const told = new Set(books.flatMap(({ fields }) => fields.map(({ part }) => part)));
      const values = { date: "2026-12-26", tags: "[Myst]", license: "CC-BY-4.0", thumbnail: "https://example.com/image.jpg" };
      // author is another name of authors, and a text has only one of the two. Blyss knows no field "none", and names
      // those that it knows.
      for (const [file, fields] of [["one", ["none", ...[...told].filter(name => name !== "author")]], ["two", ["title", "author"]]]) {
        await writeFile(join(site, "_content", "en", "posts", `${file}.md`), `---\n${fields.map(name => `${name}: ${values[name] ?? "Text"}`).join("\n")}\n---\n\nText.\n`);
      }
      const { errors, warnings } = JSON.parse(run(["check", "--json"]).stdout);
      assert.deepEqual(errors, []);
      const unknown = warnings.flatMap(({ message }) => /^Its field "(\w+)" is none that Blyss knows/.exec(message)?.[1] ?? []);
      assert.ok(unknown.includes("none"));
      compare(t, "fields", name => !unknown.includes(name));
    });
  });
});
