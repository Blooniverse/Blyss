import { relative } from "node:path";
import { BlyssError } from "../errors.js";
import { prepare } from "./build.js";
import { lexDocument } from "./markdown.js";

// The file that an error names, if it names one: that of the file it was found in, else the one its message starts
// with, as in "Cannot build _content/en/pages/about.md: …". A URL, such as that of a generated page, is no file.
function locate(error) {
  const file = error.file ?? /^Cannot build (?!with(?:out)? )([^\s/][^\s:]*):/.exec(error.message)?.[1];
  return { ...(file ? { file } : {}), ...(error.line ? { line: error.line } : {}), message: error.message };
}

// What the content still lacks, which does not stop a build: a page without a translationKey, which links it to no
// translation, and a translationKey without a page in each language. blyss new puts a doc into the first of books
// unless --book names another.
function warningsOf(projectDir, content, languages, books) {
  const warnings = [];
  const byKey = new Map();
  for (const record of content) {
    const file = relative(projectDir, record.sourceFile);
    const key = record.metadata.translationKey;
    if (!key) {
      warnings.push({ file, message: "It has no translationKey, which links a page to its translations." });
      continue;
    }
    const kind = record.type !== "book" ? record.type : record.book === books[0] ? "doc" : `doc --book ${record.book}`;
    if (!byKey.has(key)) byKey.set(key, { kind, files: new Map() });
    byKey.get(key).files.set(record.languageKey, file);
  }
  const translations = [];
  for (const [translationKey, { kind, files }] of byKey) {
    const missing = Object.keys(languages).filter(language => !files.has(language));
    translations.push({ translationKey, files: Object.fromEntries(files), missing });
    if (!missing.length) continue;
    warnings.push({ file: files.values().next().value,
      message: `Its translationKey "${translationKey}" has no page in ${missing.join(", ")}: ` +
        `create the translation with the same translationKey, as in blyss new ${kind} --lang ${missing[0]} --key ${translationKey} "<title>".` });
  }
  return { warnings, translations };
}

// The # headings of the text of a page, a post or a doc: its title is its heading, the only <h1> of the page.
function topHeadingsOf(record, file) {
  const found = [];
  const walk = tokens => {
    for (const token of tokens) {
      if (token.type === "heading" && token.depth === 1) found.push(token.text);
      // A callout of a kind takes a heading at its start as its title (see titleOf in directives.js).
      const titled = token.type === "admonition" && token.ownKind && token.tokens[0]?.type === "heading";
      for (const part of [token, ...token.items ?? []]) if (part.tokens) walk(titled && part === token ? part.tokens.slice(1) : part.tokens);
    }
  };
  walk(lexDocument(record.markdown, file, record.languageConfig.labels).tokens);
  return found.map(text => ({ file, message: `Its heading "# ${text}" is a second # heading beside its title, which the templates ` +
    "show as the heading of the page: write it as ## or deeper, or make it the title in the front matter." }));
}

// Checks the whole website as blyss build --drafts would build it, but writes nothing. Returns a report: the
// problems that would stop the build, each with its file and line if known, what the content lacks, the drafts and
// the number of pages. An error that is not one of Blyss, such as a fault in a component, is thrown.
export async function check(projectDir, configPath = "./blyss.config.js") {
  let prepared;
  try {
    prepared = await prepare(projectDir, configPath, { drafts: true });
  } catch (error) {
    if (!(error instanceof BlyssError)) throw error;
    const errors = (error.errors ?? [error]).map(locate);
    return { ok: false, errors, warnings: [], pages: 0, drafts: [], translations: [] };
  }
  const { config, content, records, ignored } = prepared;
  const { warnings, translations } = warningsOf(projectDir, content, config.site.languages, config.books);
  for (const record of content) warnings.push(...topHeadingsOf(record, relative(projectDir, record.sourceFile)));
  warnings.push(...ignored);
  const drafts = content.filter(record => record.draft).map(record => relative(projectDir, record.sourceFile));
  return { ok: true, errors: [], warnings, pages: records.length, drafts, translations };
}

// The report as the terminal shows it: the problems on stderr, the warnings and the summary on stdout.
export function printReport(report) {
  for (const { message } of report.errors) console.error(`${message}\n`);
  for (const { file, message } of report.warnings) console.log(`Warning: ${file ? `${file}: ` : ""}${message}`);
  if (!report.ok) {
    console.error(`Blyss found ${report.errors.length} problem(s).`);
    return;
  }
  const drafts = report.drafts.length ? `, including ${report.drafts.length} draft(s)` : "";
  const warnings = report.warnings.length ? `, ${report.warnings.length} warning(s)` : "";
  console.log(`Blyss checked ${report.pages} localized page(s)${drafts}: no problems${warnings}.`);
}
