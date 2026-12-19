import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, extname, join, relative, sep } from "node:path";
import { loadConfig } from "../config.js";
import { BlyssError } from "../errors.js";
import { dateAdvice, isDate } from "../build/dates.js";
import { parseFrontMatter } from "../build/front-matter.js";
import { languagesOf } from "../build/languages.js";
import { isSystemFile, resolvePaths } from "../build/paths.js";
import { booksOf, isBookName, orderBooks } from "../build/settings.js";

// The kinds of content that blyss new creates: pages and posts lie in pages/ and posts/ of _content/<language>/, docs in
// the directory of their book in books/.
export const kinds = ["page", "post", "doc"];

// The part of a URL that a title makes: Latin letters and digits, joined by hyphens, as in "hello-world" for
// "Hello, World!". German umlauts keep their sound, as ä does in "ae".
export function slugOf(title) {
  return title.replace(/[äöüÄÖÜ]/g, letter => `${letter.normalize("NFD")[0]}e`).replace(/ß|ẞ/g, "ss")
    .normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    .slice(0, 80).replace(/-+$/, "");
}

// A value of the front matter, in quotes if YAML or the front matter of Blyss would read it otherwise.
function valueOf(text) {
  const plain = text && !/^[\s"'[\]{}>|*&!%@`#,?:-]|: | #|:$|\s$/.test(text);
  return plain ? text : `"${text.replace(/["\\]/g, "\\$&")}"`;
}

// A value on a command line that Blyss suggests, in quotes if a shell would read it otherwise, so that POSIX shells and
// PowerShell alike read it as it is. A start of letters, digits and _ . : / - needs none if it begins with a letter or
// digit, since PowerShell reads a -, . or : at the beginning in its own way: -v1.0 as -v1 and .0. Any other value is in
// double quotes, as a title is, such as "what's-new", unless a shell would expand some of it there, as $5 or !, or end
// them at “, ” or „, as PowerShell does; then in single quotes, such as '$5-off', unless an apostrophe or ‘, ’, ‚ or ‛
// would end them. A value with both is in quotes only after its start, since PowerShell ends a value that starts with a
// quote at the closing one: its apostrophes in double quotes, the rest in single quotes, such as it"'"'s-$5'.
// PowerShell reads one without such a start in parts.
export function argumentOf(value) {
  const text = String(value);
  const start = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_.:/-]*/u.exec(text)?.[0] ?? "";
  if (start && start === text) return text;
  if (!/[$`"\\!“”„]/.test(text)) return `"${text}"`;
  if (!/['‘’‚‛]/.test(text)) return `'${text}'`;
  return start + text.slice(start.length).replace(/(['‘’‚‛]+)|[^'‘’‚‛]+/gu, (part, apostrophes) => apostrophes ? `"${part}"` : `'${part}'`);
}

// Today in the time zone of this computer, as in 2026-11-26.
function today(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(part => String(part).padStart(2, "0")).join("-");
}

// The Markdown files of the content, as the build finds them, sorted.
async function markdownFilesOf(contentDirectory) {
  const entries = await readdir(contentDirectory, { recursive: true, withFileTypes: true }).catch(error => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  return entries.filter(entry => entry.isFile() && extname(entry.name).toLowerCase() === ".md" && !isSystemFile(entry.name))
    .map(entry => join(entry.parentPath, entry.name)).sort();
}

// The books, as the build finds them: the directories of _content/<language>/books/ with Markdown, in any language.
function booksIn(contentDirectory, files) {
  return files.map(file => relative(contentDirectory, file).split(sep))
    .filter(parts => parts.length > 3 && parts[1] === "books" && isBookName(parts[2])).map(parts => parts[2]);
}

// The translationKey of a file, if its front matter can be read: one that cannot is for blyss check to report.
async function translationKeyOf(file) {
  try {
    return parseFrontMatter(await readFile(file, "utf8")).metadata.translationKey;
  } catch {
    return undefined;
  }
}

// The first file of the content, other than path, whose translationKey is key. A key that blyss new makes may be that
// of another page: "Guide setup" in the book "blyss" and "Setup" in the book "blyss-guide" both make blyss-guide-setup.
async function ownerOf(files, key, path) {
  for (const file of files.filter(file => file !== path)) {
    if (await translationKeyOf(file) === key) return file;
  }
}

// Creates the Markdown file of a page, a post or a doc as a draft, with a front matter that a build accepts, and
// returns its path. language is a key of site.languages, the default language if omitted; book is the book of a doc,
// the first of the books (see orderBooks) if omitted, and a new one only with the slug index, its start page, which a
// language needs before the other docs of the book; slug names the file and the end of the URL, from the title if
// omitted; translationKey links it to its translations: that of a page in another language, or a new one, which for a
// doc starts with the name of its book, as in guide-hello-world, and is that name for the start page of a book. The
// file and the translationKey of a post start with its date, as in 261126-hello-world. Only translationKey links
// translations: a new one that another file has already is refused. An existing file is never replaced.
export async function createContent(projectDir, { kind, title, language, book, slug, translationKey, date = today() } = {}) {
  if (!kinds.includes(kind)) throw new BlyssError(`Cannot create a "${kind}": blyss new creates a page, a post or a doc.`);
  if (book !== undefined && kind !== "doc") {
    throw new BlyssError(`Cannot create a ${kind} in the book "${book}": a book holds docs, so --book is for blyss new doc.`);
  }
  const cleanTitle = String(title ?? "").replace(/\s+/g, " ").trim();
  if (!cleanTitle) throw new BlyssError(`Cannot create a ${kind} without a title: write it after the kind, as in blyss new ${kind} "My title".`);
  if (kind === "post" && !isDate(date)) {
    throw new BlyssError(`Cannot create a post with the date ${JSON.stringify(date)}.\n${dateAdvice}`);
  }
  const config = await loadConfig(projectDir);
  const { languages, defaultLanguage } = languagesOf(config);
  const languageKey = language ?? defaultLanguage;
  if (!Object.hasOwn(languages, languageKey)) {
    throw new BlyssError(`Cannot create a ${kind} in "${languageKey}": site.languages has no such language, ` +
      `only ${Object.keys(languages).join(", ")}.`);
  }
  const books = kind === "doc" ? booksOf(config) : [];
  const name = slug ?? slugOf(cleanTitle);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) {
    throw new BlyssError(`Cannot create a ${kind} with the slug "${name}": a slug consists of lower-case Latin letters, ` +
      'digits and hyphens, such as "my-title".\nGive one with --slug.');
  }
  if (translationKey !== undefined && !/^\S+$/.test(translationKey)) {
    throw new BlyssError(`Cannot create a ${kind} with the translationKey "${translationKey}": a translationKey has no spaces.`);
  }
  const { contentDirectory } = resolvePaths(projectDir, config);
  // The files of the content name the books and the translationKeys that are taken: a page or a post with a
  // translationKey of its own needs none of them.
  const files = kind === "doc" || translationKey === undefined ? await markdownFilesOf(contentDirectory) : [];
  let bookName;
  if (kind === "doc") {
    const found = orderBooks(books, booksIn(contentDirectory, files));
    // A doc needs the start page in its own language, so the advice keeps the language of the command.
    const start = `blyss new doc --book ${book ?? "guide"} --slug index${language === undefined ? "" : ` --lang ${language}`} "<title>"`;
    if (book === undefined && !found.length) {
      throw new BlyssError(`Cannot create a doc: there is no book yet.\nStart one with its start page, as in ${start}.`);
    }
    if (book !== undefined && !isBookName(book)) {
      throw new BlyssError(`Cannot create a doc in the book "${book}": the name of a book consists of lower-case Latin letters, ` +
        'digits and hyphens, such as "guide", since URLs use it as a directory.');
    }
    if (book !== undefined && !found.includes(book) && name !== "index") {
      throw new BlyssError(`Cannot create a doc in the book "${book}": there is no such book` +
        `${found.length ? `, only ${found.join(", ")}` : ""}.\nStart it with its start page, as in ${start}.`);
    }
    bookName = book ?? found[0];
  }
  const fileName = kind === "post" ? `${date.slice(2, 10).replaceAll("-", "")}-${name}` : name;
  const key = translationKey ?? (bookName === undefined ? fileName : name === "index" ? bookName : `${bookName}-${name}`);
  const section = bookName === undefined ? [`${kind}s`] : ["books", bookName];
  const path = join(contentDirectory, languageKey, ...section, `${fileName}.md`);
  // The build refuses a doc without the start page of its book in its language.
  const startOf = language => join(contentDirectory, language, ...section, "index.md");
  if (bookName !== undefined && name !== "index" && !files.includes(startOf(languageKey))) {
    const translated = Object.keys(languages).map(startOf).find(file => files.includes(file));
    const startKey = translated && await translationKeyOf(translated);
    throw new BlyssError(`Cannot create ${relative(projectDir, path)}: there is no ${relative(projectDir, startOf(languageKey))}, ` +
      "the start page of its book.\nCreate the start page first, as in blyss new doc --book " +
      `${bookName} --slug index --lang ${languageKey}${startKey ? ` --key ${argumentOf(startKey)}` : ""} "<title>".`);
  }
  const owner = translationKey === undefined && await ownerOf(files, key, path);
  if (owner) {
    const ownerFile = relative(projectDir, owner);
    throw new BlyssError(`Cannot create ${relative(projectDir, path)}: its translationKey "${key}" is that of ${ownerFile} already.\n` +
      (relative(contentDirectory, owner).split(sep)[0] === languageKey
        ? "Give the new one a translationKey of its own with --key, or a slug of its own with --slug."
        : `Give --key ${key} to make the new one the translation of ${ownerFile}, or give it a translationKey of its own with --key.`));
  }
  const fields = [
    ["title", valueOf(cleanTitle)],
    ["description", '""'],
    ...(kind === "post" ? [["datePublished", date]] : []),
    ["translationKey", valueOf(key)],
    ["draft", "true"]
  ];
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, `---\n${fields.map(([field, value]) => `${field}: ${value}`).join("\n")}\n---\n\n`, { flag: "wx" }).catch(error => {
    if (error.code !== "EEXIST") throw error;
    throw new BlyssError(`Cannot create ${relative(projectDir, path)}: the file exists already, and Blyss never replaces it.\n` +
      "Give the new one another title, or a slug of its own with --slug.");
  });
  return relative(projectDir, path);
}
