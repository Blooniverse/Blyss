import { decodeReferences } from "./html.js";
import { hasMarkdown } from "./exports.js";
import { refuse } from "./settings.js";

const indexName = "search.json";

// search, true unless set, has the build write the index that the search field of the website reads.
export function searchOf(config) {
  const { search = true } = config;
  if (typeof search !== "boolean") throw refuse("search", search, "true or false");
  return search;
}

// The index of each language with texts, /<language>/search.json, still without its text, which needs the rendered pages
// (see renderIndex).
export function locateIndexes(config, records, locate) {
  if (!searchOf(config)) return [];
  return Object.keys(config.site.languages).filter(key => records.some(record => record.languageKey === key && hasMarkdown(record)))
    .map(languageKey => ({ languageKey, ...locate([languageKey], indexName) }));
}

// What shows no text, or a drawing or a formula, whose letters are no words.
const withoutText = /<!--[\s\S]*?-->|<(script|style|template|svg|math)\b[\s\S]*?<\/\1\s*>|<sup class="footnote-ref">.*?<\/sup>|<a\b[^>]*role="doc-backlink"[\s\S]*?<\/a>/gi;
const tags = /<\/?([a-z][^\s/>]*)(?:"[^"]*"|'[^']*'|[^'">])*>/gi;
// The elements within a word or a sentence; any other ends one.
const inline = new Set(["a", "abbr", "b", "bdi", "cite", "code", "del", "dfn", "em", "i", "ins", "kbd", "mark", "q", "s", "small", "span",
  "strong", "sub", "sup", "time", "u", "var", "wbr"]);

// The named character references of letters with an accent, such as &ouml;, and of a few other characters of texts;
// decodeReferences knows the numeric ones and those of ASCII.
const accents = { uml: "\u0308", acute: "\u0301", grave: "\u0300", circ: "\u0302", tilde: "\u0303", cedil: "\u0327", ring: "\u030a", caron: "\u030c" };
const characters = { szlig: "ß", aelig: "æ", AElig: "Æ", oelig: "œ", OElig: "Œ", oslash: "ø", Oslash: "Ø", nbsp: " ", ensp: " ", emsp: " ", thinsp: " ", shy: "",
  ndash: "–", mdash: "—", hellip: "…", laquo: "«", raquo: "»", bdquo: "„", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", euro: "€", copy: "©", times: "×", middot: "·" };
const withCharacters = html => html.replace(new RegExp(`&([A-Za-z])(${Object.keys(accents).join("|")});`, "g"), (match, letter, accent) => `${letter}${accents[accent]}`.normalize("NFC"))
  .replace(/&([A-Za-z]+);/g, (match, name) => (Object.hasOwn(characters, name) ? characters[name] : match));

export const textOf = html => decodeReferences(withCharacters(html.replace(withoutText, " ")
  .replace(tags, (tag, name) => (inline.has(name.toLowerCase()) ? "" : " "))))
  .replace(/\u00ad/g, "").replace(/\s+/g, " ").trim();

// The records of a page in the form of Myst's search index: one for the page, one for each heading and one for the text
// below each, all with the titles above them. html is the text of the page, and headings are those with an id in it, in
// its order, each with its tag, and its depth in the table of contents. Unlike in Myst, the record of the page has its description and its tags as well.
function recordsOf({ record, title, html, headings }, basePath) {
  const url = `${basePath}${record.url}`;
  const records = [];
  const add = fields => records.push({ ...fields, position: records.length });
  const addText = (hierarchy, url, html) => {
    const content = textOf(html);
    if (content) add({ hierarchy, type: "content", url, content });
  };
  let hierarchy = { lvl1: title };
  const { description } = record.metadata;
  add({ hierarchy, type: "lvl1", url, ...(description ? { description } : {}), ...(record.tags?.length ? { tags: record.tags.map(tag => tag.name) } : {}) });
  let from = 0;
  let sectionUrl = url;
  for (const { depth, tag, id, text } of headings) {
    const start = html.indexOf(`<${tag} id="${id}">`, from);
    if (start === -1) continue;
    addText(hierarchy, sectionUrl, html.slice(from, start));
    from = html.indexOf(`</${tag}>`, start) + `</${tag}>`.length;
    // The title of the page is the only one of the first level.
    const level = Math.max(depth, 2);
    hierarchy = { ...Object.fromEntries(Object.entries(hierarchy).filter(([name]) => Number(name.slice(3)) < level)), [`lvl${level}`]: textOf(text) };
    sectionUrl = `${url}#${id}`;
    add({ hierarchy, type: `lvl${level}`, url: sectionUrl });
  }
  addText(hierarchy, sectionUrl, html.slice(from));
  return records;
}

// The index of the pages of a language, with a record on each line.
export function renderIndex(pages, basePath) {
  const lines = pages.flatMap(page => recordsOf(page, basePath)).map(record => JSON.stringify(record));
  return `{"version":"1","records":[\n${lines.join(",\n")}\n]}\n`;
}
