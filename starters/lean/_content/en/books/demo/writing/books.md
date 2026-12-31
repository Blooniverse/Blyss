---
title: Books
description: As many books as you like (such as a user guide or a course), each with its own navigation, start page and feed.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: demo-writing-books
tags: [authoring, navigation, books, rss]
---

Some subjects need more than a page: a user guide, a handbook, a course in chapters. In Blyss, they become *books*, folders of docs that Blyss links into a whole. A website can hold as many of them as you like.

## See it

You are reading one. This website has three books side by side:

- The [Documentation](/en/books/blyss/), for those who build and configure a website.
- This [Demo Book](/en/books/demo/), a tour for authors and readers.
- [The Myst Compass](/en/books/myst/), on the language that Blyss shares with Myst and Jupyter Book.

The "Books" menu in the top bar lists them all. Each has its own start page, its own navigation and its own links to the previous and the next doc. These links never stray into another book. Each book also has a feed of its own for feed readers: this book's feed is [`/en/books/demo/feed.xml`](/en/books/demo/feed.xml).

## The code

Each folder in `_content/en/books/` is a book, and its name starts the addresses of its docs:

````text
_content/en/books/
├── blyss/            → /en/books/blyss/
│   └── index.md
└── demo/             → /en/books/demo/
    ├── index.md
    └── writing/
        ├── index.md
        └── books.md  → /en/books/demo/writing/books/
````

`books` in `blyss.config.js` sets their order in the menu:

````js
books: ["blyss", "demo"],
````

## How to

1. Choose a short name for the book, such as `guide`.
2. Create its start page: `npx blyss new doc --book guide --slug index "Guide"`.
3. Add docs to it: `npx blyss new doc --book guide "Getting started"`.
4. Add `"guide"` to `books` in `blyss.config.js` to set its place in the menu; without it, the book follows the others by name.

## Learn more

- [Several books](/en/books/blyss/authoring/books/#several-books) in the Documentation
