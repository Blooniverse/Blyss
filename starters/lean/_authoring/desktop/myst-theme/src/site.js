import { labelsOf, nameOfLanguage } from "./labels.js";
import { encodePath, slugify } from "./html.js";

const listOf = value => [value ?? []].flat().map(String);
const withSlashes = path => `/${path.split("/").filter(Boolean).join("/")}/`.replace("//", "/");

// The theme gives each page an address that ends in a slash. With languages, it starts at the folder of the language:
// _content/en/guide/start.md becomes /en/guide/start/, whatever lies above.
function addressOf({ slug, location, isIndex }, language) {
  const places = location.replace(/\.\w+$/, "").split("/").filter(Boolean);
  const slugs = slug.split(".");
  // Myst keeps only the letters from A to Z: of a name without any, such as 概要.md, nothing or a number is left, so that
  // part comes from the name of the file or the folder.
  const fromSlug = slugs.map((part, index) => (/^(?:-\d+)?$/.test(part) ? slugify(places[places.length - slugs.length + index] ?? "") || part : part)).join(".").replace(/(?:^|\.)index$/, "").split(".");
  if (!language) return isIndex ? "/" : withSlashes(fromSlug.join("/"));
  // Myst calls the first page "index" wherever it lies, so its folder comes from its file.
  const parts = isIndex ? places.filter((part, index) => index < places.length - 1 || !/^(?:index|readme)$/i.test(part)).map(part => slugify(part) || part) : fromSlug;
  const at = parts.findIndex(part => part.toLowerCase() === language.toLowerCase());
  return withSlashes([language, ...parts.slice(at + 1)].join("/"));
}

// The fields of Blyss that Myst leaves out of the front matter come from the plugin (see plugin/blyss.mjs); without
// it, a page can have them below "site".
function extrasOf({ frontmatter = {}, mdast }) {
  const node = mdast?.children?.find(child => child.type === "blyssFrontMatter")
    ?? mdast?.children?.flatMap(child => child.children ?? []).find(child => child.type === "blyssFrontMatter");
  return { ...frontmatter.site, ...node?.fields };
}

// As in Blyss, a value other than true or false stops the build: it would publish a page that its author takes for a draft.
export function isDraft(content) {
  const draft = String(extrasOf(content).draft ?? "").toLowerCase();
  if (["", "true", "false"].includes(draft)) return draft === "true";
  throw new Error(`Cannot build ${content.location}: its draft ${JSON.stringify(draft)} is neither true nor false.\n` +
    "Write draft: true in a line of its own to leave the page out, or remove the field to publish it.");
}

// The files that drafts alone use, such as their images and their sources in Markdown: they stay unpublished as well.
export function filesOfDrafts({ config, contents, files }) {
  const drafts = [...contents.values()].filter(content => content && isDraft(content)).map(content => JSON.stringify(content));
  if (!drafts.length) return new Set();
  // The config lists every page with its image, so only the rest of it counts.
  const settings = { ...config, projects: config.projects?.map(project => ({ ...project, pages: undefined, hiddenPages: undefined })) };
  const published = [settings, ...[...contents.values()].filter(content => content && !isDraft(content))].map(content => JSON.stringify(content));
  return new Set(files.filter(file => drafts.some(text => text.includes(JSON.stringify(file))) && !published.some(text => text.includes(JSON.stringify(file)))));
}

// The website as the theme needs it, from what the content server of Myst has: its config, its pages as syntax trees,
// its cross-references and its search index.
export async function loadSite(server) {
  const load = async (path, fallback) => {
    const response = await fetch(`${server}${encodePath(path)}`);
    if (response.ok) return response.json();
    if (fallback !== undefined) return fallback;
    throw new Error(`The content server of Myst has no ${path} (${response.status}).`);
  };
  const config = await load("/config.json");
  const [files, xref, search] = await Promise.all([load("/public.json", []), load("/myst.xref.json", { references: [] }), load("/myst.search.json", { records: [] })]);
  const project = config.projects?.[0];
  if (!project) throw new Error("Myst has no project to show: add one to myst.yml.");
  const entries = [{ slug: project.index, title: project.title, level: 1, isIndex: true }, ...project.pages];
  // Hidden pages are in no navigation, but have an address.
  const hidden = (project.hiddenPages ?? []).map(page => ({ ...page, hidden: true }));
  const contents = new Map();
  const slugs = [...entries, ...hidden].map(entry => entry.slug).filter(Boolean);
  for (let start = 0; start < slugs.length; start += 16) {
    await Promise.all(slugs.slice(start, start + 16).map(async slug => contents.set(slug, await load(`/content/${slug}.json`, null))));
  }
  return { config, project, entries: [...entries, ...hidden], contents, files, xref, search };
}

