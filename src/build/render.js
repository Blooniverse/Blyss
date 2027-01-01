import { BlyssError } from "../errors.js";
import { authorsOf, datesOf } from "./byline.js";
import { isDirective, recentPosts } from "./directives.js";
import { renderExportLinks } from "./exports.js";
import { renderFeedLinks } from "./feeds.js";
import { escapeHtml, textOf } from "./html.js";
import { createJsonLd, renderJsonLd } from "./json-ld.js";
import { lexDocument, renderInlineTokens, renderTokens } from "./markdown.js";
import { renderMainNavigation } from "./navigation.js";
import { isBlank } from "./texts.js";
import { renderAlternateLinks, renderLanguageSwitcher, translationsOf } from "./translations.js";

export { escapeHtml };

// A value can be a function, which is called for each of its placeholders. file names a template of the website:
// one of its placeholders that has no value, as a misspelt one, stops the build instead of leaving a gap in the
// pages, with an error whose file is that template and not the page that was rendered with it. Without file, as for
// the template of a component, whose values depend on its texts, such a placeholder is empty.
export function applyTemplate(template, values, file) {
  return template.replace(/{{([a-zA-Z][a-zA-Z0-9]*)}}/g, (placeholder, key) => {
    if (!Object.hasOwn(values, key)) {
      if (!file) return "";
      throw Object.assign(new BlyssError(`Cannot build with ${file}: there is no placeholder ${placeholder}.\n` +
        "Correct its name or remove it."), { file });
    }
    const value = values[key];
    return (typeof value === "function" ? value() : value) ?? "";
  });
}

// Every label of a language is available as {{<key>Label}}, such as {{postsLabel}}.
export function labelValues(labels) {
  return Object.fromEntries(Object.entries(labels).map(([key, value]) => [`${key}Label`, escapeHtml(value)]));
}

const compare = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

// Undated posts come last; posts with the same date are ordered by URL for reproducible output. The dates are compared as
// points in time, as their offsets can differ.
export function newestFirst(posts) {
  const time = ({ metadata: { date } }) => (date ? Date.parse(date) : -Infinity);
  return [...posts].sort((left, right) => compare(time(right), time(left)) || compare(left.url, right.url));
}

// The list of the newest posts of each language. A fragment can show it on every page, so it is made once for the posts
// of a build, which records holds.
const recentLists = new WeakMap();
export function renderRecentPosts(record, records) {
  if (!recentLists.has(records)) recentLists.set(records, new Map());
  const lists = recentLists.get(records);
  if (!lists.has(record.languageKey)) lists.set(record.languageKey, listRecentPosts(record, records));
  return lists.get(record.languageKey);
}

function listRecentPosts(record, records) {
  const posts = newestFirst(records.filter(item => item.type === "post" && item.languageKey === record.languageKey)).slice(0, 3);

  if (!posts.length) return "";

  const listItems = posts.map(item => {
    const title = item.metadata.title || item.slug || item.url;
    return `    <li><a href="${escapeHtml(item.url)}">${escapeHtml(title)}</a></li>`;
  }).join("\n");

  return `\n<section aria-label="${escapeHtml(record.languageConfig.labels.recentPosts)}">\n  <h2>${escapeHtml(record.languageConfig.labels.recentPosts)}</h2>\n  <ul>\n${listItems}\n  </ul>\n</section>\n`;
}

// What the directives of a text show on the page of a record: the components, and the newest posts of its language.
export const withRecentPosts = (placeholders, record, records) =>
  ({ ...placeholders, [recentPosts]: () => renderRecentPosts(record, records) });

const idsOf = html => [...html.matchAll(/\sid="([^"{}]+)"/g)].map(match => match[1]);

// The name of a heading for programs, which read no HTML: a formula is its LaTeX, and an image its description.
function nameOf(tokens) {
  const withLatex = tokens => tokens.map(token => (token.latex !== undefined ? { type: "text", raw: token.latex, text: token.latex }
    : token.tokens ? { ...token, tokens: withLatex(token.tokens) } : token));
  return textOf(renderInlineTokens(withLatex(tokens)).replace(/<img\b[^>]*?\salt="([^"]*)"[^>]*>/g, "$1")) || undefined;
}

