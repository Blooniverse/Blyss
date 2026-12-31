import { dirname, join } from "node:path";
import { authorNamesOf, authorsOf, datesOf } from "./byline.js";
import { newestFirst } from "./feeds.js";
import { escapeHtml } from "./html.js";
import { uniteNodes } from "./json-ld.js";
import { outlineOf } from "./markdown.js";
import { refuse } from "./settings.js";

const isObject = value => typeof value === "object" && value !== null && !Array.isArray(value);

// The files beside the pages for programs that read no HTML, such as AI agents. exports.markdown has the build write the
// Markdown of each page and /llms.txt, which lists it; exports.graph has it write the JSON-LD of all pages of a language
// as one file. Both are true unless set.
export function exportsSettingsOf(config) {
  const { exports = {} } = config;
  if (!isObject(exports)) throw refuse("exports", exports, "an object such as { markdown: true, graph: true }");
  const { markdown = true, graph = true } = exports;
  for (const [name, value] of Object.entries({ markdown, graph })) {
    if (typeof value !== "boolean") throw refuse(`exports.${name}`, value, "true or false");
  }
  return { markdown, graph };
}

// A title is text, but the text of a heading or of a link is Markdown, which would read "*", a formula or a URL in it.
const escapeMarkdown = text => String(text).replaceAll("&", "&amp;").replace(/[\\`*_[\]<>#~@$]/g, "\\$&")
  .replace(/\b(https?|ftp):(?=\/\/)/gi, "$1\\:").replace(/\bwww\.(?=\S)/gi, "www\\.");

// A block that is one comment and nothing else. HTML ends it at --!> as well, or at once in <!--> and <!--->, so that text
// could follow: such a block is none.
const comment = /^\s*<!--(?!-?>)(?:(?!--!?>)[\s\S])*-->\s*$/;

// The Markdown that a page is written in, without the comments that are blocks of their own after an empty line, as
// notes of its authors are. (They are no secrets: the HTML of the page has them.) One stays if a list or indented text
// follows, as it can keep that and the block above it apart. So does one within another block, such as a list or a
// directive. A code block or a directive may lack its closing line at the end of a file: if a text follows, followed adds
// that line, as the block would swallow the text. names are those of the components (see directives.js).
export function withoutComments(markdown, { names, followed = false } = {}) {
  const blocks = outlineOf(markdown, names);
  const kept = [];
  for (let index = 0; index < blocks.length; index++) {
    const { type, raw } = blocks[index];
    const isFollowedBySpace = blocks[index + 1]?.type === "space";
    if (type === "html" && comment.test(raw) && /(?:^|\n)[ \t]*\n$|^$/.test(kept.slice(-2).join(""))) {
      const next = blocks[index + (isFollowedBySpace ? 2 : 1)];
      if (next?.type !== "list" && !/^[ \t]/.test(next?.raw ?? "")) {
        // One empty line of the two around it is enough.
        if (isFollowedBySpace) index++;
        continue;
      }
    }
    kept.push(raw);
  }
  const shown = kept.join("");
  // A text below such a block is no block of its own.
  const [, marks] = (followed && /^ {0,3}(`{3,}|~{3,}|:{3,})/.exec(outlineOf(`${shown}\n\nText`, names).at(-1).raw)) || [];
  return marks ? `${shown.replace(/\n$/, "")}\n${marks}` : shown;
}

// A text of the front matter in quotes, as both YAML and Blyss read it, without the control characters that YAML forbids.
const quoted = text => `"${String(text).replace(/[\p{Cc}\uFFFE\uFFFF]/gu, "").replace(/["\\]/g, "\\$&")}"`;

// The Markdown to publish of a text. Its first line keeps its indentation, which can make it code.
const trimmed = (markdown, options) => withoutComments(markdown, options).replace(/^(?:[^\S\n]*\n)+/, "").trimEnd();

