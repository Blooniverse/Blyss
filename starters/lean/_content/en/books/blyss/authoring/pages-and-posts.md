---
title: Pages and posts
description: Write pages and posts, with their front matter, their URLs, their tags and their lists.
order: 1
translationKey: blyss-pages-and-posts
---

## Front matter and URLs

Pages, posts and docs start with front matter. The title is rendered as the page's heading, so begin the body with text or a second-level heading, not with another H1.

```markdown
---
title: Hello World
description: The first post of this website.
date: 2026-11-10
translationKey: 261110-init-hello-world
tags: [Blyss, Markdown]
---
```

The front matter follows these rules:

- Each field stands on a line of its own as `key: value`, and its value on that line: a text of several lines, which YAML starts with `>` or `|`, stops the build.
- A field without a value holds what the lines below it hold: a list, whose items start with `- `, or a group of fields, indented deeper than the field. The [settings of a component](/en/books/blyss/components/#blocks) use this, and `tags` can be such a list.
- A line that is neither a field nor an item of a list stops the build, and so does a field that stands twice; a line that starts with `#` is a comment.
- A value may stand in quotes, as in `title: "Blyss: an introduction"`. In a list, quotes keep a text with a colon from being read as a field: `- "Blyss: an introduction"`.
- `date`, the day of its publication, and `dateModified` are dates such as `2026-11-10`, or with their time as in `2026-11-10T09:30:00+01:00`; any other value stops the build. A post shows its `dateModified` after its `date`, unless they are the same, as in `2026-11-10 (updated 2026-11-12)`, and on its own without one, as in `Updated 2026-11-12`; its JSON-LD names both, the `date` as `datePublished`, and the sitemap the `dateModified`.
- `translationKey` links a page to its [translations](/en/books/blyss/authoring/translations/) in the other languages.
- A field that Blyss does not know, such as a misspelt `titel` or one that only Myst uses, changes nothing; the build and `blyss check` warn of it.

The fields have the names of [Myst](https://mystmd.org/guide/frontmatter): `title`, `subtitle`, `description`, `date`, `authors`, also written `author`, and `tags`. Blyss differs from Myst where a website needs more or the engine stays smaller:

- `translationKey`, `dateModified` and `draft` are Blyss's own, as Myst links no translations, dates no changes and has no drafts.
- `slug` and `order` belong to the page, while Myst takes the URL from the name of the file and the order from the `toc` of its `myst.yml`.
- `type` is Blyss's own too: it gives a page another type of Schema.org in its JSON-LD, as in `type: AboutPage`.
- A `date` may have a time, which Myst drops.
- An author is a name, not a group of fields such as `orcid` and `affiliations`.

Blyss publishes content by its directory in `_content/<language>/`:

- Pages in `pages/` are published at `/<language>/pages/<slug>/`.
- Posts in `posts/` are published at `/<language>/posts/<slug>/`.
- [Docs](/en/books/blyss/authoring/books/docs/) in `books/<book>/` are published below `/<language>/books/<book>/`, such as those of this book in `books/blyss/` below `/<language>/books/blyss/`.
- `pages/index.md` is the home page at `/<language>/`: its title is the heading, and its `subtitle` the line below it, which is the description if the page has no subtitle. The description stays what search engines and link previews show.
- `pages/404.md` is a special page, the [not-found page](#not-found-page).

The *slug* is the name of the file without `.md`: `posts/261110-hello-world.md` is published at `/<language>/posts/261110-hello-world/`, so name the files of each language in that language. The front matter needs a `slug` only for another one, as in `slug: my-first-post`. A slug is one part of a URL, without `/`, `\`, `?` or `#`.

Images and other files of a page lie in `static/`, as in `static/assets/img/`, and a page links to them from the root of the website, as in `![The harbour](/assets/img/harbour.jpg)`; a [figure](/en/books/blyss/authoring/markdown-spice/#images-and-figures) gives an image a caption, a width and an alignment. Blyss publishes only the Markdown files of `_content/`, not the other files beside them.

## Drafts

`draft: true` in its front matter makes a page, a post or a doc a *draft*:

```markdown
---
title: Not yet
draft: true
---
```

The build leaves a draft out, as if its file did not exist. A draft:

- has no page of its own;
- appears in no list of posts, on no tag page and in no navigation;
- is not among the translations of another page;
- is not in `sitemap.xml`.

Blyss does not check a draft that it leaves out: an error in its front matter, such as a date that is not one yet, shows only once the draft is built.

`npm run build:drafts` builds the website with its drafts, for a look at them with `npm run start`. The build marks each draft that it builds and names each one that it leaves out. Run `npm run build` again before you publish `public/`.

To publish a draft, remove the field or set it to `false`. Any other value stops the build, so that no page is published that its author takes for a draft. Only pages, posts and docs can be drafts, not fragments or the texts of components.

## Posts and lists

Posts may have tags as `tags: [Blyss, Markdown]` or as a YAML block list. As in Myst, a text such as `tags: Blyss, Markdown` is no list and stops the build.

A post may name its authors in `authors`: one name, as in `authors: Ada Lovelace`, or several, as in `authors: [Ada Lovelace, Grace Hopper]` or a YAML block list. A name may contain a comma, as in `authors: "Doe, Jane"`, since only a list names several. The post shows them beside its date, as in `2026-12-19 | Ada Lovelace`, its JSON-LD names each as a `Person` and its RSS feeds as `dc:creator`. Without `authors`, the publisher of the website is the author; a name that equals `site.publisher.name` is the publisher too.

Blyss lists the posts by itself:

- It generates `/<language>/posts/`, `/<language>/tags/` and `/<language>/tags/<tag>/`; do not create content at those URLs.
- Tag URLs use ASCII slugs, and matching slugs link across languages.
- The newest post determines a tag's displayed spelling.
- The tag index is a *tag cloud* across the whole width of the page: the tags in alphabetical order, each with the number of its posts and the larger the more there are. Its `data-weight` runs from `1` for the rarest tag to `9` for the most used one, in logarithmic steps, so that the differences among the rarer tags stay visible; if all tags have as many posts, all get `1`. The starter's stylesheet sets the font size by it, and your own theme can do the same; it draws the cloud ragged, tinted from yellow to blue like the frame of the page.
- Archives and tag pages are ordered newest first and paginated by `pagination.pageSize`, with later pages at `page/2/` and so on.
- Each page of such a list shows its posts as cards: the title, the date, the `description` as the teaser, the tags and a "Read more" link. A post without a description has a card without a teaser.
- Beside the cards, an index lists every post of the list, folded by year, with every year closed until a reader opens it. It needs no pager of its own.
- With `alignOther: "centerLeft"`, the heading of a list lies where that of any other page does: at the start of the text column, not of the wider list.
- The starter's `static/assets/js/post-stream.js` continues the cards as one scrolls: when the pager comes into view, it adds the cards of the next page, twice in a row, and then one more page at each click on "Older posts". Without Javascript, the pager leads from page to page. The labels `readMore`, `allPosts`, `undated` (the group of the posts without a date) and `loadingPosts` translate the texts of the lists.
- URL collisions stop the build.

The [directive](/en/books/blyss/authoring/markdown-spice/#directives) `{recentPosts}` lists the three newest posts of its language, ordered by `date`, in a page, a post or a doc as well as in a fragment such as `footer.md`, the hero and the overlay. It stands empty, without options or a text:

````markdown
```{recentPosts}
```
````

## Fragments and components

Markdown directly in `_content/<language>/`, such as `footer.md`, is a *fragment*, not a page:

- `templates/document.html` can display its front-matter title and body as `{{<name>Title}}` and `{{<name>Content}}`.
- `{{<name>Sections}}` displays its body in sections, each a `<div>` from one `####` heading to the next; text before the first `####` heading is a section of its own. The starter shows `footer.md` this way, as the columns of the footer, from left to right.
- In a language that lacks the file, they are empty.
- Fragment names start with a Latin letter and contain only Latin letters and digits.
- `hero.md` and `overlay.md` beside them are no fragments: they hold all that the [hero and the overlay](/en/books/blyss/templates/#hero-and-overlay) show, which their templates show with `{{content}}`.

A [component block](/en/books/blyss/components/#blocks) displays a component, in pages, posts and docs as in fragments, and can give that occurrence its own text and settings. In a fragment, a line `<!--` and the next line that ends in `-->` hide what stands between them, a component block included, whatever it holds: the arrows within the lines of a diagram do not end such a comment. As in a page, the blocks above and below a comment stay apart. A comment without such a line stops the build. See [Markdown spice](/en/books/blyss/authoring/markdown-spice/) for task lists, callouts, highlighted code, formulae, figures, diagrams and footnotes.

## Not-found page

`_content/<language>/pages/404.md` is the not-found page of its language:

- It is published at `/<language>/404.html`, whatever its slug.
- The default language's page is also published at `/404.html`; the local server answers unknown URLs with it and the status 404.
- Link from it with absolute paths such as `/en/`, since a host can show it at any missing URL.
- It is not in the sitemap, and the starter's template asks search engines not to index it.
