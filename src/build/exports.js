import { dirname, join } from "node:path";
import { newestFirst } from "./feeds.js";
import { escapeHtml } from "./html.js";
import { refuse } from "./settings.js";

const isObject = value => typeof value === "object" && value !== null && !Array.isArray(value);

// The files beside the pages for programs that read no HTML, such as AI agents. exports.markdown, true unless set, has
// the build write the Markdown of each page and /llms.txt, which lists it.
export function exportsSettingsOf(config) {
  const { exports = {} } = config;
  if (!isObject(exports)) throw refuse("exports", exports, "an object such as { markdown: true }");
  const { markdown = true } = exports;
  if (typeof markdown !== "boolean") throw refuse("exports.markdown", markdown, "true or false");
  return { markdown };
}

// A title is text, but the text of a heading or of a link is Markdown, which would read "*" or a URL in it.
const escapeMarkdown = text => String(text).replaceAll("&", "&amp;").replace(/[\\`*_[\]<>#~@]/g, "\\$&")
  .replace(/\b(https?|ftp):(?=\/\/)/gi, "$1\\:").replace(/\bwww\.(?=\S)/gi, "www\\.");

// The Markdown that a page is written in, without the comments that stand on lines of their own after an empty line, as
// notes of its authors do. (They are no secrets: the HTML of the page has them.) Only there is a comment surely one, and
// a block that nothing around it misses, unless a list or indented text follows; every other stays as written, also in
// code blocks and directives.
export function withoutComments(markdown) {
  const lines = markdown.split("\n");
  const lastEnd = lines.findLastIndex(line => line.includes("-->"));
  const shown = [];
  let fence; // the opening one of the code block or the directive that is being read
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const [, before, marks] = /^([ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)*)(`{3,}(?=[^`]*$)|~{3,}|:{3,}(?=\{|[ \t]*$))/.exec(line) ?? [];
    if (fence) {
      // It ends at a line of the same marks, at least as many, which is quoted only if the opening one is.
      const ends = marks?.startsWith(fence.marks) && line.trim().endsWith(marks) && before.length <= fence.before.length + 3 &&
        (fence.before.includes(">") || !before.includes(">"));
      if (ends) fence = undefined;
    } else if (marks) {
      fence = { before, marks };
    } else if (line.startsWith("<!--") && !shown.at(-1)?.trim()) {
      let end = index;
      while (end <= lastEnd && !lines[end].includes("-->")) end++;
      let next = end + 1;
      while (next < lines.length && !lines[next].trim()) next++;
      // A comment can keep a list and the list or the indented text below it apart.
      const separates = /^(?:[ \t]|(?:[-*+]|\d+[.)])(?:[ \t]|$))/.test(lines[next] ?? "");
      if (end <= lastEnd && !separates && lines[end].trimEnd().endsWith("-->") &&
        lines[end].indexOf("-->") === lines[end].lastIndexOf("-->")) {
        index = end;
        // One empty line of the two around it is enough.
        if (!lines[index + 1]?.trim()) index++;
        continue;
      }
    }
    shown.push(line);
  }
  return shown.join("\n");
}

// What the button "Copy Markdown" copies: the title of the page as a heading, if it has one, and its Markdown.
export function copiedMarkdown(record) {
  const { title } = record.metadata;
  const markdown = withoutComments(record.markdown);
  return title ? `# ${escapeMarkdown(title)}\n${markdown.startsWith("\n") ? "" : "\n"}${markdown}` : markdown;
}

// A text of the front matter in quotes, as both YAML and Blyss read it, without the control characters that YAML forbids.
const quoted = text => `"${String(text).replace(/[\p{Cc}\uFFFE\uFFFF]/gu, "").replace(/["\\]/g, "\\$&")}"`;

// The Markdown of a page as a file of its own. Its front matter holds only these fields, never one that is meant for the
// build or that Blyss does not know, which can be a note of the author.
function renderMarkdown(record, site) {
  const { title, description, date, dateModified } = record.metadata;
  const fields = { title: title || site.name, description, url: record.canonicalUrl, language: record.languageConfig.locale, date, dateModified,
    authors: record.authors, tags: record.tags?.map(tag => tag.name) };
  const lines = Object.entries(fields).filter(([, value]) => value?.length).map(([field, value]) =>
    (Array.isArray(value) ? `${field}:\n${value.map(item => `  - ${quoted(item)}`).join("\n")}` : `${field}: ${quoted(value)}`));
  const markdown = withoutComments(record.markdown).trim();
  return `---\n${lines.join("\n")}\n---\n${markdown ? `\n${markdown}\n` : ""}`;
}

const markdownUrlOf = url => `${url}index.md`;

// /llms.txt, as https://llmstxt.org describes it: the name of the website, what it is, and links to the Markdown of its
// pages, in a section for the pages, the posts and each book of each language. The default language comes first.
function renderLlms(config, records, booksOf) {
  const { site } = config;
  const line = record => {
    const { title, description } = record.metadata;
    // A parenthesis in the URL would end that of the link.
    const url = markdownUrlOf(record.canonicalUrl).replaceAll("(", "%28").replaceAll(")", "%29");
    return `- [${escapeMarkdown(title || site.name)}](${url})${description ? `: ${escapeMarkdown(description)}` : ""}`;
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
  return `${parts.join("\n\n")}\n`;
}

// The files of exports.markdown: index.md beside the index.html of each page, post and doc, and /llms.txt, unless static/
// has one of the website's own, ownLlms. The lists are made by the build and have no Markdown, and a not-found page is
// none to read. locate places a file in the website (see createLocator in build.js), and booksOf returns the docs of each
// book of a language in reading order (see book.js). Returns each file with its URL, its path and its text.
export function createMarkdownFiles(config, records, { locate, booksOf, ownLlms }) {
  if (!exportsSettingsOf(config).markdown) return [];
  const published = records.filter(hasMarkdown);
  const files = published.map(record => ({
    url: markdownUrlOf(record.url), outputFile: join(dirname(record.outputFile), "index.md"), text: renderMarkdown(record, config.site)
  }));
  if (!ownLlms) files.push({ ...locate([], "llms.txt"), text: renderLlms(config, published, booksOf) });
  return files;
}

export const hasMarkdown = record => ["page", "post", "book"].includes(record.type) && !record.notFound;

// The <link rel="alternate"> that leads from a page to its Markdown.
export const renderExportLinks = (record, { markdown }) => (markdown && hasMarkdown(record)
  ? `  <link rel="alternate" type="text/markdown" href="${escapeHtml(markdownUrlOf(record.url))}">` : "");