// The Markdown of the hero of a page, a region (see regions.js), if the page shows one: its text and the title, as a
// heading, and the text of each fragment that its template shows, such as heroAfter.md, in the order of the template and
// once each. fragments holds those of the language by name (see fragments.js), and names are those of the components.
export function heroMarkdown(hero, fragments, names) {
  if (!hero) return "";
  const text = markdown => trimmed(markdown, { names, followed: true });
  const parts = new Map();
  for (const [, key] of hero.template.matchAll(/\{\{(\w+)\}\}/g)) {
    const [, name, part] = /^(\w+)(Title|Content|Sections)$/.exec(key) ?? [];
    if (key === "content") parts.set(key, text(hero.markdown));
    else if (name && Object.hasOwn(fragments, name)) {
      const { title, markdown } = fragments[name];
      if (part === "Title") parts.set(key, title ? `### ${escapeMarkdown(title)}` : "");
      else parts.set(`${name}:text`, text(markdown)); // no key of a placeholder, such as content
    }
  }
  return [...parts.values()].filter(Boolean).join("\n\n");
}

// A text as a paragraph, not as the list that a start such as "3. Klasse" would make of it.
const paragraphOf = text => text.replace(/^(\d*)([-+.)])(?=\s)/, "$1\\$2");

// The paragraph below the title: the full URL of the page, and before it the authors and the dates that the text names,
// as a post shows them. A copied text thus tells where it is from.
function bylineOf(record) {
  const parts = [escapeMarkdown(authorsOf(record)), datesOf(record, { text: escapeMarkdown }), `<${record.canonicalUrl}>`];
  return paragraphOf(parts.filter(Boolean).join(" · "));
}

// The Markdown of a page as a file of its own, below its title as a heading and its subtitle, if it has them, and its
// byline, and above that of its hero, if it shows one. Its front matter holds only these fields, never one that is meant for the build or
// that Blyss does not know, which can be a note of the author. The button "Copy Markdown" copies what follows the front
// matter (see copy-markdown.js of the starter).
function renderMarkdown(record, site, hero, names) {
  const { title, subtitle, description, date, dateModified } = record.metadata;
  const fields = { title: title || site.name, subtitle, description, url: record.canonicalUrl, language: record.languageConfig.locale, date, dateModified,
    authors: record.authors && authorNamesOf(record), tags: record.tags?.map(tag => tag.name) };
  const lines = Object.entries(fields).filter(([, value]) => value?.length).map(([field, value]) =>
    (Array.isArray(value) ? `${field}:\n${value.map(item => `  - ${quoted(item)}`).join("\n")}` : `${field}: ${quoted(value)}`));
  const parts = [`---\n${lines.join("\n")}\n---`, title ? `# ${escapeMarkdown(title)}` : "",
    subtitle ? paragraphOf(escapeMarkdown(subtitle)) : "", bylineOf(record),
    trimmed(record.markdown, { names, followed: Boolean(hero) }), hero];
  return `${parts.filter(Boolean).join("\n\n")}\n`;
}

const markdownUrlOf = url => `${url}index.md`;
const graphName = "graph.jsonld";

// /llms.txt, as https://llmstxt.org describes it: the name of the website, what it is, and links to the Markdown of its
// pages, in a section for the pages, the posts and each book of each language. The default language comes first.
function renderLlms(config, records, booksOf, graphs) {
  const { site } = config;
  // A parenthesis in the URL would end that of the link.
  const link = (text, url) => `[${text}](${url.replaceAll("(", "%28").replaceAll(")", "%29")})`;
  const line = record => {
    const { title, description } = record.metadata;
    return `- ${link(escapeMarkdown(title || site.name), markdownUrlOf(record.canonicalUrl))}${description ? `: ${escapeMarkdown(description)}` : ""}`;
  };
  const keys = Object.keys(site.languages).sort((left, right) => (right === site.defaultLanguage) - (left === site.defaultLanguage));
  const summary = site.languages[site.defaultLanguage].description;
  const parts = [`# ${escapeMarkdown(site.name)}`, ...(summary ? [`> ${escapeMarkdown(summary)}`] : [])];
  for (const key of keys) {
    const { label, labels } = site.languages[key];
    const own = records.filter(record => record.languageKey === key);
    const pages = own.filter(record => record.type === "page").sort((left, right) => (left.url < right.url ? -1 : 1));
    const add = (name, listed) => listed.length && parts.push(`## ${escapeMarkdown(name)}\n\n${listed.map(line).join("\n")}`);
    add(label, pages);
    add(`${label} – ${labels.posts}`, newestFirst(own.filter(record => record.type === "post")));
    for (const docs of booksOf(key, config.books)) add(`${label} – ${docs[0].metadata.title || labels.book}`, docs);
  }
  // llmstxt.org names the section of what a reader in a hurry can skip "Optional".
  if (graphs.length) {
    parts.push(`## Optional\n\n${graphs.map(({ languageKey, canonicalUrl }) =>
      `- ${link(`${escapeMarkdown(site.languages[languageKey].label)}: JSON-LD`, canonicalUrl)}`).join("\n")}`);
  }
  return `${parts.join("\n\n")}\n`;
}

