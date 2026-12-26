---
title: Books
description: The docs of the books of a website and how they are arranged.
order: 2
translationKey: blyss-authoring-books
---

A *book* is the documentation of a website, such as this one. Its *docs* are the Markdown files in its directory of `_content/<language>/books/`, such as `_content/<language>/books/blyss/` for this one, published below `/<language>/books/blyss/`. Unlike pages and posts, docs are arranged in sections, and Blyss links them: by a navigation, by a table of contents in each doc and by links to the previous and the next doc. A website can have [several books](#several-books).

- [Docs](/en/books/blyss/authoring/books/docs/): add a doc or a section and place it among the others.
- [Navigation](/en/books/blyss/authoring/books/navigation/): how Blyss links the docs and their headings.

This section is `_content/en/books/blyss/authoring/books/`, a section within the section [Authoring](/en/books/blyss/authoring/).

## Several books

A website can have more than one book, such as a user guide beside its developer documentation. Each directory of `_content/<language>/books/` is a book, and its name is the start of the book's URLs: the docs in `_content/en/books/guide/` are published below `/en/books/guide/`. A name consists of lower-case Latin letters, digits and hyphens. The starter has three books: this documentation, the [Demo Book](/en/books/demo/) in `_content/<language>/books/demo/`, and [The Myst Compass](/en/books/myst/) in `_content/<language>/books/myst/`. You can replace or delete each of them.

`books` in `blyss.config.js` orders the books, in the menu of the books and for `blyss new doc`: those it names come first, in its order, and the others follow by name:

```js
books: ["blyss", "guide"],
```

Each book needs its own start page, `index.md`, and has its own navigation and its own links to the previous and the next doc, which never lead into another book. In the JSON-LD, its docs are part of its start page, and their breadcrumbs start there. Otherwise all books are alike: their docs use `templates/book.html`, follow `overlay.showOn.book` and are described as `TechArticle` in the JSON-LD.

To add a book:

1. Create its start page in each language, such as `_content/en/books/guide/index.md`, with a `translationKey` of its own, such as `guide`. `npx blyss new doc --book guide --slug index "Guide"` creates it, with the name of the book as its `translationKey`, and `npx blyss new doc --book guide --slug index --lang de --key guide "Anleitung"` its translation.
2. Create its docs, such as with `npx blyss new doc --book guide "A title"`; without `--book`, `blyss new doc` puts a doc into the first book. In a language without the start page of the book, it creates no doc and names the command that creates the start page.
3. To place the book among the others, add its name to `books`.
4. The link `blyss:books` of [`mainNavigation`](/en/books/blyss/configuration/#main-navigation), which the starter has, adds its start page to the menu of the books in the top bar. Without that link, add the `translationKey` of its start page to `mainNavigation`. A label of each language in `site.languages`, such as `guide`, can name the link; without one, it shows the title of the start page.
