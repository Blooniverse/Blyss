---
title: Navigation
description: How Blyss links the docs and their headings.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 2
translationKey: blyss-navigation
tags: [navigation, books, templates]
---

## Navigation

The navigation lists the start page of the documentation first. Its docs and sections follow, sorted by `order` and title. Each section lists its own docs and sections in the same way. The navigation highlights the current doc. On wide screens, it scrolls on its own beside the doc. There, the starter's `static/assets/js/book-navigation.js` keeps the current doc in view: each doc opens the navigation where the doc before in the same book left it. The script then scrolls it only as far as needed. The links below each doc lead to the previous and the next doc in the navigation.

## Headings

The headings of pages, posts and docs get ids from their text – as on Github. This one is `#headings`. A [label](/en/books/blyss/authoring/labels-numbers-references/#labels) above a heading gives it an id of your choice. The table of contents lists the second-level headings, each with its third-level headings.

Its place depends on the room beside the text:

- **Wide windows** show it to the right of the text, where it stays in view.
- **Landscape windows with less room** show a button at the top right instead. It opens the table of contents over the text. A click on an entry or beside it closes it again, as does the Escape key.
- **Narrow and upright windows** show it as a box above the text, as does a printed text.

Chrome and the browsers based on it set the section that you are reading in bold. The starter's `static/assets/js/page-outline.js` makes the button; without Javascript, the box above the text takes its place. Wide windows need no script.

### Tips

- Write the headings of the text from the second level on: the title is its first-level heading.
- Keep headings short, since the table of contents lists them.

## Templates

`templates/book.html` arranges the docs: navigation, title, table of contents, text and the links to the previous and the next doc. Its placeholders are named `bookNavigation`, `bookToc` and `bookPager`, each in double curly braces. Without this template, docs use `templates/page.html`.