// The files of exports.markdown: index.md beside the index.html of each page, post and doc, and /llms.txt, unless static/
// has one of the website's own, ownLlms. The lists are made by the build and have no Markdown, and a not-found page is
// none to read. locate places a file in the website (see createLocator in build.js), booksOf returns the docs of each
// book of a language in reading order (see book.js), and heroOf the Markdown of the hero of a page; names are those of
// the components, and /llms.txt lists the graphs too. Returns each file with its URL, its path and its text.
export function createMarkdownFiles(config, records, { locate, booksOf, heroOf, names, ownLlms, graphs = [] }) {
  if (!exportsSettingsOf(config).markdown) return [];
  const published = records.filter(hasMarkdown);
  const files = published.map(record => ({
    url: markdownUrlOf(record.url), outputFile: join(dirname(record.outputFile), "index.md"),
    text: renderMarkdown(record, config.site, heroOf(record), names)
  }));
  if (!ownLlms) files.push({ ...locate([], "llms.txt"), text: renderLlms(config, published, booksOf, graphs) });
  return files;
}

export const hasMarkdown = record => ["page", "post", "book"].includes(record.type) && !record.notFound;

// The files of exports.graph, /<language>/graph.jsonld for each language with pages, still without their text, which
// needs the rendered pages (see renderGraph).
export function locateGraphs(config, records, locate) {
  if (!exportsSettingsOf(config).graph) return [];
  return Object.keys(config.site.languages).filter(key => records.some(record => record.languageKey === key && !record.notFound))
    .map(languageKey => ({ languageKey, ...locate([languageKey], graphName) }));
}

// Unites the graphs of the pages of a language (see json-ld.js) in one, with a node on each line. Several graphs describe
// the same node, such as the website or a page above others: they tell the same of it, but only the graph of a page
// itself tells all of it, so the fields of all are united.
// The context of the pages, https://schema.org, is a file that a program has to download. That of a graph means the same
// without a download, as RDF programs often run offline: Schema.org's file puts this URL, with http, before its terms. It
// also declares prefixes, but the build accepts only those that the website declares (see statements.js). Only the pages
// that name an AI agent may have the prefix of PROV-O.
export function renderGraph(graphs) {
  const context = Object.assign({ "@vocab": "http://schema.org/" }, ...graphs.map(graph => [graph["@context"]].flat()[1]));
  const nodes = new Map();
  for (const node of graphs.flatMap(graph => graph["@graph"])) nodes.set(node["@id"], uniteNodes(nodes.get(node["@id"]), node));
  const lines = [...nodes.values()].map(node => `    ${JSON.stringify(node)}`);
  return `{\n  "@context": ${JSON.stringify(context)},\n  "@graph": [\n${lines.join(",\n")}\n  ]\n}\n`;
}

// The <link rel="alternate"> of a page to its Markdown and to the graph of its language, which also describes the lists.
export function renderExportLinks(record, { markdown, graphs = [] }) {
  const graph = !record.notFound && graphs.find(({ languageKey }) => languageKey === record.languageKey);
  return [
    ...(markdown && hasMarkdown(record) ? [["text/markdown", markdownUrlOf(record.url)]] : []),
    ...(graph ? [["application/ld+json", graph.url]] : [])
  ].map(([type, url]) => `  <link rel="alternate" type="${type}" href="${escapeHtml(url)}">`).join("\n");
}
