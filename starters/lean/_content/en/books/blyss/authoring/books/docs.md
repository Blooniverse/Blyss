---
title: Docs
description: How to add a doc and a section to the documentation.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: blyss-docs
tags: [authoring, navigation, books, front matter, languages]
---

## Adding a doc

Create a Markdown file in `_content/en/books/blyss/`, such as `install.md`. Blyss publishes it at `/en/books/blyss/install/` (or at the URL of its `slug`) and adds it to the navigation. A doc of [another book](/en/books/blyss/authoring/books/#several-books), such as `guide`, lies in its directory, `_content/en/books/guide/`.

### Front matter

Docs have the [front matter of pages](/en/books/blyss/authoring/pages-and-posts/#front-matter-and-urls), and `order`:

- `title` names the doc in its heading, in the navigation and in the links to the previous and the next doc.
- `order` places it among the docs beside it: lower numbers come first, docs without an order last; docs with the same order are sorted by title.
- `translationKey` links its translations, as on every page.
- `draft: true` leaves the doc out of the build, as it does a page or a post; see [Drafts](/en/books/blyss/authoring/pages-and-posts/#drafts).

The starter's **Copy Markdown** button copies the authored body of a doc, a page or a post, preceded by its `title` as a Markdown heading if present. Below the title and the subtitle stands the full URL, after the authors and the dates if the text names them. The button leaves out front matter, navigation and HTML comments on lines of their own. Component placeholders remain as written, rather than becoming their rendered content. The button takes the text from the [`index.md` beside the page](/en/books/blyss/deployment/#for-ai-agents-and-other-programs), which anyone can open. Copying needs HTTPS or localhost and clipboard permission.

## Adding a section

A directory, such as `_content/en/books/blyss/authoring/`, is a *section* of the documentation. Its `index.md` is the start page of the section, and its title names the section in the navigation. The `order` of this file places the section. A section can hold further sections: this doc lies in `_content/en/books/blyss/authoring/books/`. Blyss stops with an error if a directory with docs lacks its `index.md`. The same happens if that start page is a draft while a doc of its section is not.

## Translating docs

Each language has its own docs in the directory of each book, such as `_content/<language>/books/blyss/`. As elsewhere, [translations](/en/books/blyss/authoring/translations/) share their `translationKey`, while the names of their files and directories may differ: this doc is `/de/books/blyss/verfassen/buecher/dokumente/` in German.