// The headings of a page, a post or a doc, each with its depth in the table of contents, its text and its id: a heading with a label has
// that as its id, and any other a marker in its place, \0<index>\0, as its id is known only once the whole page is
// rendered (see idsOfHeadings).
function markHeadings(tokens) {
  const headings = [];
  for (const [index, token] of tokens.entries()) {
    if (token.type !== "heading") continue;
    const html = renderInlineTokens(token.tokens);
    // The numbers of footnotes are not part of the text of a heading.
    const text = html.replace(/<sup class="footnote-ref">.*?<\/sup>|<[^>]*>/g, "").trim();
    const slug = text.replace(/&#?\w+;/g, "").toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, "").replaceAll(" ", "-") || "section";
    const id = token.label ?? `\0${headings.length}\0`;
    tokens[index] = { type: "html", block: true, raw: token.raw, text: `<h${token.depth} id="${id}">${html}</h${token.depth}>\n` };
    headings.push({ depth: token.backMatter ? 2 : token.depth, tag: `h${token.depth}`, backMatter: token.backMatter, id,
      slug: token.label === undefined ? slug : undefined, text, name: nameOf(token.tokens) });
  }
  return headings;
}

// Like GitHub, gives each heading of a page, a post or a doc without a label an id from its text, such as "getting-started",
// "getting-started-1" for the next of that text and "section" for one without letters or digits, in place of its
// marker in html, the whole page (see markHeadings). A page renders its text before its regions, its fragments and
// its templates, so only then are all of its ids known, none of which a heading takes: those of its templates, such
// as "overlay", of its labels, and of the HTML and the components of its text, its regions and its fragments.
// takenIds holds those of the templates and the labels (see renderBody). A marker stands in the id of its heading
// and in the link to it in the table of contents, and only there does it give way to the id.
// Returns the ids in the order of the headings (see withIds).
function idsOfHeadings(html, headings, takenIds) {
  const taken = new Set([...takenIds, ...idsOf(html).filter(id => !id.includes("\0"))]);
  return headings.map(({ id, slug }) => {
    if (slug === undefined) return id;
    let named = slug;
    for (let number = 1; taken.has(named); number++) named = `${slug}-${number}`;
    taken.add(named);
    return named;
  });
}

const withIds = (html, ids) => (ids.length ? html.replace(/(?<=\sid="|\shref="#)\0(\d+)\0(?=")/g, (marker, index) => ids[index] ?? marker) : html);

// The table of contents of a page, a post or a doc links to its ## headings, each with the ### headings that follow it. The heading
// of the sources that it cites is no section of its text, so a class sets its entry apart.
function renderToc(headings, label) {
  const items = [];
  for (const { depth, backMatter, id, text } of headings.filter(heading => heading.depth === 2 || heading.depth === 3)) {
    const link = `<a href="#${id}">${text}</a>`;
    if (depth === 3 && items.length) items.at(-1).children.push(link);
    else items.push({ link, children: [], start: backMatter ? '<li class="back-matter">' : "<li>" });
  }
  if (!items.length) return "";
  const list = items.map(({ link, children, start }) => (children.length
    ? `  ${start}${link}\n    <ul>\n${children.map(child => `      <li>${child}</li>`).join("\n")}\n    </ul>\n  </li>` : `  ${start}${link}</li>`));
  return `<nav aria-label="${escapeHtml(label)}">\n<p>${escapeHtml(label)}</p>\n<ul>\n${list.join("\n")}\n</ul>\n</nav>\n`;
}

// A name in braces, also one of MyST, such as prf:theorem, or a misspelt one.
const braced = "\\p{L}[\\p{L}\\p{N}_:.-]*";

// The blocks of a text that show a component of the website or its newest posts, in the order in which the text shows
// them, wherever they stand: also in a list, a quotation, a directive or a footnote. texts are the tokens of the text
// and of its footnotes. Each such block is a token of a directive (see component in directives.js) or a fenced code
// block in a language of a component, such as mermaid, which becomes one, with the code as its text. A token shows its
// html, which the caller sets. components are those of the website (see components.js), and file names the text in
// errors: a card that is a link as a whole would cover the controls of a component in it, and a block with {{<name>}},
// as it was written before components were directives, would show as text or as code. In the text of a region, given
// its name, so does one with the name of no component, such as a misspelt one, so that the hero never lacks what it
// asks for; in any other text it stays as it is written.
export function componentsIn(texts, file, { names, languages, unknown, former }, region) {
  const found = [];
  const stop = reason => { throw new BlyssError(`Cannot build ${file}: ${reason}`); };
  // block is the code block whose language is written: the fence of the directive has to hold the fences in its text.
  const assertCurrent = (written, block) => {
    const [, name] = new RegExp(`^\\{\\{(${braced})\\}\\}$`, "u").exec(written.trim()) ?? [];
    if (name === undefined) return;
    if (names.get(name)?.component === name) {
      const [, fence = "```"] = /(`{3,}|~{3,})[ \t]*\{\{/.exec(block?.raw ?? "") ?? [];
      const inner = [...(block?.text ?? "").matchAll(/^[ \t]*(`{3,})/gm)].map(match => match[1].length + 1);
      const ticks = "`".repeat(Math.max(fence.length, ...inner));
      stop(`it shows ${name} with {{${name}}}, but a component is a directive now, as in MyST.\n` +
        `Write ${ticks}{${name}} instead${!block ? `, and ${ticks} on the line below it` : ticks === fence ? "" : `, and ${ticks} at its end`}.`);
    }
    if (former(name)) stop(`${former(name)}.`);
    if (region) stop(`${unknown(name)}.`);
  };
  // The name in braces that starts a line of written, after a fence of colons or as the language of a code block.
  const assertKnown = (written, fence) => {
    if (!region) return;
    for (const [, name] of written.matchAll(new RegExp(`^ {0,3}${fence}[ \\t]*\\{[ \\t]*(${braced})[ \\t]*\\}`, "gmu"))) {
      // Between tildes, a name that Blyss knows is code all the same.
      if (!isDirective(name, names)) stop(`${unknown(name)}, and {${name}} is no directive of Blyss.`);
    }
  };
  const visit = (tokens, inLink) => {
    for (const token of tokens) {
      const shown = token.type === "code" ? languages.get((token.lang ?? "").split(/\s/)[0]) : undefined;
      if (shown) Object.assign(token, { type: "component", name: shown, own: { metadata: {}, written: {}, markdown: token.text } });
      if (token.type === "component") {
        if (inLink) {
          stop(`its card with a URL holds ${token.name}, but such a card is a link as a whole, which covers what it holds.\n` +
            "Remove the URL, or move the component out of the card.");
        }
        found.push(token);
      } else if (token.type === "code") {
        assertCurrent(token.lang ?? "", token);
        assertKnown(token.lang ?? "", "");
      } else if (["paragraph", "heading"].includes(token.type) || (token.type === "text" && token.tokens)) {
        // The text of an item of a list without empty lines is no paragraph. Its words alone count, not its code. A
        // fence of colons with an unknown name and the --- of its options below it are a heading.
        const written = token.tokens.map(part => (part.type === "text" ? part.text : part.type === "br" ? "\n" : "\0")).join("");
        if (token.type !== "heading") assertCurrent(written);
        assertKnown(written, ":{3,}");
      } else if (token.type !== "footnote") { // one of the texts, if it is shown
        for (const part of [token, ...token.items ?? []]) if (part.tokens) visit(part.tokens, inLink || token.linked);
      }
    }
  };
  for (const tokens of texts) visit(tokens, false);
  return found;
}

// The HTML of the text of a page, with its components and its newest posts (see componentsIn above): show gives the
// HTML of one of them for its name and what its directive holds. takenIds are the ids of the templates, which no label
// of the text can be. With hasToc, the headings are returned too, each with its id or a marker in its place
// until the whole page is rendered (see markHeadings).
async function renderBody(record, file, components, show, takenIds, hasToc) {
  if (record.type === "list") return { html: record.html, headings: [], contributions: [], sources: [] };
  const { tokens, texts, ids, contributions, sources } = lexDocument(record.markdown, file, record.languageConfig.labels, components.names);
  for (const id of ids) {
    if (takenIds.has(id)) {
      throw new BlyssError(`Cannot build ${file}: its label "${id}" is the id of an element of its templates, so it needs another name.`);
    }
    takenIds.add(id);
  }
  for (const token of componentsIn(texts, file, components)) {
    const values = token.own && await components.valuesOf(token.name, record.languageKey, token.own, file);
    token.html = show[token.name](values);
  }
  const headings = hasToc ? markHeadings(tokens) : [];
  return { html: renderTokens(tokens), headings, contributions, sources };
}

// What stands in a page for its JSON-LD until the page is rendered.
const jsonLdMarker = "\0json-ld\0";

// The kinds of pages: "home" is the index page of a language, "list" an archive or tag page. Templates can style each
// kind, e.g. with <body data-kind="{{kind}}">.
export const kinds = ["home", "page", "post", "book", "list", "not-found"];

export function kindOf(record) {
  if (record.notFound) return "not-found";
  return record.type === "page" && record.url === `/${record.languageKey}/` ? "home" : record.type;
}

function renderTags(record) {
  if (!record.tags?.length) return "";
  const links = record.tags.map(tag => `<a href="${escapeHtml(tag.url)}" rel="tag">${escapeHtml(tag.name)}</a>`);
  return `    <p>${escapeHtml(record.languageConfig.labels.tags)}: ${links.join(", ")}</p>`;
}

function renderDates(record) {
  const dates = datesOf(record, { text: escapeHtml, time: date => `<time datetime="${escapeHtml(date)}">${escapeHtml(date)}</time>` });
  return dates && `    <p>${dates}</p>`;
}

function renderAuthors(record) {
  const authors = authorsOf(record);
  return authors && `    <p class="author">${escapeHtml(authors)}</p>`;
}

// The subtitle that a text has, below its title.
function renderSubtitle({ metadata: { subtitle } }) {
  return subtitle ? `    <p class="subtitle">${escapeHtml(subtitle)}</p>` : "";
}

// The dates, the authors and the tags of a text, folded below a button that names its date. The home and the not-found
// page have none, and neither does a text without any of them.
function renderDetails(record) {
  const parts = [renderDates(record), renderAuthors(record), renderTags(record)].filter(Boolean);
  if (!parts.length || ["home", "not-found"].includes(kindOf(record))) return "";
  const date = escapeHtml(record.metadata.date ?? "");
  return `    <details class="page-details">\n    <summary>${escapeHtml(record.languageConfig.labels.details)}` +
    `${date && ` · <time datetime="${date}">${date}</time>`}</summary>\n    <div>\n${parts.join("\n")}\n    </div>\n    </details>`;
}

// file names the record's Markdown file in errors, and templateFile the file of a template, such as
// templates/document.html for "document"; components are those of the website, and placeholders holds a function for each
// of them, which renders it in the language of the record (see components.js); regions tells which of the hero and the overlay the page shows (see
// regions.js); book holds the navigation and the pager of a doc (see book.js), and trail the pages that its
// BreadcrumbList leads through (see json-ld.js); mainNavigation holds the links of the top bar, and bookStarts the
// start pages of the books of the record's language (see navigation.js); basePath is the path below which the
// website is hosted, {{basePath}} in every template; feeds are the RSS feeds of the website, which {{feedLinks}} links
// to (see feeds.js); exported tells which files {{exportLinks}} links to, the Markdown of the page and the graph of its
// language (see exports.js), which takes the JSON-LD of the page from onJsonLd. searchIndex is the URL of the index of the
// language, if it has one (see search.js), which takes the title, the text and the headings of the page from onText.
export async function renderRecord({ record, file, templates, templateFile = name => `${name}.html`, translationIndex, site, records = [],
  layout, fragments = {}, components, placeholders = {}, regions = { of: () => ({}) }, book = {},
  trail = [], mainNavigation = [], bookStarts = [], basePath = "", feeds = [], exported = {}, onJsonLd = () => {}, searchIndex = "",
  onText = () => {} }) {
  const metadata = record.metadata;
  const title = metadata.title || site.name;
  const description = metadata.description || record.languageConfig.description;
  // The subtitle, which the home page shows below its title, is the description unless it has one of its own.
  const subtitle = metadata.subtitle || description;
  const kind = kindOf(record);
  const home = kind === "home";
  const isBook = record.type === "book";
  // The home, the not-found page and the lists have no table of contents, and their headings no ids.
  const hasToc = ["page", "post", "book"].includes(kind);
  // Without a home.html, a book.html or a list.html template, home pages, docs and lists use page.html.
  const inner = (record.type === "post" && templates.post && "post") || (isBook && templates.book && "book") || (home && templates.home && "home") ||
    (kind === "list" && templates.list && "list") || "page";
  const innerTemplate = templates[inner];
  const shown = regions.of(kind, record.languageKey);
  const regionTemplates = Object.values(shown).map(region => region?.template ?? "").join("");
  const takenIds = new Set(idsOf(templates.document + innerTemplate + regionTemplates));
  const show = withRecentPosts(placeholders, record, records);
  const body = await renderBody(record, file, components, show, takenIds, hasToc);
  const content = applyTemplate(innerTemplate, {
    ...placeholders,
    ...book,
    ...Object.fromEntries(["copyMarkdown", "markdownCopied", "markdownCopyFailed", "markdownCopyUnavailable"]
      .map(key => [`${key}Label`, escapeHtml(record.languageConfig.labels[key])])),
    bookToc: hasToc ? renderToc(body.headings, record.languageConfig.labels.onThisPage) : "",
    title: escapeHtml(title), description: escapeHtml(description), subtitle: escapeHtml(subtitle), dateBlock: renderDates(record), author: renderAuthors(record),
    tags: renderTags(record), subtitleBlock: renderSubtitle(record), detailsBlock: renderDetails(record),
    basePath: escapeHtml(basePath),
    content: body.html
  }, templateFile(inner));
  const pageTitle = title === site.name ? title : `${title} | ${site.name}`;

  // The components and the fragments of the language, such as {{footerTitle}}, cannot replace the labels or the
  // placeholders below.
  const values = {
    ...placeholders,
    ...fragments,
    ...labelValues(record.languageConfig.labels),
    locale: escapeHtml(record.languageConfig.locale),
    pageTitle: escapeHtml(pageTitle),
    description: escapeHtml(description),
    // Hosts show a not-found page at any missing URL, with the status 404; under its own URL, search engines leave it out.
    robots: record.notFound ? '  <meta name="robots" content="noindex">' : "",
    canonicalUrl: escapeHtml(record.canonicalUrl),
    alternateLinks: renderAlternateLinks(record, translationIndex, site.defaultLanguage),
    feedLinks: renderFeedLinks(record, feeds),
    exportLinks: renderExportLinks(record, exported),
    searchIndex: escapeHtml(searchIndex),
    jsonLd: jsonLdMarker,
    languageKey: escapeHtml(record.languageKey),
    kind,
    mainNavigation: renderMainNavigation(record, mainNavigation, translationIndex, bookStarts),
    languageSwitcher: site.languageSwitcher ? renderLanguageSwitcher(record, translationIndex, site) : "",
    layoutMargin: escapeHtml(layout.margin),
    layoutPaddingHero: escapeHtml(layout.paddingHero),
    layoutPaddingOverlay: escapeHtml(layout.paddingOverlay),
    layoutAlign: home ? layout.alignHome : layout.alignOther,
    layoutAlignHero: layout.alignHero,
    layoutAlignOverlay: layout.alignOverlay,
    basePath: escapeHtml(basePath),
    content
  };
  // {{hero}} and {{overlay}} show the regions of the page, each rendered by its template, which has the placeholders
  // above, but with {{content}} for the text of the region (see regions.js), whose components count their ids with
  // those of the page. A region that the page lacks is empty. A template without {{content}} would show nothing of
  // the text: it stops the build, but only after applyTemplate, which names a misspelt {{content}} first. A region whose
  // text shows nothing on this page but comments, such as {recentPosts} in a language without posts, is empty as well.
  const regionValues = Object.entries(shown).map(([name, region]) => [name, region ? () => {
    let blank;
    const html = applyTemplate(region.template, {
      ...values,
      content() {
        const tokens = region.tokensFor(show);
        blank = tokens.every(isBlank);
        return renderTokens(tokens);
      }
    }, templateFile(name));
    if (!region.template.includes("{{content}}")) {
      throw Object.assign(new BlyssError(`Cannot build with ${templateFile(name)}: it lacks {{content}}, so the ${name} would ` +
        `show nothing of ${region.source}.md.\nAdd {{content}} where the ${name} should show that file.`), { file: templateFile(name) });
    }
    return blank ? "" : html;
  } : ""]);
  const html = applyTemplate(templates.document, { ...values, ...Object.fromEntries(regionValues) }, templateFile("document"));
  const ids = idsOfHeadings(html, body.headings, takenIds);
  const headings = body.headings.map((heading, index) => ({ ...heading, id: ids[index] }));
  onText({ title, html: withIds(body.html, ids), headings });
  // The JSON-LD links the sections of the text by the ids of their headings, known only now.
  const jsonLd = createJsonLd({ site, record, file, contributions: body.contributions, sources: body.sources, trail,
    sections: headings.filter(heading => !heading.backMatter),
    translations: translationsOf(record, translationIndex), statements: home ? site.statements : [] });
  onJsonLd(jsonLd);
  return withIds(html, ids).replaceAll(jsonLdMarker, () => renderJsonLd(jsonLd));
}
