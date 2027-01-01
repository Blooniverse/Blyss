---
title: Book navigation
description: The side navigation, "On this page" and the links to the previous and the next doc – all made from your folders and headings.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 5
translationKey: demo-writing-navigation
tags: [navigation, authoring, books]
---

A long book needs good signposts. Blyss sets them up from what you write anyway: your folders and your headings, so your readers always know where they are and where to go next.

## See it

Look around this doc: everything that helps you find your way here was made by Blyss.

### The side navigation

On a wide screen, the navigation stays beside the text while you scroll; on a narrow one, it sits above the text. It lists the start page of the book, followed by its chapters and docs; it also highlights the doc you are reading. However long the book, the navigation keeps that doc in view: it opens where you left it and never makes you scroll back down to find your place.

### On this page

"On this page" lists the `##` headings of this doc, each with its `###` headings (such as this one). Each entry leads straight to its heading. In a wide window, the list stays beside the text; with less room, a button at the top right opens it. On an upright phone, it is a box above the text. Pages and posts have the same list.

### Previous and next

At the bottom, two links lead to the previous and the next doc in the order of the navigation. That way, a reader can go through the whole book from cover to cover.

## The code

A chapter, such as this one, is a folder with an `index.md` as its start page. The `order` in the front matter of each file sets its place:

````text
_content/en/books/demo/
├── index.md             the start page of the book
└── writing/             a chapter
    ├── index.md         order: 1, the start page of the chapter
    ├── books.md         order: 4
    └── book-navigation.md   order: 5
````

````markdown
---
title: Book navigation
description: The side navigation, "On this page" and the links to the previous and the next doc.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-writing-navigation
tags: [navigation, authoring, books]
---

A long book needs good signposts.

## See it

### The side navigation
````

## How to

1. Group the docs of a chapter in a folder, and give the folder an `index.md` with the title of the chapter.
2. Number the docs with `order`, from `1`: lower numbers come first.
3. Use `##` and `###` headings: they make up "On this page".
4. Keep headings short, since "On this page" lists them.

## Learn more

- [Navigation](/en/books/blyss/authoring/books/navigation/) in the Documentation
- [Adding a section](/en/books/blyss/authoring/books/docs/#adding-a-section), the folders of a book
