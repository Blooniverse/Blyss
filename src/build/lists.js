import { BlyssError } from "../errors.js";
import { escapeHtml, newestFirst } from "./render.js";
import { listOf, refuse } from "./settings.js";

// ASCII slugs keep tag URLs portable: "Über Blyss" becomes "uber-blyss".
function slugify(name) {
  return name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("ß", "ss")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// The translationKeys of the archive, of the tags and of the page of a tag, the same in every language.
export const postsKey = "blyss:posts";
export const tagsKey = "blyss:tags";
export const tagKey = slug => `${tagsKey}/${slug}`;

// The tags of "tags: [Blyss, Markdown]" or of a YAML block list, whose items value holds. As in MyST, a text, such as
// that of "tags: Blyss, Markdown", is no list.
export function parseTags(value, languageKey, source) {
  if (typeof value === "string" && value) {
    throw new BlyssError(`Cannot build ${source}: its tags are ${JSON.stringify(value)}, which is no list.\n` +
      "Put them in square brackets without quotes around these, as in tags: [Blyss, Markdown].");
  }
  // An item of a list that starts with a name, a colon and a space is a field, as in YAML, and no text.
  const names = [value || []].flat();
  if (!names.every(tag => typeof tag === "string")) {
    throw new BlyssError(`Cannot build ${source}: each of its tags is a text, but one of them is a field or a list.\n` +
      'Put a tag with a colon in quotes, as in - "Blyss: an introduction".');
  }
  const tags = new Map();
  for (const name of names.map(item => item.trim()).filter(Boolean)) {
    const slug = slugify(name);
    if (!slug) throw new BlyssError(`Cannot build ${source}: the tag "${name}" needs a Latin letter or digit for its URL.`);
    if (!tags.has(slug)) tags.set(slug, { name, slug, url: `/${languageKey}/tags/${slug}/` });
  }
  return [...tags.values()];
}

function renderList(items) {
  return items.length ? `<ul>\n${items.map(item => `  <li>${item}</li>`).join("\n")}\n</ul>\n` : "";
}

// The tags of a language, each with a weight from 1 to 9 by its number of texts, on a logarithmic scale from the
// rarest tag to the most used one, so that the differences among the rarer tags stay visible. role="list" keeps the
// list a list for VoiceOver in Safari, which drops it from a list without markers.
function renderTagCloud(tags) {
  if (!tags.length) return "";
  const counts = tags.map(tag => Math.log(tag.texts.length));
  const [min, max] = [Math.min(...counts), Math.max(...counts)];
  const weightOf = tag => max === min ? 1 : 1 + Math.round(8 * (Math.log(tag.texts.length) - min) / (max - min));
  return `<ul class="tag-cloud" role="list">\n${tags.map(tag => `  <li data-weight="${weightOf(tag)}"><a href="${escapeHtml(tag.url)}">` +
    `${escapeHtml(tag.name)}</a> <span class="tag-count">(${tag.texts.length})</span></li>`).join("\n")}\n</ul>\n`;
}

const timeOf = date => (date ? `<time datetime="${escapeHtml(date)}">${escapeHtml(date)}</time>` : "");
const titleOf = post => post.metadata.title || post.url;

function renderPostItem(post) {
  const date = post.metadata.date;
  return `${date ? `${timeOf(date)} ` : ""}<a href="${escapeHtml(post.url)}">${escapeHtml(titleOf(post))}</a>`;
}

// A card of the stream: the title, the date, the description as the teaser, the tags and a link to the post.
function renderPostCard(post, labels) {
  const { date, description } = post.metadata;
  const url = escapeHtml(post.url);
  const title = escapeHtml(titleOf(post));
  const tags = post.tags.map(tag => `<a href="${escapeHtml(tag.url)}" rel="tag">${escapeHtml(tag.name)}</a>`);
  return [
    '<article class="post-card">',
    `  <h2><a href="${url}">${title}</a></h2>`,
    date && `  <p class="post-card-date">${timeOf(date)}</p>`,
    description && `  <p class="post-card-teaser">${escapeHtml(description)}</p>`,
    tags.length && `  <p class="post-card-tags">${escapeHtml(labels.tags)}: ${tags.join(", ")}</p>`,
    `  <p class="post-card-more"><a href="${url}" aria-label="${escapeHtml(labels.readMore)}: ${title}">${escapeHtml(labels.readMore)}</a></p>`,
    "</article>\n"
  ].filter(Boolean).join("\n");
}

// Every text of a list, newest first, under the year of its date; undated texts come last, as in newestFirst. Each
// year folds, and all start closed, so that the index stays short without a pager of its own.
function renderPostIndex(posts, labels, words) {
  const years = new Map();
  for (const post of posts) {
    const year = /^\d{4}/.exec(post.metadata.date ?? "")?.[0] ?? "";
    if (!years.has(year)) years.set(year, []);
    years.get(year).push(post);
  }
  // The years are those that the dates show, whose order around New Year can differ from that of the points in time.
  const groups = [...years].sort(([left], [right]) => right.localeCompare(left)).map(([year, listed]) => "<details>\n" +
    `<summary>${escapeHtml(year || labels.undated)} (${listed.length})</summary>\n${renderList(listed.map(renderPostItem))}</details>\n`);
  return `<nav aria-label="${escapeHtml(words.all)}">\n<h2>${escapeHtml(words.all)}</h2>\n${groups.join("")}</nav>\n`;
}

// A page of a list: the cards of its posts, which the starter's post-stream.js continues with those of the older
// pages, followed by the pager, and beside them the index of all posts of the list.
function renderPostListPage(listed, posts, labels, words, pager) {
  if (!posts.length) return "";
  return `<div class="post-list">\n<section class="post-stream" data-post-stream data-loading-label="${escapeHtml(words.loading)}">\n` +
    `${listed.map(post => renderPostCard(post, labels)).join("")}${pager}</section>\n` +
    `<aside class="post-index">\n${renderPostIndex(posts, labels, words)}</aside>\n</div>\n`;
}

function renderPager(labels, words, newerUrl, olderUrl) {
  const links = [
    newerUrl && `<a href="${escapeHtml(newerUrl)}" rel="prev">${escapeHtml(words.newer)}</a>`,
    olderUrl && `<a href="${escapeHtml(olderUrl)}" rel="next">${escapeHtml(words.older)}</a>`
  ].filter(Boolean);
  return links.length ? `<nav aria-label="${escapeHtml(labels.pagination)}">\n${renderList(links)}</nav>\n` : "";
}

// The words of a list: the archive holds posts, but the page of a tag texts of every type.
const postWords = ({ allPosts, newerPosts, olderPosts, loadingPosts }) => ({ all: allPosts, newer: newerPosts, older: olderPosts, loading: loadingPosts });
const textWords = ({ allTexts, newerTexts, olderTexts, loadingTexts }) => ({ all: allTexts, newer: newerTexts, older: olderTexts, loading: loadingTexts });

function pageSizeOf(config) {
  const pageSize = config.pagination?.pageSize ?? 10;
  if (Number.isInteger(pageSize) && pageSize > 0) return pageSize;
  throw new BlyssError(`Cannot use pagination.pageSize ${JSON.stringify(pageSize)}: it must be a whole number greater than 0.`);
}

// How the tags of a text are ordered: "author" keeps the order of its front matter, "frequency" puts those first that
// most texts of the language have, in the order of the front matter among equals, and "alphabetical" follows the alphabet
// of the language, as the tag cloud does.
const tagOrders = ["author", "frequency", "alphabetical"];
function tagOrderOf({ tags = {} }) {
  if (typeof tags !== "object" || tags === null || Array.isArray(tags)) throw refuse("tags", tags, 'an object such as { order: "frequency" }');
  const { order = "author" } = tags;
  if (!tagOrders.includes(order)) throw refuse("tags.order", order, listOf(tagOrders));
  return order;
}

// Creates the post archive, the tag index and one page per tag for every language with content.
// The archive lists the posts, and the page of a tag its pages, posts and docs.
// Tag pages share a translationKey across languages when their slugs match.
// Like Hugo, long post lists are split into pages: the first keeps the list's URL, later ones add /page/<n>/.
// The itemList of a list names what its page shows, for its JSON-LD (see json-ld.js): the posts, newest first, which
// keep their positions in the whole list across its pages, or the tags in alphabetical order.
// The parent of a list or a post is the list above it, which its trail follows (see trailOf): the archive is above
// its posts, the tags are above the page of each tag, and the first page of a list is above its further pages.
export function createListRecords(config, records, locate) {
  const pageSize = pageSizeOf(config);
  const tagOrder = tagOrderOf(config);
  const lists = [];
  for (const languageKey of new Set(records.map(record => record.languageKey))) {
    const languageConfig = config.site.languages[languageKey];
    const { labels } = languageConfig;
    const addList = (urlParts, title, translationKey, html = "", parent = undefined) => {
      const list = { languageKey, languageConfig, type: "list", metadata: { title, translationKey }, html, parent, ...locate(urlParts) };
      lists.push(list);
      return list;
    };
    const addPostLists = (urlParts, title, translationKey, words, posts, parent = undefined) => {
      const pages = [];
      for (let start = 0; start < posts.length || !pages.length; start += pageSize) {
        const number = pages.length + 1;
        const list = number === 1 ? addList(urlParts, title, translationKey, "", parent)
          : addList([...urlParts, "page", String(number)], `${title} – ${labels.page} ${number}`, `${translationKey}/page/${number}`, "", pages[0].list);
        pages.push({ list, posts: posts.slice(start, start + pageSize) });
      }
      pages.forEach(({ list, posts: listed }, index) => {
        list.itemList = { order: "Descending", start: index * pageSize, items: listed.map(post => ({ name: titleOf(post), url: post.url })) };
        list.html = renderPostListPage(listed, posts, labels, words,
          renderPager(labels, words, pages[index - 1]?.list.url, pages[index + 1]?.list.url));
      });
      return pages[0].list;
    };

    const texts = newestFirst(records.filter(record => record.languageKey === languageKey));
    const posts = texts.filter(record => record.type === "post");
    const tags = new Map();
    for (const text of texts) {
      // Every page uses the spelling of a tag's newest text, so "blyss" in an older one is shown as "Blyss".
      text.tags = text.tags.map(tag => {
        if (!tags.has(tag.slug)) tags.set(tag.slug, { ...tag, texts: [] });
        const { name, slug, url, texts: tagged } = tags.get(tag.slug);
        tagged.push(text);
        return { name, slug, url };
      });
    }
    // Only now are the number of texts and the spelling of each tag known.
    const byName = (left, right) => left.name.localeCompare(right.name, languageConfig.locale);
    const countOf = ({ slug }) => tags.get(slug).texts.length;
    const compare = { frequency: (left, right) => countOf(right) - countOf(left), alphabetical: byName }[tagOrder];
    if (compare) for (const text of texts) text.tags.sort(compare);
    const sortedTags = [...tags.values()].sort(byName);

    const archive = addPostLists([languageKey, "posts"], labels.posts, postsKey, postWords(labels), posts);
    for (const post of posts) post.parent = archive;
    const tagIndex = addList([languageKey, "tags"], labels.tags, tagsKey, renderTagCloud(sortedTags));
    tagIndex.itemList = { order: "Ascending", start: 0, items: sortedTags.map(({ name, url }) => ({ name, url })) };
    for (const tag of sortedTags) {
      addPostLists([languageKey, "tags", tag.slug], `${labels.tag}: ${tag.name}`, tagKey(tag.slug), textWords(labels), tag.texts, tagIndex);
    }
  }
  return lists;
}

// The lists above a post or a list, from the archive or the tags, and the post or the list itself.
export const trailOf = record => record.parent ? [...trailOf(record.parent), record] : [record];
