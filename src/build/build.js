import { cp, lstat, mkdir, readFile, readdir, rename, rm, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { loadConfig } from "../config.js";
import { BlyssError, BlyssErrors } from "../errors.js";
import { dateAdvice, isDate } from "./dates.js";
import { takeIgnoredOptions } from "./directives.js";
import { loadComponents } from "./components.js";
import { entriesOf, sourcesOf } from "./bibtex.js";
import { indexSources } from "./citations.js";
import { createMarkdownFiles, exportsSettingsOf, hasMarkdown, heroMarkdown, locateGraphs, renderGraph } from "./exports.js";
import { createFeeds } from "./feeds.js";
import { hostingFiles, hostingOf } from "./hosting.js";
import { withBasePath, withExternalLinks } from "./html.js";
import { createListRecords, parseTags, postsKey, tagKey, tagsKey, trailOf } from "./lists.js";
import { namedFiles } from "./files.js";
import { readFragments } from "./fragments.js";
import { listOrValue, readFrontMatter } from "./front-matter.js";
import { languagesOf } from "./languages.js";
import { citeWith, readWith } from "./markdown.js";
import { deletedOutputOf, isSystemFile, resolvePaths } from "./paths.js";
import { kindOf, renderRecord, withRecentPosts } from "./render.js";
import { assertSite, basePathOf, booksOf, isBookName, layoutOf, orderBooks, refuse } from "./settings.js";
import { isEmpty, licenceRequirement, licenceUrl, peopleOf, readPeople } from "./people.js";
import { arrangeRegions } from "./regions.js";
import { locateIndexes, renderIndex } from "./search.js";
import { renderSitemap } from "./sitemap.js";
import { assertSiteAdds, assertType, siteStatementsOf, statementsOf, vocabulariesOf } from "./statements.js";
import { arrangeBooks } from "./book.js";
import { assertMainNavigation, mainNavigationOf } from "./navigation.js";
import { indexTranslations } from "./translations.js";

// The sections of _content/<language>/ that hold published content, and the type of their content: the pages, the
// posts and the docs of the books, each book a directory of books/.
const sections = { pages: 'page', posts: 'post', books: 'book' };

async function findFiles(directory, extension) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await findFiles(path, extension));
    else if (entry.isFile() && extname(entry.name).toLowerCase() === extension && !isSystemFile(entry.name)) files.push(path);
  }
  return files;
}

