---
title: Navigation
description: How Blyss links the docs and their headings.
order: 2
translationKey: blyss-navigation
---

## Navigation

The navigation lists the start page of the documentation first. Its docs and sections follow, sorted by `order` and title. Each section lists its own docs and sections in the same way. The navigation highlights the current doc. On wide screens, it scrolls on its own beside the doc. There, the starter's `static/assets/js/book-navigation.js` keeps the current doc in view: each doc opens the navigation where the doc before in the same book left it. The script then scrolls it only as far as needed. The links below each doc lead to the previous and the next doc in the navigation.

## Headings

Each heading of a doc gets an id from its text, as on Github: this one is `#headings`. A [label](/en/books/blyss/authoring/labels-numbers-references/#labels) above a heading gives it an id of your choice. The table of contents at the top lists the second-level headings, each with its third-level headings.

### Tips

- Start the text below the title with a second-level heading: the title is the doc's first-level heading.
- Keep headings short, since the table of contents lists them.

## Templates

`templates/book.html` arranges the docs: navigation, title, table of contents, text and the links to the previous and the next doc. Its placeholders are named `bookNavigation`, `bookToc` and `bookPager`, each in double curly braces. Without this template, docs use `templates/page.html`.
