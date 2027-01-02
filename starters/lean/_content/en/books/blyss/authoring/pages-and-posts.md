---
title: Pages and posts
description: Write pages and posts, with their front matter, their URLs, their tags and their lists.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 1
translationKey: blyss-pages-and-posts
tags: [authoring, markdown, front matter, json-ld, drafts]
---

## Front matter and URLs

Pages, posts and docs start with front matter. The title is rendered as the page's heading, so begin the body with text or a second-level heading, not with another H1.

```markdown
---
title: Hello World
description: The first post of this website.
date: 2026-11-10
translationKey: 261110-init-hello-world
tags: [blyss, markdown]
---
```

The front matter follows these rules:

- Each field stands on a line of its own as `key: value`, with its value on that line. A text of several lines (which YAML starts with `>` or `|`) stops the build.
- A field without a value holds what the lines below it hold: a list or a group of fields. The items of a list start with `- `. The fields of a group are indented deeper than the field they belong to. The [settings of a component](/en/books/blyss/components/#blocks) use this, and `tags` can be such a list.
- The build stops at a field that stands twice, and at a line that is neither field nor list item. A line that starts with `#` is a comment.
- A value may stand in quotes, as in `title: "Blyss: an introduction"`. In a list, quotes keep a text with a colon from being read as a field: `- "Blyss: an introduction"`.
- `date` is the day of publication. Both it and `dateModified` are dates such as `2026-11-10`, or with their time as in `2026-11-10T09:30:00+01:00`. Any other value stops the build. The page shows its `dateModified` after its `date` if the two differ, as in `2026-11-10 (updated 2026-11-12)`. A text without a publication date shows only that of its modification, as in `Updated 2026-11-12`. The JSON-LD names both (the `date` as `datePublished`), the sitemap the `dateModified`.
- `subtitle` is a line below the title. The JSON-LD names it as `alternativeHeadline`.
- `translationKey` links a page to its [translations](/en/books/blyss/authoring/translations/) in the other languages.
- A field that Blyss does not know (such as a misspelt `titel` or one that only Myst uses) changes nothing. The build and `blyss check` warn of it.
- They also warn of two fields where these change nothing. Only docs have an `order`. The start page of a directory (`index.md`) and the not-found page take no `slug`.

Pages, posts and docs share these fields, except for `order`. The starter shows them alike: the subtitle below the title, then the button "Details" with the date. A click on it opens the dates, the authors and the [tags](#posts-and-lists) over the text. A text without any of them has no button, and neither has the home page.

Their second- and third-level headings make up the table of contents "On this page". [Headings](/en/books/blyss/authoring/books/navigation/#headings) tells where it stands. The home page and the not-found page have none.

The fields have the names of [Myst](https://mystmd.org/guide/frontmatter): `title`, `subtitle`, `description`, `date`, `authors` (also written `author`), `affiliations`, `license`, `thumbnail` and `tags`. Blyss differs from Myst where a website needs more or the engine stays smaller:

- `translationKey`, `dateModified` and `draft` are Blyss's own: Myst links no translations, dates no changes and has no drafts.
- `slug` and `order` belong to the page. Myst, by contrast, takes the URL from the name of the file and the order from the `toc` of its `myst.yml`.
- `type` is Blyss's own too: it gives a page another type of Schema.org in its JSON-LD, as in `type: AboutPage`. If the type of a post or a doc ends in `Page`, it describes the page. Any other type describes the article, as in `type: NewsArticle`.
- `by` marks an [author](#authors) as an organisation or an AI agent, for which Myst has no field.
- `statements` adds [facts of your own](#statements-of-your-own) to the JSON-LD, for which Myst has no field.
- A `date` may have a time, which Myst drops.
- The authors in `blyss.config.js` belong only to the texts that name them. In Myst, those of `myst.yml` are the authors of every page without its own.

Blyss publishes content by its directory in `_content/<language>/`:

- Pages in `pages/` are published at `/<language>/pages/<slug>/`.
- Posts in `posts/` are published at `/<language>/posts/<slug>/`.
- [Docs](/en/books/blyss/authoring/books/docs/) in `books/<book>/` are published below `/<language>/books/<book>/`, such as those of this book in `books/blyss/` below `/<language>/books/blyss/`.
- `pages/index.md` is the home page at `/<language>/`: its title is the heading, and its `subtitle` the line below it. Without a subtitle, that line is the description. In either case, search engines and link previews show the description.
- `pages/404.md` is a special page, the [not-found page](#not-found-page).

The *slug* is the name of the file without `.md`: `posts/261110-hello-world.md` is published at `/<language>/posts/261110-hello-world/`, so name the files of each language in that language. The front matter needs a `slug` only for another one, as in `slug: my-first-post`. A slug is one part of a URL, without `/`, `\`, `?` or `#`.

Images and other files of a page lie in `static/`, as in `static/assets/img/`. A page links to them from the root of the website, as in `![The harbour](/assets/img/harbour.jpg)`. A [figure](/en/books/blyss/authoring/markdown-spice/#images-and-figures) gives an image a caption, a width and an alignment. Blyss publishes only the Markdown files of `_content/`, not the other files beside them. It reads the `.bib` files there for the [citations](/en/books/blyss/authoring/markdown-spice/#citations).

### Folders for images and media

The starter keeps its own images in `static/assets/img/blyss/` and its audio and video files in `static/assets/media/blyss/`. Both are arranged alike:

| Folder in `blyss/` | Holds |
| --- | --- |
| the folder itself | what the whole website uses, such as `logo.svg` and `favicon.svg` |
| `books/<book>/` | the files of a book |
| `pages/` | the files of the pages |
| `posts/<year>/` | the files of the posts by the year of their `date`, such as `posts/2026/` |

A folder exists only once it holds a file. `gallery/` holds the placeholder images of the gallery.

How you arrange your own files is up to you: Blyss publishes any folder of `static/` as it is. We suggest the same folders beside `blyss/`, such as `static/assets/img/posts/2026/harbour.jpg`. Your files then stay apart from those of the starter. You can delete a file in `blyss/` as soon as no text, template, component or setting names it.

## Authors, licence and image

Every text of the website can name its authors and its licence – and an image that stands for it. The names of the fields are those of Myst:

```markdown
---
title: The first program
authors:
  - name: Ada Lovelace
    orcid: 0000-0002-1825-0097
    url: https://example.com/ada
    github: ada
    affiliations: [University of Examples]
  - Grace Hopper
license: CC-BY-4.0
thumbnail: /assets/img/engine.jpg
---
```

The build writes them into the JSON-LD of the page, for search engines and other programs. The starter shows only the names of the authors, behind the button "Details". All these fields are optional: a field without a value counts as a missing one.

### Authors

`authors` holds one author or a list. Each is a name or a group of fields:

- `name` is the only field that an author needs.
- `orcid` is the Open Researcher and Contributor ID (ORCID) of the author: a number that identifies a researcher. It stands alone or as a URL. The build stops at a mistyped one.
- `url` is the author's website, and `github` the name of the account on Github.
- `affiliations` names the institutions: a list, or a text with semicolons between them. An institution is a name or a group with `name` and `url`.
- `id` is a short name of your own for an author or an institution. Elsewhere in the same front matter, that `id` is enough. Institutions can also stand in a field `affiliations` of the page.
- `by` tells who the author is: `human` (the default), `organization` or `agent` for an AI agent. Only a human has an `orcid` and `affiliations`.

Describe those who write often once, in `site` of `blyss.config.js`:

```js
authors: [
  { id: "ada", name: "Ada Lovelace", orcid: "0000-0002-1825-0097", affiliations: ["examples"] }
],
affiliations: [
  { id: "examples", name: "University of Examples", url: "https://example.com" }
],
license: "CC-BY-4.0",
```

A text then names them by their `id`, as in `authors: ada` or `authors: [ada, Grace Hopper]`. A text without `authors` does not get them: a post or a doc is then by the publisher of the website, and a page names no author. A name that equals `site.publisher.name` is the publisher too. If the publisher is a `Person` and an author in `site.authors` has the same name, the publisher gets the fields of that author.

In the JSON-LD, a human author is a `Person`:

- Its `@id` is the ORCID. Otherwise it is a URL made from the `id`, such as `https://example.com/#person-ada`. An `id` that only one text describes counts for that page alone.
- An author with a name alone gets no `@id`, as two people can share a name.
- `github` becomes `sameAs`, and `affiliations` the `affiliation`: each an `Organization`.

An author with `by: organization` is an `Organization`, whose `url` and `github` are used alike. An organisation with an `id` has an `@id` such as `https://example.com/#organization-examples`.

An AI agent is no `author` there, as Schema.org expects a person or an organisation. The text names the agent in `prov:wasAttributedTo`, as a `prov:SoftwareAgent`; see [Provenance for programs](/en/books/blyss/agentic-co-authoring/#provenance-for-programs). If a post or a doc has no other author, its `author` is the publisher of the website.

The build warns of fields that only Myst uses (such as `email` or `roles`) and leaves them out. An email address therefore never gets into the JSON-LD.

### Licence

`license` is the URL of a licence or one of these identifiers of Creative Commons:

- `CC-BY-4.0`, `CC-BY-SA-4.0`, `CC-BY-NC-4.0`, `CC-BY-NC-SA-4.0`, `CC-BY-ND-4.0` and `CC-BY-NC-ND-4.0`. The versions 2.0, 2.5 and 3.0 work as well.
- `CC0-1.0` for a text without rights reserved, and `CC-PDM-1.0` for one in the public domain.

The build stops at any other text: name such a licence by its URL. `site.license` in `blyss.config.js` is the licence of the website and of every page, post and doc without one of its own. The [not-found page](#not-found-page) has neither authors nor a licence.

### Image

`thumbnail` is the image that stands for the text: a path or a URL that starts with `https://`. A path is relative to the Markdown file or starts with `/`, such as `/assets/img/engine.jpg`. It becomes the `image` of the JSON-LD, which search engines can show beside a result. The build stops if the file is missing.

## Statements of your own

The JSON-LD describes a website with the terms of [Schema.org](https://schema.org/). `statements` adds what Blyss does not know, such as the topic of a text:

```markdown
---
title: The first program
statements:
  about: https://www.wikidata.org/wiki/Q7259
  dcterms:subject: [https://example.com/topics/computing, History of computing]
---
```

Each field is a term with its value:

- A term without a prefix is one of Schema.org, such as `about`.
- A term with a prefix is one of another vocabulary, such as `dcterms:subject`. `blyss.config.js` declares the prefix.
- A web address names another thing (as `@id` in the JSON-LD). Anything else is a text. A list gives several values.

In a post or a doc, the statements describe the article; on any other page, they describe the page.

`site` of `blyss.config.js` declares the prefixes and can make statements about the website itself:

```js
vocabularies: {
  dcterms: "http://purl.org/dc/terms/",
  skos: "http://www.w3.org/2004/02/skos/core#"
},
statements: [
  { "@id": "#publisher", sameAs: ["https://www.linkedin.com/company/example"] },
  { "@id": "#topics", "@type": "skos:ConceptScheme", "skos:prefLabel": "Our topics" }
],
```

- `vocabularies` gives each prefix the URL that its terms start with. That URL ends in `/` or `#`: otherwise the URL and the term would run into one word. The `@context` of every page then lists the prefixes after Schema.org.
- `statements` is a list of nodes in JSON-LD. The `@id` tells what a node describes: a URL or (with `#` at its start) a part of the website. Blyss itself writes `#publisher` and `#website`.
- A node can hold others, as `about: { "@id": "#topics" }` does. The same rules apply to them.
- These nodes stand on the home pages and in the [graph of each language](/en/books/blyss/deployment/#for-ai-agents-and-other-programs), not on every page.

Statements only add. The build stops if one sets a field that Blyss already writes, such as `headline`. It also stops at a prefix without a declaration. Blyss does not check whether a vocabulary has a term. The [validator of Schema.org](https://validator.schema.org/) finds misspelt terms of Schema.org.

Without these settings, the JSON-LD uses Schema.org alone. The exception is the [Provenance Ontology (PROV-O)](/en/books/blyss/agentic-co-authoring/#provenance-for-programs), for AI agents and with `site.provenance`.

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
- appears in no archive, on no tag page and in no navigation;
- is not among the translations of another page;
- is not in `sitemap.xml`.

Blyss does not check a draft that it leaves out: an error in its front matter (such as a date that is not one yet) shows only once the draft is built.

`npm run build:drafts` builds the website with its drafts, for a look at them with `npm run start`. The build marks each draft that it builds and names each one that it leaves out. Run `npm run build` again before you publish `public/`.

To publish a draft, remove the field or set it to `false`. Any other value stops the build, so that no page is published that its author takes for a draft. Only pages, posts and docs can be drafts; fragments and the texts of components cannot.

## Posts and lists

Pages, posts and docs may have tags as `tags: [blyss, markdown]` or as a YAML block list. As in Myst, a text such as `tags: blyss, markdown` is no list and stops the build.

A text may name its [authors](#authors) in `authors`: one name (as in `authors: Ada Lovelace`) or several (as in `authors: [Ada Lovelace, Grace Hopper]` or a YAML block list). A name may contain a comma, as in `authors: "Doe, Jane"`, since only a list names several. Its page shows them below its dates. Its JSON-LD names each as a `Person`, and the RSS feeds of posts and docs as `dc:creator`. Without `authors`, the publisher of the website is the author of a post or a doc; a name that equals `site.publisher.name` is the publisher too.

Blyss lists the posts in the archive and all tagged texts on the pages of their tags:

- It generates `/<language>/posts/`, `/<language>/tags/` and `/<language>/tags/<tag>/`; do not create content at those URLs.
- Tag URLs use ASCII slugs, and matching slugs link across languages.
- The newest text determines a tag's displayed spelling.
- A text shows its tags in the order of its front matter. With `tags: { order: "frequency" }` in `blyss.config.js`, the tags that most texts of the language have come first. Tags with equally many texts keep the order of the front matter. With `"alphabetical"`, as in the starter, the tags stand from A to Z. The setting changes only the output: with `"author"`, the default, the order of the front matter returns.
- The tag index is a *tag cloud* across the whole width of the page: the tags stand in alphabetical order, each with the number of its texts. The more texts a tag has, the larger it is. Its `data-weight` runs in logarithmic steps from `1` for the rarest tag to `9` for the most used one. The differences among the rarer tags thus stay visible; if all tags have equally many texts, all get `1`. The starter's stylesheet sets the font size by this weight, and your own theme can do the same. That stylesheet also draws the cloud ragged, tinted from yellow to blue like the frame of the page.
- Archives and tag pages are ordered newest first and paginated by `pagination.pageSize`, with later pages at `page/2/` and so on.
- Each page of such a list shows its texts as cards: the title, the date, a teaser (the `description`), the tags and a "Read more" link. A text without a description has a card without a teaser.
- An index beside the cards lists every text of the list, folded by year. Every year stays closed until a reader opens it. The index needs no pager of its own.
- With `alignOther: "centerLeft"`, the heading of a list lies at the start of the text column rather than of the wider list. The heading of any other page lies there too.
- The starter's `static/assets/js/post-stream.js` continues the cards as one scrolls: when the pager comes into view, the script adds the cards of the next page. It does so twice in a row; after that, each click on "Older posts" (or "Older texts" for a tag) adds one more page. Without Javascript, the pager leads from page to page. The labels `readMore`, `allPosts`, `undated` (the group of the texts without a date) and `loadingPosts` translate the words of the lists. The pages of the tags use `allTexts`, `newerTexts`, `olderTexts` and `loadingTexts` instead.
- URL collisions stop the build.

The [directive](/en/books/blyss/authoring/markdown-spice/#directives) `{recentPosts}` lists the three newest posts of its language, ordered by `date`. It works in pages, posts and docs, in fragments such as `footer.md` and in the hero and the overlay. Leave it empty, without options or a text:

````markdown
```{recentPosts}
```
````

## Fragments and components

Markdown directly in `_content/<language>/`, such as `footer.md`, is a *fragment*, not a page:

- `templates/document.html` can display its front-matter title and body as `{{<name>Title}}` and `{{<name>Content}}`.
- `{{<name>Sections}}` displays its body in sections, each a `<div>` from one `####` heading to the next. Text before the first `####` heading is a section of its own. The starter shows `footer.md` this way: as the columns of the footer, from left to right.
- In a language that lacks the file, they are empty.
- Fragment names start with a Latin letter and contain only Latin letters and digits.
- `hero.md` and `overlay.md` beside them are no fragments: they hold all that the [hero and the overlay](/en/books/blyss/templates/#hero-and-overlay) show; their templates show it with `{{content}}`.

A [component block](/en/books/blyss/components/#blocks) displays a component in pages, posts and docs as well as in fragments. It can give that occurrence its own text and settings. In a fragment, a line `<!--` and the next line that ends in `-->` hide what stands between them. That includes a component block, whatever it holds. Even the arrows within the lines of a diagram do not end such a comment. As in a page, the blocks above and below a comment stay apart. A comment without such a closing line stops the build. See [Markdown spice](/en/books/blyss/authoring/markdown-spice/) for task lists, callouts, highlighted code, formulae, figures, diagrams and footnotes.

## Not-found page

`_content/<language>/pages/404.md` is the not-found page of its language:

- It is published at `/<language>/404.html`, whatever its slug.
- The default language's page is also published at `/404.html`; the local server answers unknown URLs with it and the status 404.
- Link from it with absolute paths such as `/en/`, since a host can show it at any missing URL.
- It is not in the sitemap, and the starter's template asks search engines not to index it.
