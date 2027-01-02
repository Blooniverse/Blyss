import { escapeHtml, timeOf } from "./html.js";
import { labelsOf } from "./labels.js";
import { listable, newestFirst, tagsOf } from "./site.js";

// A list is no article, and neither is the start page of a language.
export const contentTypeOf = page => ({ post: "BlogPosting", book: "TechArticle" })[page.kind];

const listOf = items => (items.length ? `<ul>\n${items.map(item => `  <li>${item}</li>`).join("\n")}\n</ul>\n` : "");
const linkTo = ({ url, title }) => `<a href="${escapeHtml(url)}">${escapeHtml(title)}</a>`;

// The tags with a weight from 1 to 9 by their number of texts, on a logarithmic scale, so that the differences among
// the rarer ones stay visible.
function renderTagCloud(tags) {
  const counts = tags.map(tag => Math.log(tag.pages.length));
  const [min, max] = [Math.min(...counts), Math.max(...counts)];
  return `<ul class="tag-cloud" role="list">\n${tags.map((tag, index) => `  <li data-weight="${max === min ? 1 : 1 + Math.round(8 * (counts[index] - min) / (max - min))}">` +
    `<a href="${escapeHtml(tag.url)}">${escapeHtml(tag.name)}</a> <span class="tag-count">(${tag.pages.length})</span></li>`).join("\n")}\n</ul>\n`;
}

function renderCard(page, tags, labels) {
  const url = escapeHtml(page.url);
  return ['<article class="post-card">', `  <h2><a href="${url}">${escapeHtml(page.title)}</a></h2>`,
    page.date && `  <p class="post-card-date">${timeOf(page.date)}</p>`,
    page.description && `  <p class="post-card-teaser">${escapeHtml(page.description)}</p>`,
    page.tags.length && `  <p class="post-card-tags">${escapeHtml(labels.tags)}: ${page.tags.map(({ slug }) => `<a href="${escapeHtml(tags.get(slug).url)}" rel="tag">${escapeHtml(tags.get(slug).name)}</a>`).join(", ")}</p>`,
    `  <p class="post-card-more"><a href="${url}" aria-label="${escapeHtml(labels.readMore)}: ${escapeHtml(page.title)}">${escapeHtml(labels.readMore)}</a></p>`, "</article>\n"
  ].filter(Boolean).join("\n");
}

function renderIndex(pages, labels, title) {
  const years = new Map();
  for (const page of pages) {
    const year = /^\d{4}/.exec(page.date ?? "")?.[0] ?? "";
    years.set(year, [...years.get(year) ?? [], page]);
  }
  return `<aside class="post-index">\n<nav aria-label="${escapeHtml(title)}">\n<h2>${escapeHtml(title)}</h2>\n${[...years].sort(([left], [right]) => right.localeCompare(left)).map(([year, listed]) =>
    `<details>\n<summary>${escapeHtml(year || labels.undated)} (${listed.length})</summary>\n${listOf(listed.map(page => `${page.date ? `${timeOf(page.date)} ` : ""}${linkTo(page)}`))}</details>\n`).join("")}</nav>\n</aside>\n`;
}

// The newest posts of a language, for {recentPosts}.
export const renderRecentPosts = (site, language) => listOf(newestFirst(listable(site, language).filter(page => page.kind === "post")).slice(0, 5)
  .map(page => `${page.date ? `${timeOf(page.date)} ` : ""}${linkTo(page)}`));

// The lists of a language, each a page with its HTML: the posts, the tags as a cloud and the texts of each tag. Long
// ones go on at page/2/ and so on. A language without posts or without tags has no such list.
export function createLists(site, language) {
  const labels = labelsOf(language);
  const size = site.options.page_size ?? 10;
  const tags = tagsOf(site, language);
  const bySlug = new Map(tags.map(tag => [tag.slug, tag]));
  const base = site.prefixOf(language);
  const lists = [];
  const addStream = ({ url, title, key, pages, words, trail }) => {
    const count = Math.ceil(pages.length / size);
    const urlOf = number => (number === 1 ? url : `${url}page/${number}/`);
    for (let number = 1; number <= count; number++) {
      const start = (number - 1) * size;
      const shown = pages.slice(start, start + size);
      const pager = [number > 1 && `<a href="${escapeHtml(urlOf(number - 1))}" rel="prev">${escapeHtml(words.newer)}</a>`,
        number < count && `<a href="${escapeHtml(urlOf(number + 1))}" rel="next">${escapeHtml(words.older)}</a>`].filter(Boolean);
      lists.push({
        kind: "list", language, labels, tags: [], authors: [], url: urlOf(number), title: number === 1 ? title : `${title} – ${labels.page} ${number}`,
        translationKey: number === 1 ? key : `${key}/page/${number}`, trail: [...trail, { title, url }], items: { order: "Descending", start, list: shown },
        html: `<div class="post-list">\n<section class="post-stream" data-post-stream data-loading-label="${escapeHtml(words.loading)}">\n${shown.map(page => renderCard(page, bySlug, labels)).join("")}` +
          `${pager.length ? `<nav aria-label="${escapeHtml(labels.pagination)}">\n${listOf(pager)}</nav>\n` : ""}</section>\n${renderIndex(pages, labels, words.all)}</div>\n`
      });
    }
  };
  const posts = newestFirst(listable(site, language).filter(page => page.kind === "post"));
  addStream({ url: `${base}posts/`, title: labels.posts, key: "blyss:posts", pages: posts, trail: [],
    words: { all: labels.allPosts, newer: labels.newerPosts, older: labels.olderPosts, loading: labels.loadingPosts } });
  if (tags.length) {
    const url = `${base}tags/`;
    lists.push({ kind: "list", language, labels, tags: [], authors: [], url, title: labels.tags, translationKey: "blyss:tags", trail: [], html: renderTagCloud(tags), items: { order: "Ascending", start: 0, list: tags } });
    for (const tag of tags) addStream({ url: tag.url, title: `${labels.tag}: ${tag.name}`, key: `blyss:tags/${tag.slug}`, pages: tag.pages, trail: [{ title: labels.tags, url }],
      words: { all: labels.allTexts, newer: labels.newerTexts, older: labels.olderTexts, loading: labels.loadingTexts } });
  }
  return { lists, tags: bySlug, posts };
}
