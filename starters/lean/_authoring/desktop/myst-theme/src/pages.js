import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { renderFeed, renderSitemap } from "./feeds.js";
import { attributes, encodePath, escapeHtml, textOfHtml, timeOf, withBasePath } from "./html.js";
import { createJsonLd, renderJsonLd } from "./json-ld.js";
import { labelsOf } from "./labels.js";
import { createLists, renderRecentPosts } from "./lists.js";
import { arrangeSite, flatten, navigationOf } from "./site.js";
import { createRenderer } from "./tree.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

// What the browser loads of the theme, below /blyss-theme/: not the templates and the modules that fill them.
export function themeFiles() {
  const files = new Map();
  for (const [folder, place, wanted] of [["assets", "", /./], ["components", "components/", /^(?!_).*(?<!\.data)\.(?:js|css)$/]]) {
    for (const entry of readdirSync(join(root, folder), { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || entry.name.startsWith(".")) continue;
      const path = join(entry.parentPath, entry.name).slice(join(root, folder).length + 1).replaceAll("\\", "/");
      if (wanted.test(path)) files.set(`/blyss-theme/${place}${path}`, readFileSync(join(root, folder, path)));
    }
  }
  return files;
}

// Every file of the website but those of its authors and of the theme, by its address: pages end in a slash.
export function createPages(loaded, { basePath = "", warn = () => {}, script = "", withDrafts = false } = {}) {
  const site = { ...arrangeSite(loaded, warn, withDrafts), basePath };
  const files = new Map();
  const { origin, options } = site;
  const urlOf = url => encodeURI(`${origin}${basePath}${url}`);
  const known = new Set(loaded.files);
  const unknown = new Map(); // the links to what is no page of the authors, with the place of one
  const fileOf = url => (known.has(url) ? encodePath(url) : url);

  // An address of Myst, such as /content/en/start#first, or one of this website becomes one of this website.
  const addressOf = (url = "", page, { file } = {}) => {
    if (!url.startsWith("/") || url.startsWith("//") || file || known.has(url)) return fileOf(url);
    const [, path, rest] = /^([^?#]*)(.*)$/.exec(url);
    const target = site.byMystUrl.get(path) ?? site.byMystUrl.get(path.replace(/(?<=.)\/$/, "")) ?? site.byAddress.get(path.endsWith("/") ? path : `${path}/`);
    if (target) return `${target.url}${rest}`;
    if (page) unknown.set(url, page.location);
    return url;
  };

  const byLanguage = new Map(site.allLanguages.map(language => [language, { ...createLists(site, language), navigation: navigationOf(site, language) }]));
  const lists = [...byLanguage.values()].flatMap(entry => entry.lists).filter(list => {
    if (!site.byAddress.has(list.url)) return true;
    warn(`${site.byAddress.get(list.url).location} has the address ${list.url} of a list of the theme, which gives way.`);
    return false;
  });
  const listed = new Set(lists.map(list => list.url));
  const everyPage = [...site.pages, ...lists];
  const translations = new Map();
  for (const page of everyPage) translations.set(page.translationKey, [...translations.get(page.translationKey) ?? [], page]);
  const translationsOf = page => [...new Map((translations.get(page.translationKey) ?? []).filter(other => other.language !== page.language).map(other => [other.language, other])).values()];
  const alternatesOf = page => {
    const group = [page, ...translationsOf(page)].sort((left, right) => site.languages.indexOf(left.language) - site.languages.indexOf(right.language));
    if (group.length < 2) return [];
    const byDefault = group.find(item => item.language === site.defaultLanguage);
    return [...group.map(item => ({ hreflang: item.language, url: item.url })), ...(byDefault ? [{ hreflang: "x-default", url: byDefault.url }] : [])];
  };
  // No page of the authors can take this address.
  const searchIndexOf = language => `/blyss-theme/search/${language}.json`;
  const homeOf = language => (site.byAddress.has(site.prefixOf(language)) ? site.prefixOf(language) : flatten(byLanguage.get(language)?.navigation ?? []).find(item => item.url)?.url
    ?? site.pages.find(page => page.language === language)?.url ?? "/");

  function renderMainNavigation(page) {
    const link = (url, title) => {
      const href = addressOf(url);
      const current = href === page.url ? "page" : href !== site.prefixOf(page.language) && href !== "/" && page.url.startsWith(href) ? "true" : undefined;
      return `<a${attributes({ href, "aria-current": current })}>${escapeHtml(title)}</a>`;
    };
    // A link to a page of another language belongs to the top bar of that language.
    const isForeign = ({ url = "" }) => {
      const target = site.byAddress.get(addressOf(url));
      return Boolean(target && target.language !== page.language);
    };
    const items = site.nav.filter(item => !isForeign(item)).flatMap(item => {
      if (!item.children?.length) return item.url ? [`<li>${link(item.url, item.title)}</li>`] : [];
      const children = item.children.filter(child => child.url && !isForeign(child));
      return children.length ? [`<li><details><summary>${escapeHtml(item.title)}</summary>\n<ul>\n${children.map(child => `<li>${link(child.url, child.title)}</li>`).join("\n")}\n</ul></details></li>`] : [];
    });
    for (const [folder, label] of [["posts", page.labels.posts], ["tags", page.labels.tags]]) {
      const url = `${site.prefixOf(page.language)}${folder}/`;
      if (listed.has(url)) items.push(`<li>${link(url, label)}</li>`);
    }
    return items.length ? `<nav aria-label="${escapeHtml(page.labels.mainNavigation)}">\n<ul>\n${items.join("\n")}\n</ul>\n</nav>` : "";
  }

  // Where a page has no translation, the switcher leads to the start of the other language.
  function renderSwitcher(page) {
    if (site.allLanguages.length < 2) return "";
    return `<nav aria-label="${escapeHtml(page.labels.language)}">\n<ul>\n${site.allLanguages.map(language => {
      const target = language === page.language ? page.url : translationsOf(page).find(other => other.language === language)?.url ?? homeOf(language);
      return `<li><a${attributes({ href: target, hreflang: language, lang: language, "aria-current": language === page.language ? "true" : undefined })}>${escapeHtml(site.nameOf(language))}</a></li>`;
    }).join("\n")}\n</ul>\n</nav>`;
  }

  function renderNavigation(page) {
    if (options.hide_toc) return "";
    const show = items => `<ul>\n${items.map(item => `<li>${item.url ? `<a${attributes({ href: addressOf(item.url), "aria-current": item.url === page.url ? "page" : undefined })}>${escapeHtml(item.title)}</a>`
      : `<span class="section">${escapeHtml(item.title)}</span>`}${item.children.length ? `\n${show(item.children)}` : ""}</li>`).join("\n")}\n</ul>`;
    const { navigation } = byLanguage.get(page.language);
    return navigation.length ? `<nav aria-label="${escapeHtml(page.labels.book)}">\n${show(navigation)}\n</nav>\n` : "";
  }

  function renderPager(page) {
    const sequence = flatten(byLanguage.get(page.language).navigation).filter(item => item.page);
    const at = sequence.findIndex(item => item.page === page);
    if (at === -1) return "";
    const links = [[sequence[at - 1], "prev", page.labels.previous], [sequence[at + 1], "next", page.labels.next]].filter(([item]) => item)
      .map(([item, rel, label]) => `<li><a href="${escapeHtml(item.url)}" rel="${rel}">${escapeHtml(label)}: ${escapeHtml(item.title)}</a></li>`);
    return links.length ? `<nav aria-label="${escapeHtml(page.labels.pagination)}">\n<ul>\n${links.join("\n")}\n</ul>\n</nav>\n` : "";
  }

  function trailOf(page) {
    if (page.trail) return page.trail;
    if (page.kind === "post") {
      const url = `${site.prefixOf(page.language)}posts/`;
      return [...(listed.has(url) ? [{ title: page.labels.posts, url }] : []), page];
    }
    const find = (items, path) => {
      for (const item of items) {
        const found = item.page === page ? [...path, item] : find(item.children, [...path, item]);
        if (found) return found;
      }
      return undefined;
    };
    // A heading of the navigation without a page, or with that of another website, is no place above this one.
    return find(byLanguage.get(page.language)?.navigation ?? [], [])?.filter(item => item.page) ?? [page];
  }

  function renderOutline(headings, label) {
    if (options.hide_outline) return "";
    const items = [];
    for (const { depth, id, html, backMatter } of headings.filter(heading => heading.depth === 2 || heading.depth === 3)) {
      const link = `<a href="#${escapeHtml(id)}">${html}</a>`;
      if (depth === 3 && items.length) items.at(-1).children.push(link);
      else items.push({ link, backMatter, children: [] });
    }
    if (!items.length) return "";
    return `<nav aria-label="${escapeHtml(label)}">\n<p>${escapeHtml(label)}</p>\n<ul>\n${items.map(({ link, backMatter, children }) => `<li${backMatter ? ' class="back-matter"' : ""}>${link}${
      children.length ? `\n<ul>\n${children.map(child => `<li>${child}</li>`).join("\n")}\n</ul>\n` : ""}</li>`).join("\n")}\n</ul>\n</nav>\n`;
  }

  function renderDetails(page, tags) {
    const { labels } = page;
    const dates = [page.date && timeOf(page.date), page.dateModified && page.dateModified !== page.date && `(${escapeHtml(labels.updated)} ${timeOf(page.dateModified)})`].filter(Boolean).join(" ");
    const parts = [dates && `<p>${dates}</p>`, page.authors.length && `<p class="author">${escapeHtml(page.authors.map(({ name }) => name).join(", "))}</p>`,
      tags.length && `<p>${escapeHtml(labels.tags)}: ${tags.map(tag => `<a href="${escapeHtml(tag.url)}" rel="tag">${escapeHtml(tag.name)}</a>`).join(", ")}</p>`].filter(Boolean);
    return parts.length ? `<details class="page-details">\n<summary>${escapeHtml(labels.details)}${page.date ? ` · ${timeOf(page.date)}` : ""}</summary>\n<div>\n${parts.join("\n")}\n</div>\n</details>\n` : "";
  }

  // The footer of the authors is the same on every page, in the words of its language.
  const footers = new Map();
  function renderFooter(page) {
    if (!footers.has(page.language)) {
      const own = { ...page, location: "the footer", content: { mdast: site.footer } };
      footers.set(page.language, site.footer ? createRenderer({ page: own, prefix: "footer-", link: (url, how) => addressOf(url, own, how), warn }).page()
        : `<p>© ${escapeHtml(options.publisher ?? site.title)} · ${escapeHtml(page.labels.builtWith)} <a href="https://mystmd.org">Myst</a></p>`);
    }
    return `<footer>\n<div class="footer-sections">\n<div>\n${footers.get(page.language)}</div>\n</div>\n</footer>`;
  }

  function renderPage(page, content, { head = [], jsonLd } = {}) {
    const { labels, language } = page;
    const hasSearch = !options.hide_search && byLanguage.has(language) && loaded.search.records?.length;
    const title = page.title === site.title ? site.title : `${page.title} – ${site.title}`;
    const feed = `${site.prefixOf(language)}feed.xml`;
    const logo = [options.logo && `<img src="${escapeHtml(fileOf(options.logo))}" alt="">`, `<span class="site-title">${escapeHtml(options.logo_text ?? site.title)}</span>`].filter(Boolean).join("");
    const description = page.description ?? site.description;
    const margin = /^[\d.]+(?:px|rem|em|vw|vmin)$/.test(options.margin ?? "") ? options.margin : "2vmin";
    const head_ = [
      '<meta charset="utf-8">', '<meta name="viewport" content="width=device-width, initial-scale=1">', `<title>${escapeHtml(title)}</title>`,
      description && `<meta name="description" content="${escapeHtml(description)}">`,
      ...(origin && page.kind !== "not-found" ? [`<link rel="canonical" href="${escapeHtml(urlOf(page.url))}">`,
        `<meta property="og:title" content="${escapeHtml(page.title)}">`, `<meta property="og:url" content="${escapeHtml(urlOf(page.url))}">`, `<meta property="og:site_name" content="${escapeHtml(site.title)}">`,
        ...alternatesOf(page).map(({ hreflang, url }) => `<link rel="alternate" hreflang="${escapeHtml(hreflang)}" href="${escapeHtml(urlOf(url))}">`)] : []),
      origin && byLanguage.get(language)?.posts.length && `<link rel="alternate" type="application/rss+xml" title="${escapeHtml(`${site.title} – ${labels.posts}`)}" href="${escapeHtml(feed)}">`,
      // Without a favicon, an empty one keeps the browser from asking for /favicon.ico.
      `<link rel="icon" href="${escapeHtml(options.favicon ? fileOf(options.favicon) : "data:,")}">`,
      ...["main", "theme"].map(name => `<link rel="stylesheet" href="/blyss-theme/css/${name}.css">`),
      ...[options.style ?? []].flat().map(href => `<link rel="stylesheet" href="${escapeHtml(fileOf(href))}">`),
      '<script src="/blyss-theme/js/zoom.js"></script>', ...["menu", "post-stream", "copy-markdown", "search"].map(name => `<script src="/blyss-theme/js/${name}.js" defer></script>`),
      ...head, jsonLd && renderJsonLd(jsonLd), script
    ].filter(Boolean);
    const html = `<!doctype html>\n<html lang="${escapeHtml(language)}">\n<head>\n${head_.join("\n")}\n</head>\n<body data-kind="${page.kind}" data-align="left" style="--site-margin: ${margin}">\n` +
      `<header class="site-bar">\n<a class="logo" href="${escapeHtml(homeOf(language))}">${logo}</a>\n${renderMainNavigation(page)}\n${hasSearch ? `<search data-index="${searchIndexOf(language)}" data-results="${escapeHtml(labels.searchResults)}" data-nothing="${escapeHtml(labels.searchNothing)}" data-failed="${escapeHtml(labels.searchFailed)}" hidden>\n` +
        `<input type="search" aria-label="${escapeHtml(labels.search)}" placeholder="${escapeHtml(labels.search)}" autocomplete="off" spellcheck="false">\n<div class="search-panel" hidden><p role="status"></p><ul></ul></div>\n</search>\n` : ""}${renderSwitcher(page)}\n</header>\n` +
      `<div class="page">\n${content}</div>\n${renderFooter(page)}\n</body>\n</html>\n`;
    return withBasePath(html, basePath);
  }

  // The ids that the headings of each page have got, by the name that Myst has for them: of two with one name, only one
  // keeps it (see tree.js).
  const headingIds = new Map();
  for (const page of site.pages) {
    const { tags: known } = byLanguage.get(page.language);
    const tags = page.tags.map(({ slug }) => known.get(slug)).filter(tag => tag && listed.has(tag.url));
    const renderer = createRenderer({ page, warn, link: (url, how) => addressOf(url, page, how), recentPosts: () => renderRecentPosts(site, page.language) });
    const body = renderer.page();
    headingIds.set(page, Map.groupBy(renderer.headings.filter(({ name }) => name), ({ name }) => name));
    const { labels } = page;
    const markdown = page.content.frontmatter?.exports?.find(({ format, url }) => format === "md" && url)?.url;
    const markdownUrl = markdown && fileOf(markdown);
    // A text that starts with its own title, as in many notebooks, needs no second one.
    const title = page.content.frontmatter?.content_includes_title ? "" : `<h1>${escapeHtml(page.title)}</h1>\n`;
    const header = `<header>\n${markdown ? `<div class="copy-markdown" hidden data-copied="${escapeHtml(labels.markdownCopied)}" data-failed="${escapeHtml(labels.markdownCopyFailed)}" data-unavailable="${escapeHtml(labels.markdownCopyUnavailable)}">\n` +
      `<button type="button">${escapeHtml(labels.copyMarkdown)}</button>\n<span role="status"></span>\n</div>\n` : ""}${title}${page.subtitle ? `<p class="subtitle">${escapeHtml(page.subtitle)}</p>\n` : ""}${renderDetails(page, tags)}</header>\n`;
    const outline = renderOutline(renderer.headings, labels.onThisPage);
    const article = `<article>\n${header}${outline}${outline ? '<script src="/blyss-theme/js/page-outline.js"></script>\n' : ""}${body}</article>\n`;
    const isBook = page.kind === "book";
    const navigation = isBook ? renderNavigation(page) : "";
    const main = `<main>\n${article}${isBook ? renderPager(page) : ""}</main>\n`;
    const content = navigation ? `<div class="book">\n${navigation}${main}</div>\n<script src="/blyss-theme/js/book-navigation.js" defer></script>\n` : main;
    const cited = page.content.references?.cite?.data ?? {};
    const jsonLd = origin && createJsonLd(site, page, { tags, trail: trailOf(page), translations: translationsOf(page),
      sources: renderer.sources.map(label => ({ url: cited[label].doi ? `https://doi.org/${cited[label].doi}` : cited[label].url, name: textOfHtml(cited[label].html ?? label) })) });
    files.set(page.url, renderPage(page, content, { jsonLd, head: markdown ? [`<link rel="alternate" type="text/markdown" href="${escapeHtml(markdownUrl)}">`] : [] }));
  }
  for (const list of lists) {
    const content = `<main>\n<header>\n<h1>${escapeHtml(list.title)}</h1>\n</header>\n${list.html}</main>\n`;
    files.set(list.url, renderPage(list, content, { jsonLd: origin && createJsonLd(site, list, { trail: trailOf(list), translations: translationsOf(list), items: list.items }) }));
  }

  const notFound = language => {
    const labels = labelsOf(language);
    const page = { kind: "not-found", url: `${site.prefixOf(language)}404.html`, language, labels, title: labels.notFound, tags: [], authors: [] };
    return renderPage(page, `<main>\n<header>\n<h1>${escapeHtml(labels.notFound)}</h1>\n</header>\n<p>${escapeHtml(labels.notFoundText)}</p>\n</main>\n`, { head: ['<meta name="robots" content="noindex">'] });
  };
  files.set("/404.html", notFound(site.defaultLanguage));
  for (const language of site.languages.filter(key => byLanguage.has(key))) files.set(`/${language}/404.html`, notFound(language));
  // No page has the address / of a website with languages, and a static host cannot redirect by itself.
  if (!site.pages.length) {
    warn("All pages are drafts, so the website is empty.");
    files.set("/", notFound(site.defaultLanguage));
  } else if (!files.has("/")) {
    const home = `${basePath}${homeOf(site.allLanguages.includes(site.defaultLanguage) ? site.defaultLanguage : site.allLanguages[0])}`;
    files.set("/", `<!doctype html>\n<html lang="${escapeHtml(site.defaultLanguage)}">\n<head>\n<meta charset="utf-8">\n<title>${escapeHtml(site.title)}</title>\n<meta http-equiv="refresh" content="0; url=${escapeHtml(home)}">\n<meta name="robots" content="noindex">\n</head>\n<body><a href="${escapeHtml(home)}">${escapeHtml(site.title)}</a></body>\n</html>\n`);
  }

  // The index of Myst has the form that the search of Blyss reads; each language gets its own, with the addresses of this
  // website, and the record of a page its description and its tags.
  if (!options.hide_search) {
    const indexes = new Map(site.allLanguages.map(language => [language, []]));
    // The records follow the text: a heading comes before its content.
    const seen = new Map();
    for (const record of loaded.search.records ?? []) {
      const [, path, name] = /^([^#]*)#?(.*)$/.exec(record.url);
      const page = site.byMystUrl.get(path);
      if (!page || page.hidden) continue;
      const key = `${page.url}#${name}`;
      if (name && record.type !== "content") seen.set(key, (seen.get(key) ?? 0) + 1);
      const headings = headingIds.get(page).get(name) ?? [];
      const id = (headings[(seen.get(key) ?? 1) - 1] ?? headings.at(-1))?.id ?? name;
      const fragment = id && `#${id}`;
      indexes.get(page.language).push({ ...record, url: `${basePath}${page.url}${fragment}`, ...(record.type === "lvl1" ? { description: page.description, tags: page.tags.map(tag => tag.name) } : {}) });
    }
    for (const [language, records] of indexes) files.set(searchIndexOf(language), `${JSON.stringify({ version: "1", records })}\n`);
  }
  if (origin) {
    for (const [language, { posts }] of byLanguage) {
      if (!posts.length) continue;
      const path = `${site.prefixOf(language)}feed.xml`;
      files.set(path, renderFeed({ title: `${site.title} – ${labelsOf(language).posts}`, description: site.description ?? site.title, language, posts, urlOf, self: urlOf(path), link: urlOf(homeOf(language)) }));
    }
    files.set("/sitemap.xml", renderSitemap(everyPage.filter(page => !page.hidden), urlOf, alternatesOf));
  }
  files.set("/robots.txt", `User-agent: *\nAllow: /\n${origin ? `Sitemap: ${urlOf("/sitemap.xml")}\n` : ""}`);

  // Other projects of Myst refer to this one through these files.
  files.set("/myst.xref.json", JSON.stringify({ ...loaded.xref, references: (loaded.xref.references ?? []).filter(reference => site.byMystUrl.has(reference.url)).map(reference => {
    const target = site.byMystUrl.get(reference.url);
    const heading = reference.implicit && reference.kind === "heading" ? headingIds.get(target).get(reference.html_id ?? reference.identifier)?.[0] : undefined;
    return { ...reference, ...(heading && heading.id !== reference.identifier ? { html_id: heading.id } : {}), url: target.url, data: reference.data?.replace(/^\/content(?=\/)/, "") };
  }) }));
  for (const [slug, content] of loaded.contents) if (site.bySlug.has(slug)) files.set(`/${slug}.json`, JSON.stringify(content));

  // A link to a list, a feed or another file of the theme is fine, and one to a file can be one of static_files, which Myst
  // copies later.
  const dead = [...unknown].filter(([url]) => {
    const path = url.replace(/[?#].*$/, "");
    return !/\.\w+$/.test(path) && !files.has(path) && !files.has(`${path}/`);
  });
  if (dead.length) {
    const shown = dead.slice(0, 5).map(([url, location]) => `${url} (in ${location})`);
    warn(`${dead.length} ${dead.length === 1 ? "link leads" : "links lead"} to no page: ${shown.join(", ")}${dead.length > 5 ? ", …" : ""}`);
  }
  return files;
}