function createLocator(config, publicDirectory) {
  const absoluteUrl = (pathname) =>
    new URL(pathname.replace(/^\//, ""), `${config.site.baseUrl.replace(/\/$/, "")}/`).href;
  // Pages are published as <urlParts>/index.html at a URL ending in "/"; a fileName publishes a file URL instead.
  return (urlParts, fileName = "") => {
    const url = `/${urlParts.join('/')}/${fileName}`.replace(/\/{2,}/g, '/');
    return { url, outputFile: join(publicDirectory, ...urlParts, fileName || 'index.html'), canonicalUrl: absoluteUrl(url) };
  };
}

// A front matter can hold a list or a group of fields, for the settings of a component. The fields that the pages
// show as they are, are texts.
function assertTexts(file, metadata, fields) {
  const field = fields.find(field => metadata[field] !== undefined && typeof metadata[field] !== "string");
  if (field === undefined) return;
  throw new BlyssError(`Cannot build ${file}: its ${field} holds a list or a group of fields, but it is a text.\n` +
    "Write the text on the line of the field.");
}

// The fields of the front matter of a page, a post or a doc, as MyST names them where it has them. author is MyST's
// other name of authors; dateModified, translationKey, draft, order, slug, type and statements are Blyss's own.
export const pageFields = ["title", "subtitle", "description", "date", "dateModified", "authors", "author", "tags", "translationKey", "draft",
  "order", "slug", "type", "affiliations", "license", "thumbnail", "statements"];

// A field that Blyss does not know changes nothing, such as a misspelt one or one that only MyST uses. As in MyST, the
// build goes on and warns of it.
function unknownFieldsOf(file, metadata) {
  return Object.keys(metadata).filter(field => !pageFields.includes(field)).map(field => ({ file,
    message: `Its field "${field}" is none that Blyss knows, so it changes nothing: the fields are ${pageFields.join(", ")}.` }));
}

// A field that Blyss knows but that changes nothing in this text: only the docs of a book have an order, and the
// index.md of a directory of pages or docs and pages/404.md have a URL of their own, whatever their slug.
function uselessFieldsOf({ order, slug }, type, isPage404) {
  return [
    !isEmpty(order) && type !== "book" && 'Its field "order" changes nothing: only the docs of a book have an order. Remove the field.',
    !isEmpty(slug) && (isPage404 ? 'Its field "slug" changes nothing: hosts expect this page at its own URL. Remove the field.'
      : 'Its field "slug" changes nothing: the URL of an index.md is that of its directory. Remove the field.')
  ].filter(Boolean);
}

// The authors of a page, a post or a doc: authors, or author, names one, as in "authors: Ada Lovelace", or a list names
// several, as in "authors: [Ada Lovelace, Grace Hopper]" or items that start with "- ", each a name, an id or a group of
// fields (see people.js). A name may hold a comma, as in "Doe, Jane", so a text is a single name. Without authors, the
// publisher of the website wrote a post or a doc (see json-ld.js).
function parseAuthors(file, frontMatter, site, warn) {
  const [author, authors] = ["author", "authors"].map(field => listOrValue(frontMatter, field)).map(value => (isEmpty(value) ? undefined : value));
  if (author !== undefined && authors !== undefined) {
    throw new BlyssError(`Cannot build ${file}: it names its authors twice, in authors and in author.\nName them all in authors, and remove author.`);
  }
  const value = authors ?? author;
  const fail = problem => new BlyssError(`Cannot build ${file}: ${problem}`);
  const people = readPeople({ authors: value, affiliations: listOrValue(frontMatter, "affiliations") }, { fail, warn, site }).authors;
  if (value !== undefined && !people.length) {
    throw fail('its authors name nobody.\nWrite a name, as in "authors: Ada Lovelace", or remove the field.');
  }
  return people;
}

// The URL of the licence of a text, or that of the website.
function parseLicence(file, { license }, site) {
  if (isEmpty(license)) return site.license;
  const url = licenceUrl(license);
  if (url) return url;
  throw new BlyssError(`Cannot build ${file}: its license ${JSON.stringify(license)} must be ${licenceRequirement}.`);
}

// The settings of site that the texts share: the authors and affiliations that they name by an id, and the licence of
// those without one of their own, and what they add to the JSON-LD (see statements.js).
function sharedOf({ site }, warn) {
  const fail = problem => new BlyssError(`Cannot use site.authors and site.affiliations: ${problem}`);
  const { license } = site;
  if (!isEmpty(license) && !licenceUrl(license)) throw refuse("site.license", license, licenceRequirement);
  const vocabularies = vocabulariesOf(site);
  assertType(site.publisher.type, vocabularies, "Cannot use site.publisher");
  return { people: peopleOf(site, { fail, warn }), license: licenceUrl(license), vocabularies, statements: siteStatementsOf(site, vocabularies) };
}

function assertDates(file, metadata) {
  for (const field of ["date", "dateModified"]) {
    const date = metadata[field];
    if (date === undefined || date === "") continue;
    if (!isDate(date)) throw new BlyssError(`Cannot build ${file}: its ${field} ${JSON.stringify(date)} is not a date.\n${dateAdvice}`);
  }
}

// The sources that every text of the website can cite: as in MyST, those of all the .bib files of its content, in any
// language. A key stands for one source: of two different ones, the last counts, and the author is warned.
async function readSources(projectDir, contentDirectory) {
  const files = (await findFiles(contentDirectory, ".bib")).sort();
  const read = await eachChecked(files, path => relative(projectDir, path), async path =>
    entriesOf(await readFile(path, "utf8"), relative(projectDir, path)));
  const warnings = [];
  const sources = sourcesOf(read, ({ key, file, line }, crossref) => warnings.push({ file,
    message: `Its entry "${key}" on line ${line} has the crossref "${crossref}", which no .bib file has: add that entry or correct the key.` }));
  const known = new Map();
  const contentOf = source => JSON.stringify(source, (name, value) => (["file", "line", "sharesDoi"].includes(name) ? undefined : value));
  for (const source of sources) {
    const other = known.get(source.key);
    if (other && contentOf(other) !== contentOf(source)) {
      warnings.push({ file: source.file, message: `Its entry "${source.key}" on line ${source.line} replaces another one with that key ` +
        `on line ${other.line} of ${other.file}: give each source a key of its own.` });
    }
    known.set(source.key, source);
  }
  return { sources: indexSources(sources), warnings };
}

// Runs work for each item and returns its results. The errors of Blyss that it throws for an item are gathered and
// thrown together, each with the file that it names, once every item has run: a website with several faulty files
// names them all at once. That file is the one of the item, unless the error has one of its own, as that of a
// template has (see applyTemplate in render.js). Any other error stops at once. Sequential work runs for one item
// after the other.
async function eachChecked(items, fileOf, work, { sequential = false } = {}) {
  const settled = [];
  if (!sequential) settled.push(...await Promise.allSettled(items.map(work)));
  else for (const item of items) settled.push(await work(item).then(value => ({ status: "fulfilled", value }), reason => ({ status: "rejected", reason })));
  const failed = settled.filter(result => result.status === "rejected").map(({ reason }) => reason);
  const unexpected = failed.find(error => !(error instanceof BlyssError));
  if (unexpected) throw unexpected;
  if (failed.length) {
    settled.forEach((result, index) => { if (result.status === "rejected") result.reason.file ??= fileOf(items[index]); });
    // An error of a template or of the configuration repeats for each page: it is reported once.
    const distinct = [...new Map(failed.flatMap(error => error.errors ?? [error]).map(error => [error.message, error])).values()];
    throw distinct.length === 1 ? distinct[0] : new BlyssErrors(distinct);
  }
  return settled.map(result => result.value);
}

// draft: true makes a page, a post or a doc a draft: the build leaves it out, as if its file did not exist, unless
// it builds the drafts as well, as blyss build --drafts does. A value other than true or false would publish a page
// that its author takes for a draft, so it stops the build.
function isDraft(file, metadata) {
  const { draft = "" } = metadata;
  if (draft === "true") return true;
  if (draft === "" || draft === "false") return false;
  throw new BlyssError(`Cannot build ${file}: its draft ${JSON.stringify(draft)} is neither true nor false.\n` +
    "Set draft to true to leave the page out of the build, or remove the field to publish it.");
}

// drafts tells whether the build includes the drafts. One that it leaves out is returned with the type "draft".
async function discoverContent(projectDir, config, contentDirectory, locate, drafts) {
  const found = await findFiles(contentDirectory, ".md").catch(error => {
    if (error.code !== "ENOENT") throw error;
    const directory = join(relative(projectDir, contentDirectory), sep);
    throw new BlyssError(`Cannot build without ${directory}: it holds the content of the website, in a directory for each language ` +
      `such as ${join(directory, config.site.defaultLanguage, sep)}.\nCreate it, or set directories.content to the directory of the content.`);
  });
  // Sorted paths make the output independent of the filesystem.
  const files = found.sort();
  return eachChecked(files, sourceFile => relative(projectDir, sourceFile), async sourceFile => {
    const file = relative(projectDir, sourceFile);
    const parts = relative(contentDirectory, sourceFile).split(sep);
    const [languageKey, section] = parts;
    // The content of each language lies in _content/<language>/, named by its key in site.languages.
    if (parts.length < 2 || !Object.hasOwn(config.site.languages, languageKey)) {
      const example = join(relative(projectDir, contentDirectory), config.site.defaultLanguage, sep);
      if (parts.length < 2) throw new BlyssError(`Cannot build ${file}: content lies in the directory of its language, such as ${example}.`);
      throw new BlyssError(`Cannot build ${file}: there is no language "${languageKey}" in site.languages.\n` +
        `Add the language to site.languages, or move the file to the directory of one of its languages, such as ${example}.`);
    }
    const languageConfig = config.site.languages[languageKey];
    const source = await readFile(sourceFile, "utf8");
    const frontMatter = readFrontMatter(source, file);
    const { metadata, markdown } = frontMatter;
    const filename = basename(sourceFile, '.md');
    // Files directly in _content/<language>/, such as footer.md, are fragments for templates (see fragments.js).
    // hero.md and overlay.md are none: they hold the hero and the overlay (see regions.js).
    if (parts.length === 2) {
      assertTexts(file, metadata, ["title"]);
      const type = ['hero', 'overlay'].includes(filename) ? 'region' : 'fragment';
      // The line of the file on which its Markdown starts, below its front matter, for the messages of fragments.js.
      const markdownLine = source.split("\n").length - markdown.split("\n").length + 1;
      return { sourceFile, languageKey, type, name: filename, metadata, markdown, markdownLine };
    }
    // Those directly in _content/<language>/components/ hold the texts of the components (see components.js).
    if (section === 'components') {
      if (parts.length === 3) return { sourceFile, languageKey, type: 'component', name: filename, metadata, markdown };
      throw new BlyssError(`Cannot build ${file}: the text of a component lies directly in ` +
        `${join(relative(projectDir, contentDirectory), languageKey, 'components')}.`);
    }
    const directory = (...names) => join(relative(projectDir, contentDirectory), languageKey, ...names, sep);
    if (!Object.hasOwn(sections, section)) {
      throw new BlyssError(`Cannot build ${file}: there is no content section "${section}".\n` +
        `Move the file into ${directory("pages")}, ${directory("posts")} or the directory of a book in ${directory("books")}` +
        (isBookName(section) ? `, or move ${directory(section)} into ${directory("books")} to make it a book.` : "."));
    }
    const type = sections[section];
    // The docs of a book lie in its directory of books/, which is named after the book.
    const book = type === 'book' ? parts[2] : undefined;
    if (type === 'book' && parts.length === 3) {
      throw new BlyssError(`Cannot build ${file}: a doc lies in the directory of its book.\n` +
        `Move the file into a directory of ${directory("books")}, such as ${directory("books", "guide")}, which names its book.`);
    }
    if (type === 'book' && !isBookName(book)) {
      throw new BlyssError(`Cannot build ${file}: "${book}" cannot be the name of a book.\nRename ${directory("books", book)}: ` +
        'the name of a book consists of lower-case Latin letters, digits and hyphens, such as "guide", since URLs use it as a directory.');
    }
    const nested = parts.slice(book ? 3 : 2, -1);
    const draft = isDraft(file, metadata);
    // Nothing else of a draft that is left out is checked: it may lack what a page needs. The translationKeys of the
    // pages that it would make tell that a link of mainNavigation to them is no mistake: its own, those of its tags,
    // and those of the lists, which a language of drafts only lacks.
    if (draft && !drafts) {
      let tags = [];
      try {
        tags = parseTags(listOrValue(frontMatter, "tags"), languageKey, file);
      } catch {
        // Tags that a page cannot have stop the build of the draft only.
      }
      return { sourceFile, type: 'draft', ...(book ? { book } : {}),
        translationKeys: [metadata.translationKey, postsKey, tagsKey, ...tags.map(tag => tagKey(tag.slug))] };
    }
    assertTexts(file, metadata, ["title", "subtitle", "description", "slug", "translationKey"]);
    assertDates(file, metadata);
    const tags = parseTags(listOrValue(frontMatter, "tags"), languageKey, file);
    const notices = new Set();
    const authors = parseAuthors(file, frontMatter, config.site.people, message => notices.add(message));
    const license = parseLicence(file, metadata, config.site);
    const types = [listOrValue(frontMatter, "type")].flat().filter(type => !isEmpty(type));
    metadata.type = types.length > 1 ? types : types[0];
    assertType(metadata.type, config.site.vocabularies, `Cannot build ${file}`);
    const statements = statementsOf(file, frontMatter, config.site.vocabularies);
    // pages/404.md becomes /<language>/404.html, the file name static hosts expect for "not found" pages.
    const isPage404 = type === 'page' && !nested.length && filename === '404';
    const isIndex = type !== 'post' && filename === 'index';
    uselessFieldsOf({ ...metadata, slug: isIndex || isPage404 ? metadata.slug : undefined }, type, isPage404).forEach(message => notices.add(message));
    if (isPage404) {
      // No list leads to a missing page, so its tags are only checked.
      return { sourceFile, languageKey, languageConfig, type, metadata, markdown, tags: [], statements, notices: [...notices], draft, notFound: true, ...locate([languageKey], '404.html') };
    }
    const slug = metadata.slug || filename;
    // Each of these names is one part of the URL and one directory of the output: with a "/" or as "..", it would
    // lead elsewhere, even out of the output directory, and "?" and "#" end the path of a URL.
    for (const part of [...nested, slug]) {
      if (/[/\\?#]/.test(part) || part === "." || part === "..") {
        throw new BlyssError(`Cannot build ${file}: "${part}" cannot be a part of its URL.\nA slug and the names of a file and ` +
          'of its directories contain no "/", "\\", "?" or "#" and are neither "." nor "..": set slug to a name such as "my-page".');
      }
    }
    // Like their files, pages, posts and docs are published under /<language>/pages/, /<language>/posts/ and the
    // directory of their book in /<language>/books/, such as /<language>/books/guide/; the index.md of a directory of
    // pages or docs at the URL of the directory, except the home page, pages/index.md, at /<language>/.
    const urlParts = [languageKey, section, ...(book ? [book] : []), ...nested, slug];
    if (isIndex) urlParts.pop();
    if (isIndex && type === 'page' && !nested.length) urlParts.pop();
    return { sourceFile, languageKey, languageConfig, type, ...(book ? { book } : {}),
      metadata, markdown, tags, authors, license, statements, notices: [...notices], draft, ...locate(urlParts) };
  });
}

// Content records precede generated ones, so the first owner of a URL is always a content file.
function assertUniqueUrls(projectDir, records) {
  const owners = new Map();
  for (const record of records) {
    const owner = owners.get(record.url);
    if (!owner) {
      owners.set(record.url, record);
      continue;
    }
    const ownerFile = relative(projectDir, owner.sourceFile);
    const other = record.sourceFile ? relative(projectDir, record.sourceFile) : `the generated page "${record.metadata.title}"`;
    throw new BlyssError(`Cannot build ${record.url}: ${ownerFile} and ${other} have the same URL.\nRename ${ownerFile} or give it a different slug.`);
  }
}

// A translationKey links a page to its translations, one page for each language. A second page of a language with
// the same key would appear twice in the language switcher and among the alternates.
function assertUniqueTranslations(projectDir, records) {
  const owners = new Map();
  const name = record => (record.sourceFile ? relative(projectDir, record.sourceFile) : `the generated page "${record.metadata.title}"`);
  for (const record of records) {
    const key = record.metadata.translationKey;
    if (!key) continue;
    const owner = owners.get(`${record.languageKey}/${key}`);
    if (owner) {
      throw new BlyssError(`Cannot build ${name(record)}: ${name(owner)} has the same translationKey "${key}" in the same language.\n` +
        "Give the page a translationKey of its own: only its translations in the other languages share it.");
    }
    owners.set(`${record.languageKey}/${key}`, record);
  }
}

// What reads the Markdown of the website: marked, unless markdown in blyss.config.js, or BLYSS_MARKDOWN, which a try
// sets without changing the file, names myst-parser, an experimental reader (see myst.js). Its packages are optional
// peer dependencies of Blyss, which a website installs itself.
async function readerOf(config) {
  const [setting, value] = process.env.BLYSS_MARKDOWN ? ["BLYSS_MARKDOWN", process.env.BLYSS_MARKDOWN] : ["markdown", config.markdown ?? "marked"];
  if (value === "marked") return undefined;
  if (value !== "myst") throw refuse(setting, value, '"marked", the default, or "myst", which reads with myst-parser');
  try {
    return (await import("./myst.js")).readMyst;
  } catch (error) {
    const { peerDependencies } = JSON.parse(await readFile(new URL("../../package.json", import.meta.url), "utf8"));
    const needed = ["markdown-it-dollarmath", "myst-parser"];
    const missing = error?.code === "ERR_MODULE_NOT_FOUND" && needed.find(name => error.message.includes(`'${name}'`));
    if (!missing) throw error;
    const packages = needed.map(name => `${name}@${peerDependencies[name]}`).join(" ");
    throw new BlyssError(`Cannot read Markdown with myst-parser: ${missing} is not installed.\nInstall its packages in the website with:\n` +
      `  npm install --save-exact ${packages}`, { cause: error });
  }
}

// A page whose URL lies below that of a file which the build writes, as a doc with the slug "feed.xml" would, needs the
// directory that is this file.
function assertFileUrls(files, records, nameOf) {
  const byUrl = new Map(files.map(file => [file.url, file]));
  for (const record of records) {
    for (let end = record.url.indexOf("/", 1); end !== -1; end = record.url.indexOf("/", end + 1)) {
      const file = byUrl.get(record.url.slice(0, end));
      if (!file) continue;
      throw new BlyssError(`Cannot build ${nameOf(record)}: its URL ${record.url} lies below ${file.name}.\n` +
        `Give it another slug, or set ${file.setting} to false in blyss.config.js.`);
    }
  }
}

// Reads, checks and renders the website without writing anything: what blyss build writes and blyss check checks.
// With drafts, it includes the pages, posts and docs that draft: true leaves out of every other build. The errors
// of the files are gathered (see eachChecked), those of the files of the content first: a page of a faulty website
// would show the faults of other files.
export async function prepare(projectDir, configPath = './blyss.config.js', { drafts = false, onFile } = {}) {
  // Options that an earlier build ignored, perhaps one that stopped, are not this build's.
  takeIgnoredOptions();
  const loaded = await loadConfig(projectDir, configPath);
  assertSite(loaded);
  const reader = await readerOf(loaded);
  // The whole build uses the checked languages, which have every label and a default language, the authors by their ids,
  // the URL of the licence, and the books in order.
  const configNotices = new Set();
  const shared = sharedOf(loaded, message => configNotices.add(message));
  const config = { ...loaded, site: { ...loaded.site, ...languagesOf(loaded), ...shared }, books: booksOf(loaded) };
  readWith(reader, config.site.languages);
  const paths = resolvePaths(projectDir, config);
  const { componentsDirectory, contentDirectory, publicDirectory, staticDirectory, templatesDirectory } = paths;
  const locate = createLocator(config, publicDirectory);
  const layout = layoutOf(config);
  const mainNavigation = mainNavigationOf(config);
  const basePath = basePathOf(config);
  const hosted = hostingFiles(hostingOf(config), config.site.defaultLanguage, basePath);
  // A file of a host in static/ would be replaced by the one that the build writes, or would replace it; a link, even
  // one to nothing, would let the build write where it leads.
  for (const name of Object.keys(hosted)) {
    if (await lstat(join(staticDirectory, name)).then(() => true, error => error.code === 'ENOENT' ? false : Promise.reject(error))) {
      throw new BlyssError(`Cannot build with ${join(relative(projectDir, staticDirectory), name)}: hosting makes the build write ${name} ` +
        'from blyss.config.js.\nDelete the file, or remove its host from hosting.');
    }
  }

  const readOptionalTemplate = name => readFile(join(templatesDirectory, name), 'utf8').catch(error => {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  });
  const readTemplate = async name => {
    const template = await readOptionalTemplate(name);
    if (template !== undefined) return template;
    throw new BlyssError(`Cannot build without ${join(relative(projectDir, templatesDirectory), name)}: ` +
      'a website needs the templates document.html, page.html and post.html.\nCreate the template, or set directories.templates to their directory.');
  };
  // home.html, book.html and list.html are optional: without them, home pages, docs and lists use page.html. So are
  // hero.html and overlay.html: without them, the website has no hero or no overlay.
  const [discovered, document, page, post, home, book, list, hero, overlay] = await Promise.all([
    discoverContent(projectDir, config, contentDirectory, locate, drafts),
    readTemplate('document.html'),
    readTemplate('page.html'),
    readTemplate('post.html'),
    readOptionalTemplate('home.html'),
    readOptionalTemplate('book.html'),
    readOptionalTemplate('list.html'),
    readOptionalTemplate('hero.html'),
    readOptionalTemplate('overlay.html')
  ]);
  const bibliography = await readSources(projectDir, contentDirectory);
  citeWith(bibliography.sources, config.site.languages);
  const content = discovered.filter(record => ['page', 'post', 'book'].includes(record.type));
  // The books are the directories of books/ with Markdown, drafts included, as blyss new finds them; books orders them.
  config.books = orderBooks(config.books, discovered.flatMap(record => record.book ?? []));
  // The files of the drafts that this build leaves out.
  const leftOut = discovered.filter(record => record.type === 'draft').map(record => relative(projectDir, record.sourceFile));
  const fragmentRecords = discovered.filter(record => record.type === 'fragment');
  const files = await namedFiles(projectDir, paths, onFile);
  // The image that stands for a text, by its URL on the website or elsewhere.
  await eachChecked(content, record => relative(projectDir, record.sourceFile), async record => {
    const { thumbnail } = record.metadata;
    if (isEmpty(thumbnail)) return;
    const { url, requirement } = await files.find(thumbnail, dirname(record.sourceFile));
    if (!url) throw new BlyssError(`Cannot build ${relative(projectDir, record.sourceFile)}: its thumbnail ${JSON.stringify(thumbnail)} must be ${requirement}.`);
    record.image = url;
  });
  const components = await loadComponents(projectDir, config, componentsDirectory, discovered.filter(record => record.type === 'component'), files);
  const fragments = await readFragments(projectDir, fragmentRecords, config.site.languages, components);
  // The file of a template in messages, such as templates/document.html.
  const templateFile = name => join(relative(projectDir, templatesDirectory), `${name}.html`);
  const regionRecords = discovered.filter(record => record.type === 'region');
  const regions = await arrangeRegions(projectDir, config, { hero, overlay }, templateFile, [...regionRecords, ...fragmentRecords], components);
  const books = arrangeBooks(projectDir, contentDirectory, content, leftOut);
  const records = [...content, ...createListRecords(config, content, locate)];
  assertUniqueUrls(projectDir, records);
  assertUniqueTranslations(projectDir, records);
  // What stands in static/ in the place of a file that the build writes: that file, or anything but a directory in the
  // place of one above it. A link is none, as static/ is copied with its links, and the build would write where it leads.
  const inStatic = async file => {
    const names = file.split(sep);
    for (let count = 1; count <= names.length; count++) {
      const path = join(...names.slice(0, count));
      const found = await lstat(join(staticDirectory, path)).catch(error => {
        if (["ENOENT", "ENOTDIR"].includes(error.code)) return undefined;
        throw error;
      });
      if (!found) return undefined;
      if (count === names.length || !found.isDirectory()) return { path, isFile: found.isFile() };
    }
  };
  const graphs = locateGraphs(config, records, locate);
  const indexes = locateIndexes(config, records, locate);
  const exported = { ...exportsSettingsOf(config), graphs };
  const feeds = createFeeds(config, records, locate, books.starts);
  // The hero belongs to a page only if document.html shows it.
  const heroOf = record => (document.includes("{{hero}}")
    ? heroMarkdown(regions.of(kindOf(record), record.languageKey).hero, fragments.markdownOf(record.languageKey), components.names) : "");
  const markdownFiles = createMarkdownFiles(config, content, {
    locate, booksOf: books.sequences, heroOf, names: components.names, graphs, ownLlms: Boolean(await inStatic("llms.txt"))
  });
  const generated = [
    ...feeds.map(feed => ({ ...feed, text: feed.xml, name: `the feed ${feed.url}`, setting: "feeds.enabled" })),
    ...markdownFiles.map(file => ({ ...file, name: `the file ${file.url}`, setting: "exports.markdown" })),
    ...graphs.map(graph => ({ ...graph, name: `the file ${graph.url}`, setting: "exports.graph" })),
    ...indexes.map(index => ({ ...index, name: `the file ${index.url}`, setting: "search" }))
  ];
  assertFileUrls(generated, records, record => (record.sourceFile ? relative(projectDir, record.sourceFile) : record.url));
  // As with the files of the hosts, such a file in static/ would replace the one that the build writes, or be replaced
  // by it. A page may replace a file, but no link, which would lead to another one.
  for (const { outputFile, name, setting } of [...generated, ...records.map(({ url, outputFile }) => ({ outputFile, name: `the page ${url}` }))]) {
    const file = relative(publicDirectory, outputFile);
    const taken = await inStatic(file);
    if (!taken || (!setting && taken.path === file && taken.isFile)) continue;
    const reason = taken.path !== file ? " into a directory of that name.\nRename or delete it."
      : setting ? `.\nDelete the file, or set ${setting} to false in blyss.config.js.` : " there.\nRename or delete it.";
    throw new BlyssError(`Cannot build with ${join(relative(projectDir, staticDirectory), taken.path)}: the build writes ${name}${reason}`);
  }
  const templates = { document, page, post, home, book, list };
  const translationIndex = indexTranslations(records, config.site.languages);
  assertMainNavigation(mainNavigation, translationIndex, discovered.filter(record => record.type === 'draft').flatMap(record => record.translationKeys));

  // Every page is rendered before anything is written, so that a block with settings that its component refuses, or
  // a template with a placeholder that it lacks, stops the build in time.
  const fileOf = record => record.sourceFile && relative(projectDir, record.sourceFile);
  const jsonLdOf = new Map();
  const textOfPage = new Map();
  const pages = await eachChecked(records, fileOf, async record => {
    // The components of the page, of its fragments and of its regions count their ids together.
    const placeholders = components.placeholders(record.languageKey);
    const html = await renderRecord({
      record, file: fileOf(record), templates, templateFile, translationIndex, site: config.site, records: content, layout, regions, basePath,
      mainNavigation,
      feeds,
      exported,
      onJsonLd: jsonLd => jsonLdOf.set(record, jsonLd),
      searchIndex: indexes.filter(index => index.languageKey === record.languageKey).map(index => `${basePath}${index.url}`).join(),
      onText: text => textOfPage.set(record, { record, ...text }),
      bookStarts: books.starts(record.languageKey, config.books),
      fragments: fragments.valuesOf(record.languageKey, withRecentPosts(placeholders, record, content)),
      components,
      placeholders,
      book: books.placeholders(record),
      trail: record.type === 'book' ? books.trail(record) : trailOf(record)
    });
    return { record, html: withBasePath(withExternalLinks(html, config.site.baseUrl), basePath) };
  }, { sequential: true });
  // The home pages have the statements of the website, so that they are also about nodes that only other pages describe.
  const { statements } = config.site;
  for (const record of records.filter(record => kindOf(record) !== "home")) assertSiteAdds(jsonLdOf.get(record)["@graph"], statements);
  for (const file of generated.filter(file => file.setting === "exports.graph")) {
    const own = records.filter(record => record.languageKey === file.languageKey && !record.notFound).map(record => jsonLdOf.get(record));
    file.text = renderGraph([...own, { "@graph": statements }]);
  }
  for (const file of generated.filter(file => file.setting === "search")) {
    file.text = renderIndex(content.filter(record => record.languageKey === file.languageKey && hasMarkdown(record)).map(record => textOfPage.get(record)), basePath);
  }
  const configFile = relative(projectDir, resolve(projectDir, configPath));
  const ignored = [...[...configNotices].map(message => ({ file: configFile, message })),
    ...content.flatMap(record => [...unknownFieldsOf(fileOf(record), record.metadata), ...record.notices.map(message => ({ file: fileOf(record), message }))]),
    ...takeIgnoredOptions(), ...files.warnings,
    ...bibliography.warnings];
  return { config, content, records, pages, leftOut, ignored, components, files, translationIndex, publicDirectory,
    staticDirectory, hosted, feeds, generated };
}

// With drafts, the build includes the pages, posts and docs that draft: true leaves out of every other build. onFile
// learns of the files that its texts name (see files.js).
export async function build(projectDir, configPath = './blyss.config.js', { drafts = false, onFile } = {}) {
  // Content is read, validated and rendered before the previous output is deleted.
  const { config, records, pages, leftOut, ignored, components, files, translationIndex, publicDirectory, staticDirectory, hosted, generated } =
    await prepare(projectDir, configPath, { drafts, onFile });

  // Without a static directory, there are no files to copy.
  const hasStatic = await stat(staticDirectory).then(info => info.isDirectory(), error => {
    if (error.code === 'ENOENT') return false;
    throw error;
  });

  // Another program may add a file to the output while it is deleted, as Finder does with .DS_Store through the
  // mount of a container. The output is therefore moved aside at once, and deleted there; rm tries again meanwhile.
  const remove = path => rm(path, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }).catch(error => {
    if (error.code !== 'ENOTEMPTY') throw error;
    throw new BlyssError(`${relative(projectDir, path) || '.'} could not be deleted: another program keeps writing into ` +
      `${relative(projectDir, error.path) || '.'}. Stop it, or let it write elsewhere, and build again.`);
  });
  const deleted = deletedOutputOf(publicDirectory);
  await remove(deleted);
  // An output that cannot be moved is deleted where it is, as before.
  await rename(publicDirectory, deleted).then(() => remove(deleted), error => error.code === 'ENOENT' || remove(publicDirectory));
  await mkdir(publicDirectory, { recursive: true });
  if (hasStatic) await cp(staticDirectory, publicDirectory, { recursive: true, force: true, filter: file => !isSystemFile(file) });
  await components.publish(publicDirectory);
  await files.publish(publicDirectory);

  for (const { record, html } of pages) {
    await mkdir(join(record.outputFile, '..'), { recursive: true });
    await writeFile(record.outputFile, html, 'utf8');
    console.log(`Built ${record.url}${record.draft ? ' (draft)' : ''}`);
    // Hosts look for a single /404.html, so the default language's 404 page is published there as well.
    if (record.notFound && record.languageKey === config.site.defaultLanguage) {
      await writeFile(join(publicDirectory, '404.html'), html, 'utf8');
      console.log('Built /404.html');
    }
  }
  const sitemapRecords = records.filter(record => !record.notFound);
  await writeFile(join(publicDirectory, 'sitemap.xml'), renderSitemap(sitemapRecords, translationIndex, config.site.defaultLanguage), 'utf8');
  console.log('Built /sitemap.xml');
  for (const { url, outputFile, text } of generated) {
    await mkdir(join(outputFile, '..'), { recursive: true });
    await writeFile(outputFile, text, 'utf8');
    console.log(`Built ${url}`);
  }
  for (const [name, text] of Object.entries(hosted)) {
    await writeFile(join(publicDirectory, name), text, 'utf8');
    console.log(`Built /${name}`);
  }
  for (const file of leftOut) console.log(`Left out the draft ${file}`);
  for (const { file, message } of ignored) console.log(`Warning: ${file}: ${message}`);

  const built = records.filter(record => record.draft).length;
  console.log(`Blyss built ${records.length} localized page(s)${built ? `, including ${built} draft(s)` : ''}.`);
}