// Arranges the pages by language, address, translation, tag and date. warn gets what the author should know.
export function arrangeSite({ config, project, entries, contents, search }, warn, withDrafts = false) {
  const options = config.options ?? {};
  const languages = listOf(options.languages).flatMap(value => value.split(",")).map(value => value.trim()).filter(Boolean);
  for (const key of languages.length ? languages : [options.language ?? "en"]) {
    try {
      Intl.getCanonicalLocales(key);
    } catch {
      throw new Error(`The language ${JSON.stringify(key)} is none: use a code such as "en" or "de-CH".`);
    }
  }
  if (languages.length && !options.folders) warn('The option "languages" needs "folders: true", or pages of the same name get addresses such as /en/start-1/.');
  const defaultLanguage = languages[0] ?? options.language ?? "en";
  let origin = "";
  if (options.url) {
    try {
      const { origin: found, protocol } = new URL(options.url);
      if (!/^https?:$/.test(protocol)) throw new Error("no web address");
      origin = found;
    } catch {
      throw new Error(`The option "url" is ${JSON.stringify(options.url)}, which is no address such as "https://example.com".`);
    }
  } else warn('Without the option "url", the website has no sitemap, feeds, JSON-LD or canonical links.');

  const languageIn = location => location.split("/").map(part => languages.find(key => key.toLowerCase() === part.toLowerCase())).find(Boolean);
  // The pages with their languages and the addresses of their files. As in Blyss, pages/index.md of a language is its home
  // page, unless an index.md in the folder of the language is.
  const located = new Map();
  for (const { slug } of entries) {
    const content = contents.get(slug);
    if (!content || (!withDrafts && isDraft(content))) continue;
    const { location = "" } = content;
    const { lang } = extrasOf(content);
    const language = languages.length ? languages.find(key => key === lang) ?? languageIn(location) ?? defaultLanguage : defaultLanguage;
    located.set(slug, { language, url: addressOf({ slug, location, isIndex: slug === project.index }, languages.length ? language : "") });
  }
  const urls = new Set([...located.values()].map(({ url }) => url));
  for (const [slug, place] of located) {
    const home = `/${place.language}/`;
    const isStart = /(?:^|\/)pages\/(?:index|readme)\.\w+$/i.test(contents.get(slug).location ?? "");
    if (languages.length && isStart && place.url === `${home}pages/` && !urls.has(home)) place.url = home;
  }

  const pages = [];
  const byAddress = new Map();
  for (const entry of entries.filter(({ slug }) => slug !== undefined && slug !== null)) {
    const content = contents.get(entry.slug);
    if (!content) {
      warn(`Myst has no address for the page "${entry.title}", so it is left out: give its file a name with a letter from A to Z, such as overview-概要.md. A leading number does not count.`);
      continue;
    }
    const { location = "", frontmatter = {} } = content;
    if (!withDrafts && isDraft(content)) continue;
    const extras = extrasOf(content);
    const { language, url: wanted } = located.get(entry.slug);
    let url = wanted;
    for (let number = 2; byAddress.has(url); number++) url = wanted === "/" ? `/page-${number}/` : `${wanted.slice(0, -1)}-${number}/`;
    if (url !== wanted) warn(`${location} and ${byAddress.get(wanted).location} share the address ${wanted}; the former gets ${url}.`);
    const page = {
      url, language, labels: labelsOf(language), slug: entry.slug, location, content, hidden: entry.hidden,
      // The start page of the folder itself is none, but a post can have a folder of its own.
      kind: /(?:^|\/)posts\/./.test(location) && !/(?:^|\/)posts\/(?:index|readme)\.\w+$/i.test(location) ? "post" : "book",
      // Myst knows the page of the project by the title of the project in its navigation.
      title: frontmatter.title ?? entry.title ?? entry.slug, shortTitle: entry.short_title ?? frontmatter.short_title,
      description: frontmatter.description, subtitle: frontmatter.subtitle,
      date: frontmatter.date, dateModified: extras.dateModified, authors: frontmatter.authors ?? [], affiliations: frontmatter.affiliations ?? [],
      license: frontmatter.license?.content ?? frontmatter.license, thumbnail: frontmatter.thumbnail,
      tags: [...new Map((frontmatter.tags ?? []).map(name => [slugify(String(name)), String(name)])).entries()].filter(([slug]) => slug).map(([slug, name]) => ({ slug, name })),
      // Without a key, a page translates the one at the same path in the other language.
      translationKey: extras.translationKey ?? `path:${languages.length ? url.slice(language.length + 2) : url}`
    };
    byAddress.set(url, page);
    pages.push(page);
  }

  const bySlug = new Map(pages.map(page => [page.slug, page]));
  // Myst names a page by its own address, such as /content/en/guide/start, in links, references and the search index.
  const byMystUrl = new Map(pages.flatMap(page => {
    const own = `/${page.slug.replace(/\.index$/, "").replaceAll(".", "/")}`;
    return page.slug === project.index ? [["/", page], [own, page], ["", page]] : [[own, page]];
  }));
  const translations = new Map();
  for (const page of pages) translations.set(page.translationKey, [...translations.get(page.translationKey) ?? [], page]);

  return {
    title: config.title ?? project.title ?? "Website", description: config.description ?? project.description, options, origin, languages, defaultLanguage,
    nav: config.nav ?? [], footer: config.parts?.footer?.mdast ?? project.parts?.footer?.mdast, entries, pages, bySlug, byMystUrl, byAddress, translations, search,
    allLanguages: languages.length ? languages.filter(key => pages.some(page => page.language === key)) : [defaultLanguage],
    nameOf: nameOfLanguage,
    prefixOf: language => (languages.length ? `/${language}/` : "/")
  };
}

