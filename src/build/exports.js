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
// code blocks, directives and elements such as <textarea>, which show it or keep their empty lines. A code block may lack
// its closing line at the end of a file: if a text follows, followed adds that line, as the block would swallow the text.
export function withoutComments(markdown, followed = false) {
  const lines = markdown.split("\n");
  const lastEnd = lines.findLastIndex(line => line.includes("-->"));
  const shown = [];
  let fence; // the opening one of the code block or the directive that is being read
  let closingTag; // that of the element that is being read, which Markdown reads up to there, over empty lines
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    const [, before, marks] = /^([ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)*)(`{3,}(?=[^`]*$)|~{3,}|:{3,}(?=[ \t]*(?:\{|$)))/.exec(line) ?? [];
    // A line of HTML starts with a tag, as a line of text can too, whose code names tags.
    const [, element] = /^[ \t]*(?:<(?!!--).*)?<(pre|script|style|textarea)(?=[\s>]|$)(?!.*<\/\1>)/i.exec(line.replace(/(?<!`)`+[^`]+`+/g, "")) ?? [];
    if (closingTag) {
      if (line.toLowerCase().includes(closingTag)) closingTag = undefined;
    } else if (fence) {
      // It ends at a line of only the same marks, at least as many, which is quoted only if the opening one is.
      const ends = marks?.startsWith(fence.marks) && /^[ \t>]*(\S)\1*[ \t]*$/.test(line) && before.length <= fence.before.length + 3 &&
        (fence.before.includes(">") || !before.includes(">"));
      if (ends) fence = undefined;
    } else if (marks) {
      fence = { before, marks };
    } else if (element) {
      closingTag = `</${element.toLowerCase()}>`;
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
  // One within a quotation or a list ends with that.
  if (followed && /^ {0,3}$/.test(fence?.before ?? ">")) shown.splice(shown.at(-1) ? shown.length : -1, 1, fence.before + fence.marks);
  return shown.join("\n");
}

// A text of the front matter in quotes, as both YAML and Blyss read it, without the control characters that YAML forbids.
const quoted = text => `"${String(text).replace(/[\p{Cc}\uFFFE\uFFFF]/gu, "").replace(/["\\]/g, "\\$&")}"`;

// The Markdown to publish of a text. Its first line keeps its indentation, which can make it code.
const trimmed = (markdown, followed) => withoutComments(markdown, followed).replace(/^(?:[^\S\n]*\n)+/, "").trimEnd();

// The Markdown of the hero of a page, a region (see regions.js), if the page shows one: its text and that of each
// fragment that its template shows, such as heroAfter.md, in the order of the template, and with its title as a heading
// if the template shows that too. fragments holds those of the language by name (see fragments.js).
export function heroMarkdown(hero, fragments) {
  if (!hero) return "";
  const parts = new Map();
  for (const [, key] of hero.template.matchAll(/\{\{(\w+)\}\}/g)) {
    const name = /^(\w+)(?:Content|Sections)$/.exec(key)?.[1];
    if (key === "content") parts.set("", trimmed(hero.markdown, true));
    else if (name && Object.hasOwn(fragments, name)) {
      const { title, markdown } = fragments[name];
      const heading = title && hero.template.includes(`{{${name}Title}}`) ? `### ${escapeMarkdown(title)}` : "";
      parts.set(name, [heading, trimmed(markdown, true)].filter(Boolean).join("\n\n"));
    }
  }
  return [...parts.values()].filter(Boolean).join("\n\n");
}

// The Markdown of a page as a file of its own, below its title as a heading, if it has one, and above that of its hero,
// if it shows one. Its front matter holds only these fields, never one that is meant for the build or that Blyss does
// not know, which can be a note of the author. The button "Copy Markdown" copies what follows the front matter (see
// copy-markdown.js of the starter).
function renderMarkdown(record, site, hero) {
  const { title, description, date, dateModified } = record.metadata;
  const fields = { title: title || site.name, description, url: record.canonicalUrl, language: record.languageConfig.locale, date, dateModified,
    authors: record.authors, tags: record.tags?.map(tag => tag.name) };
  const lines = Object.entries(fields).filter(([, value]) => value?.length).map(([field, value]) =>
    (Array.isArray(value) ? `${field}:\n${value.map(item => `  - ${quoted(item)}`).join("\n")}` : `${field}: ${quoted(value)}`));
  const parts = [`---\n${lines.join("\n")}\n---`, title ? `# ${escapeMarkdown(title)}` : "", trimmed(record.markdown, Boolean(hero)), hero];
  return `${parts.filter(Boolean).join("\n\n")}\n`;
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
// book of a language in reading order (see book.js), and heroOf the Markdown of the hero of a page. Returns each file
// with its URL, its path and its text.
export function createMarkdownFiles(config, records, { locate, booksOf, heroOf, ownLlms }) {
  if (!exportsSettingsOf(config).markdown) return [];
  const published = records.filter(hasMarkdown);
  const files = published.map(record => ({
    url: markdownUrlOf(record.url), outputFile: join(dirname(record.outputFile), "index.md"),
    text: renderMarkdown(record, config.site, heroOf(record))
  }));
  if (!ownLlms) files.push({ ...locate([], "llms.txt"), text: renderLlms(config, published, booksOf) });
  return files;
}

export const hasMarkdown = record => ["page", "post", "book"].includes(record.type) && !record.notFound;

// The <link rel="alternate"> that leads from a page to its Markdown.
export const renderExportLinks = (record, { markdown }) => (markdown && hasMarkdown(record)
  ? `  <link rel="alternate" type="text/markdown" href="${escapeHtml(markdownUrlOf(record.url))}">` : "");
