---
title: Configuration and languages
description: Configure the website and add languages.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 6
translationKey: blyss-configuration
tags: [configuration, languages, navigation]
---

## Configuration

The comments in `blyss.config.js` describe the starter's settings, including their values and defaults. The list at its top names them in five groups: the website, its content, its appearance, the published files and the technical settings. Beyond these comments:

- Paths in `directories` are relative to the website root.
- Each build moves the previous output aside, to `.blyss.deleting/` beside `directories.public`, and deletes it there: another program that writes into the output meanwhile (such as the Finder of Macos) therefore does not stop the build. Keep no files of your own in that directory: no directory of `directories` may lie in it or be named so.
- `pagination.pageSize` must be a positive whole number.
- `tags.order` orders the tags of a text: `"author"` (the default), `"frequency"` or `"alphabetical"`. See [Posts and lists](/en/books/blyss/authoring/pages-and-posts/#posts-and-lists).
- `books` orders the [books](/en/books/blyss/authoring/books/#several-books) of the website (the directories of `_content/<language>/books/`). Those it names come first; the others follow by name.
- `mainNavigation` lists the links of the top bar; see [Main navigation](#main-navigation).
- `site.authors` and `site.affiliations` describe authors and their institutions once. `site.license` sets the licence of the website. All three are optional; see [Authors, licence and image](/en/books/blyss/authoring/pages-and-posts/#authors-licence-and-image).
- `site.vocabularies` and `site.statements` add facts with terms of other vocabularies to the JSON-LD. Both are optional; see [Statements of your own](/en/books/blyss/authoring/pages-and-posts/#statements-of-your-own).
- `site.provenance: true` describes each turn of a human or an AI agent in the JSON-LD, with its author and its date; see [Provenance for programs](/en/books/blyss/agentic-co-authoring/#provenance-for-programs).
- `markdown` chooses what reads the Markdown: `"marked"` (the default) or `"myst"` (an experimental option). See [Reading with myst-parser](/en/books/blyss/markdown-and-more/#reading-with-myst-parser).
- Invalid configuration stops the build before the previous output is deleted.

The starter's placeholder name, public URL, publisher and language descriptions are marked `CHANGE BEFORE PRODUCTION`. `site.baseUrl` is used for canonical, alternate and JSON-LD URLs; with a path, as in `https://example.com/docs`, it places the website [below that path](/en/books/blyss/deployment/#below-a-path). See [Deployment](/en/books/blyss/deployment/) before publishing.

## Main navigation

`mainNavigation` lists the links of the top bar in their order, and `templates/document.html` shows them with the placeholder `{{mainNavigation}}`. Each link has either a `translationKey` or an `href`:

```js
mainNavigation: [
  { translationKey: "home", label: "home" },
  { translationKey: "blyss:posts", label: "posts" },
  { translationKey: "blyss:books", label: "books" },
  { translationKey: "about" },
  { href: "https://github.com/Blooniverse/Blyss", label: "github", icon: "/assets/img/blyss/github.svg" }
],
```

- A `translationKey` links the page, post or doc with that [`translationKey`](/en/books/blyss/authoring/translations/) in the language of each page. `blyss:posts` and `blyss:tags` link the archive and the tags. `blyss:tags/` followed by the slug of a tag (such as `blyss:tags/markdown`) links the page of that tag. A language without such a page lacks the link, as does one with only a draft of it.
- `blyss:books` links the [books](/en/books/blyss/authoring/books/): with several books in a language, it is a menu that lists the start page of each book. The start pages stand in the order of the books, each with its title. The button of the menu shows the label of the link, or the label `book` without one. A click elsewhere or Escape closes the menu, by the starter's `static/assets/js/menu.js`. With one book in a language, it is an ordinary link to the start page of that book.
- An `href` links another website.
- `label` names a label of `site.languages`, such as `home`. It is the text of the link in each language; a label of your own, such as `github`, needs a text in each language. Without a label, a link to a page shows the title of that page; a link to another website needs a label.
- `icon` is the path of an image in `static/`, such as `/assets/img/blyss/github.svg`. The link shows that image instead of the text, which becomes its alternative text. The starter's stylesheet makes the image as high as the text. The starter's Github mark is `static/assets/img/blyss/github.svg`.
- The link to the current page has `aria-current="page"`. A link to a page that holds the current one has `aria-current="true"`. Examples are the start page of its book and the archive of the posts. The starter's stylesheet also marks the button of the books menu while a page of a book is shown. The home page holds every page, but is marked on itself only.
- A `translationKey` that no page has (such as a misspelt one) stops the build. Without links, the placeholder is empty.

## Languages

`site.languages` defines any number of languages in the order of the language switcher and `hreflang` alternates. Each language needs:

- A key (such as `en` or `pt-br`), which names its directory in `_content/` and begins its URLs; use only lower-case Latin letters, digits and hyphens.
- A `label`.
- A locale, such as `en` or `en-GB`.
- A fallback description.
- The same template labels as the others. Generated labels have English defaults, among them the titles of the [callouts](/en/books/blyss/authoring/markdown-spice/#callouts) such as `note` and `warning`; missing required labels stop the build.

Two further settings concern the languages:

- `site.defaultLanguage` selects the `/` redirect and `/404.html`; if omitted it is the first configured language. The files of the hosts in [`hosting`](/en/books/blyss/deployment/#files-of-the-hosts) follow it; if you change the default, update any redirect in your deployment workflow too.
- `site.languageSwitcher: false` hides the switcher but keeps `hreflang` alternates.

### Add or remove a language

For example, to add French:

1. Add `fr` to `site.languages`, with its label, locale, description and translated labels.
2. Add French descriptions to the steps of `components.componentSlider`.
3. Create `_content/fr/` like `_content/en/`: `pages/index.md`, `pages/about.md`, `pages/privacy.md`, `pages/404.md` and the `index.md` of each book (such as `books/blyss/index.md`). Add the region files `hero.md` and `overlay.md`, the footer `footer.md`, the component texts, and any posts and docs. Give [translations](/en/books/blyss/authoring/translations/) the same `translationKey`.
4. Build. The language switcher and alternate links connect translations.

To remove a language, remove its content directory, configuration entry and slider-step descriptions; change the default if necessary. With one language, hide the switcher if desired.