const timeOf = page => Date.parse(page.date ?? page.dateModified ?? "") || -Infinity;
// The newest first, the undated last, and those of a day by their address, so that two builds are the same.
export const newestFirst = pages => [...pages].sort((left, right) => (timeOf(right) > timeOf(left) ? 1 : timeOf(right) < timeOf(left) ? -1 : 0) || (left.url < right.url ? -1 : 1));

// What the lists, the feeds and the tags of a language show: a page that the table of contents hides has an address alone.
export const listable = (site, language) => site.pages.filter(page => page.language === language && !page.hidden);

// The tags of a language from A to Z, each with its texts and the spelling of the newest. Unless the option
// tag_order is "author", it puts those of each page in the same order, for its details, its card, the feed, the JSON-LD
// and the search.
export function tagsOf(site, language) {
  const tags = new Map();
  for (const page of newestFirst(listable(site, language))) {
    for (const { slug, name } of page.tags) {
      if (!tags.has(slug)) tags.set(slug, { slug, name, url: `${site.prefixOf(language)}tags/${slug}/`, pages: [] });
      tags.get(slug).pages.push(page);
    }
  }
  const sorted = [...tags.values()].sort((left, right) => left.name.localeCompare(right.name, language));
  if (site.options.tag_order === "author") return sorted;
  const places = new Map(sorted.map(({ slug }, index) => [slug, index]));
  const placeOf = ({ slug }) => places.get(slug) ?? places.size;
  for (const page of site.pages.filter(page => page.language === language)) page.tags.sort((left, right) => placeOf(left) - placeOf(right));
  return sorted;
}

// The navigation of a language as a tree, in the order of the table of contents of Myst. Posts are in their own list.
// A heading without a page stays if a page of the language follows below it; that of the folder of the language goes.
export function navigationOf(site, language) {
  const shown = [];
  const open = [];
  for (const entry of site.entries.filter(({ hidden }) => !hidden)) {
    while (open.length && open.at(-1).level >= entry.level) open.pop();
    const page = site.bySlug.get(entry.slug);
    if (!page) {
      if (!entry.slug) open.push({ level: entry.level, title: entry.title, url: entry.url });
      if (entry.url) shown.push({ title: entry.title, url: entry.url, depth: open.length - 1, path: [...open] });
      continue;
    }
    open.push({ level: entry.level, title: page.shortTitle ?? page.title, url: page.url, page });
    if (page.language === language && page.kind !== "post") shown.push({ path: [...open], page });
  }
  const root = { children: [] };
  for (const { path } of shown) {
    let parent = root;
    for (const step of path.filter(({ title, page }) => (page ? page.language === language && page.kind !== "post"
      : !site.languages.some(key => [key, nameOfLanguage(key)].some(name => name.toLowerCase() === String(title).toLowerCase()))))) {
      let item = parent.children.find(child => child.step === step);
      if (!item) parent.children.push(item = { step, title: step.title, url: step.url, page: step.page, children: [] });
      parent = item;
    }
  }
  return root.children;
}

export const flatten = items => items.flatMap(item => [item, ...flatten(item.children)]);
