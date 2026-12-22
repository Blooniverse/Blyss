import { dirname, join } from "node:path";
import { BlyssError } from "../errors.js";
import { escapeHtml } from "./html.js";
import { refuse } from "./settings.js";
import { escapeXml } from "./sitemap.js";

const isObject = value => typeof value === "object" && value !== null && !Array.isArray(value);

// feeds.enabled, true unless set, has the build write the RSS feeds; feeds.maxItems, 20 unless set, is the length of
// each.
export function feedsSettingsOf(config) {
  const { feeds = {} } = config;
  if (!isObject(feeds)) throw refuse("feeds", feeds, "an object such as { enabled: true, maxItems: 20 }");
  const { enabled = true, maxItems = 20 } = feeds;
  if (typeof enabled !== "boolean") throw refuse("feeds.enabled", enabled, "true or false");
  if (!Number.isInteger(maxItems) || maxItems < 1) throw refuse("feeds.maxItems", maxItems, "a whole number greater than 0");
  return { enabled, maxItems };
}

// The date of an item is its datePublished, or its dateModified without one; build.js has checked both.
const dateOf = record => record.metadata.datePublished || record.metadata.dateModified || "";
const timeOf = record => (dateOf(record) ? Date.parse(dateOf(record)) : -Infinity);
const compare = (left, right) => (left < right ? -1 : left > right ? 1 : 0);

// Dated items come first, the newest first, and undated ones last; items of the same date are ordered by URL for
// reproducible output.
const newestFirst = records => [...records].sort((left, right) => compare(timeOf(right), timeOf(left)) || compare(left.url, right.url));

// RSS dates are those of RFC 822, such as "Tue, 10 Nov 2026 00:00:00 GMT"; a date without a time is midnight UTC.
const rssDate = date => new Date(date).toUTCString();

// A description of RSS is HTML, but a description in Blyss is text: escaping it twice keeps a literal "<details>".
const describe = text => `<description>${escapeXml(escapeHtml(text))}</description>`;

function renderItem(record) {
  const { title, description } = record.metadata;
  const lines = [
    `      <title>${escapeXml(title || record.url)}</title>`,
    `      <link>${escapeXml(record.canonicalUrl)}</link>`,
    `      <guid isPermaLink="true">${escapeXml(record.canonicalUrl)}</guid>`
  ];
  if (description) lines.push(`      ${describe(description)}`);
  // The author of RSS is an email address; dc:creator names a person, as WordPress has it.
  for (const name of record.authors ?? []) lines.push(`      <dc:creator>${escapeXml(name)}</dc:creator>`);
  if (dateOf(record)) lines.push(`      <pubDate>${escapeXml(rssDate(dateOf(record)))}</pubDate>`);
  for (const tag of record.tags ?? []) lines.push(`      <category>${escapeXml(tag.name)}</category>`);
  return `    <item>\n${lines.join("\n")}\n    </item>`;
}

function renderFeed({ title, link, self, languageConfig, items }) {
  const lines = [
    `    <title>${escapeXml(title)}</title>`,
    `    <link>${escapeXml(link)}</link>`,
    `    ${describe(languageConfig.description || title)}`,
    `    <language>${escapeXml(languageConfig.locale)}</language>`,
    `    <atom:link href="${escapeXml(self)}" rel="self" type="application/rss+xml"/>`
  ];
  return '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">\n  <channel>\n' +
    `${[...lines, ...items.map(renderItem)].join("\n")}\n  </channel>\n</rss>\n`;
}

// The RSS feeds of each language with content: /<language>/feed.xml of its posts, as Jekyll and WordPress have it, and
// the feed of each book that the language has, feed.xml at the URL of its start page. Pages are in no feed: undated,
// they would appear as new to a service that posts the items of a feed elsewhere, such as Bridgy Fed. A feed lists the
// newest maxItems items. Returns each feed with its URL, its file, its title and its XML; locate places a file in the
// website (see createLocator in build.js), and bookStarts returns the start pages of the books of a language (see
// book.js).
export function createFeeds(config, records, locate, bookStarts) {
  const { enabled, maxItems } = feedsSettingsOf(config);
  if (!enabled) return [];
  const content = records.filter(record => ["post", "book"].includes(record.type));
  const feeds = [];
  for (const [languageKey, languageConfig] of Object.entries(config.site.languages)) {
    if (!records.some(record => record.languageKey === languageKey)) continue;
    const own = content.filter(record => record.languageKey === languageKey);
    const { labels } = languageConfig;
    const addFeed = (book, title, items, link, located) => {
      const listed = newestFirst(items).slice(0, maxItems);
      feeds.push({ languageKey, book, title, ...located, xml: renderFeed({ title, link, self: located.canonicalUrl, languageConfig, items: listed }) });
    };
    // The feed of the posts exists even before the first post, so that it can be subscribed to.
    addFeed(undefined, `${config.site.name} – ${labels.posts}`, own.filter(record => record.type === "post"),
      locate([languageKey, "posts"]).canonicalUrl, locate([languageKey], "feed.xml"));
    for (const start of bookStarts(languageKey, config.books)) {
      const docs = own.filter(record => record.type === "book" && record.book === start.book);
      addFeed(start.book, `${config.site.name} – ${start.metadata.title || labels.book}`, docs, start.canonicalUrl, {
        url: `${start.url}feed.xml`, outputFile: join(dirname(start.outputFile), "feed.xml"), canonicalUrl: `${start.canonicalUrl}feed.xml`
      });
    }
  }
  return feeds;
}

// A page whose URL lies below that of a feed, as a doc with the slug "feed.xml" would, needs the directory that is
// the feed's file.
export function assertFeedUrls(feeds, records, nameOf) {
  for (const feed of feeds) {
    const record = records.find(item => item.url.startsWith(`${feed.url}/`));
    if (record) {
      throw new BlyssError(`Cannot build ${nameOf(record)}: its URL ${record.url} lies below the feed ${feed.url}.\n` +
        'Give it another slug, or set feeds.enabled to false in blyss.config.js.');
    }
  }
}

// The <link rel="alternate"> elements that lead feed readers from a page to the feed of the posts of its language and,
// from a doc, to that of its book. The posts come first, since services such as Bridgy Fed follow the first feed only.
export function renderFeedLinks(record, feeds) {
  return feeds
    .filter(feed => feed.languageKey === record.languageKey && (feed.book === undefined || (record.type === "book" && feed.book === record.book)))
    .map(feed => `  <link rel="alternate" type="application/rss+xml" title="${escapeHtml(feed.title)}" href="${escapeHtml(feed.url)}">`)
    .join("\n");
}
