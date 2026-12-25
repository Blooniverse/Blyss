import { BlyssError } from "../errors.js";
import { itemsOf } from "./front-matter.js";
import { escapeHtml, newestFirst } from "./render.js";

// ASCII slugs keep tag URLs portable: "Über Blyss" becomes "uber-blyss".
function slugify(name) {
  return name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("ß", "ss")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

// The translationKeys of the archive, of the tags and of the page of a tag, the same in every language.
export const postsKey = "blyss:posts";
export const tagsKey = "blyss:tags";
export const tagKey = slug => `${tagsKey}/${slug}`;

// Accepts "tags: [Blyss, Markdown]" or a YAML block list. As in MyST, a text such as "tags: Blyss, Markdown" is no list.
export function parseTags(value, languageKey, source) {
  const listed = value === undefined || value === "" ? [] : itemsOf(value) ?? value;
  if (typeof listed === "string") {
    throw new BlyssError(`Cannot build ${source}: its tags are ${JSON.stringify(value)}, which is no list.\n` +
      "Put them in square brackets, as in tags: [Blyss, Markdown].");
  }
  // An item of a list that starts with a name, a colon and a space is a field, as in YAML, and no text.
  const names = [listed].flat();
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

// The tags of a language, each with a weight from 1 to 9 by its number of posts, on a logarithmic scale from the
// rarest tag to the most used one, so that the differences among the rarer tags stay visible. role="list" keeps the
// list a list for VoiceOver in Safari, which drops it from a list without markers.
function renderTagCloud(tags) {
  if (!tags.length) return "";
  const counts = tags.map(tag => Math.log(tag.posts.length));
  const [min, max] = [Math.min(...counts), Math.max(...counts)];
  const weightOf = tag => max === min ? 1 : 1 + Math.round(8 * (Math.log(tag.posts.length) - min) / (max - min));
  return `<ul class="tag-cloud" role="list">\n${tags.map(tag => `  <li data-weight="${weightOf(tag)}"><a href="${escapeHtml(tag.url)}">` +
    `${escapeHtml(tag.name)}</a> <span class="tag-count">(${tag.posts.length})</span></li>`).join("\n")}\n</ul>\n`;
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

// Every post of a list, newest first, under the year of its date; undated posts come last, as in newestFirst. Each
// year folds, and all start closed, so that the index stays short without a pager of its own.
function renderPostIndex(posts, labels) {
  const years = new Map();
  for (const post of posts) {
    const year = /^\d{4}/.exec(post.metadata.date ?? "")?.[0] ?? labels.undated;
    if (!years.has(year)) years.set(year, []);
    years.get(year).push(post);
  }
  const groups = [...years].map(([year, listed]) => "<details>\n" +
    `<summary>${escapeHtml(year)} (${listed.length})</summary>\n${renderList(listed.map(renderPostItem))}</details>\n`);
  return `<nav aria-label="${escapeHtml(labels.allPosts)}">\n<h2>${escapeHtml(labels.allPosts)}</h2>\n${groups.join("")}</nav>\n`;
}

// A page of a list: the cards of its posts, which the starter's post-stream.js continues with those of the older
// pages, followed by the pager, and beside them the index of all posts of the list.
function renderPostListPage(listed, posts, labels, pager) {
  if (!posts.length) return "";
  return `<div class="post-list">\n<section class="post-stream" data-post-stream data-loading-label="${escapeHtml(labels.loadingPosts)}">\n` +
    `${listed.map(post => renderPostCard(post, labels)).join("")}${pager}</section>\n` +
    `<aside class="post-index">\n${renderPostIndex(posts, labels)}</aside>\n</div>\n`;
}

function renderPager(labels, newerUrl, olderUrl) {
  const links = [
    newerUrl && `<a href="${escapeHtml(newerUrl)}" rel="prev">${escapeHtml(labels.newerPosts)}</a>`,
    olderUrl && `<a href="${escapeHtml(olderUrl)}" rel="next">${escapeHtml(labels.olderPosts)}</a>`
  ].filter(Boolean);
  return links.length ? `<nav aria-label="${escapeHtml(labels.pagination)}">\n${renderList(links)}</nav>\n` : "";
}

function pageSizeOf(config) {
  const pageSize = config.pagination?.pageSize ?? 10;
  if (Number.isInteger(pageSize) && pageSize > 0) return pageSize;
  throw new BlyssError(`Cannot use pagination.pageSize ${JSON.stringify(pageSize)}: it must be a whole number greater than 0.`);
}

// Creates the post archive, the tag index and one page per tag for every language with content.
// Tag pages share a translationKey across languages when their slugs match.
// Like Hugo, long post lists are split into pages: the first keeps the list's URL, later ones add /page/<n>/.
// The itemList of a list names what its page shows, for its JSON-LD (see json-ld.js): the posts, newest first, which
// keep their positions in the whole list across its pages, or the tags in alphabetical order.
// The parent of a list or a post is the list above it, which its trail follows (see trailOf): the archive is above
// its posts, the tags are above the page of each tag, and the first page of a list is above its further pages.
export function createListRecords(config, records, locate) {
  const pageSize = pageSizeOf(config);
  const lists = [];
  for (const languageKey of new Set(records.map(record => record.languageKey))) {
    const languageConfig = config.site.languages[languageKey];
    const { labels } = languageConfig;
    const addList = (urlParts, title, translationKey, html = "", parent = undefined) => {
      const list = { languageKey, languageConfig, type: "list", metadata: { title, translationKey }, html, parent, ...locate(urlParts) };
      lists.push(list);
      return list;
    };
    const addPostLists = (urlParts, title, translationKey, posts, parent = undefined) => {
      const pages = [];
      for (let start = 0; start < posts.length || !pages.length; start += pageSize) {
        const number = pages.length + 1;
        const list = number === 1 ? addList(urlParts, title, translationKey, "", parent)
          : addList([...urlParts, "page", String(number)], `${title} – ${labels.page} ${number}`, `${translationKey}/page/${number}`, "", pages[0].list);
        pages.push({ list, posts: posts.slice(start, start + pageSize) });
      }
      pages.forEach(({ list, posts: listed }, index) => {
        list.itemList = { order: "Descending", start: index * pageSize, items: listed.map(post => ({ name: titleOf(post), url: post.url })) };
        list.html = renderPostListPage(listed, posts, labels, renderPager(labels, pages[index - 1]?.list.url, pages[index + 1]?.list.url));
      });
      return pages[0].list;
    };

    const posts = newestFirst(records.filter(record => record.type === "post" && record.languageKey === languageKey));
    const tags = new Map();
    for (const post of posts) {
      // Every page uses the spelling of a tag's newest post, so "blyss" in an older post is shown as "Blyss".
      post.tags = post.tags.map(tag => {
        if (!tags.has(tag.slug)) tags.set(tag.slug, { ...tag, posts: [] });
        const { name, slug, url, posts: tagged } = tags.get(tag.slug);
        tagged.push(post);
        return { name, slug, url };
      });
    }
    const sortedTags = [...tags.values()].sort((left, right) => left.name.localeCompare(right.name, languageConfig.locale));

    const archive = addPostLists([languageKey, "posts"], labels.posts, postsKey, posts);
    for (const post of posts) post.parent = archive;
    const tagIndex = addList([languageKey, "tags"], labels.tags, tagsKey, renderTagCloud(sortedTags));
    tagIndex.itemList = { order: "Ascending", start: 0, items: sortedTags.map(({ name, url }) => ({ name, url })) };
    for (const tag of sortedTags) {
      addPostLists([languageKey, "tags", tag.slug], `${labels.tag}: ${tag.name}`, tagKey(tag.slug), tag.posts, tagIndex);
    }
  }
  return lists;
}

// The lists above a post or a list, from the archive or the tags, and the post or the list itself.
export const trailOf = record => record.parent ? [...trailOf(record.parent), record] : [record];
