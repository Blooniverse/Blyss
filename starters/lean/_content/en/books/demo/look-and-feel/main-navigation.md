---
title: Main navigation
description: The links of the top bar in every language, a menu of the books and icons for links to other websites.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-look-navigation
tags: [navigation, configuration, languages, books]
---

The top bar takes your readers everywhere that matters, in their own language. You list the links once, and Blyss finds the right page in every language. It marks the page that the reader is on and leaves out a link that a language lacks.

## See it

Look at the top of this page:

```{figure} /assets/img/blyss/books/demo/look/main-navigation.svg
:alt: A sketch of the top bar. It shows the logo, links with the current one marked, an icon link, the search field and the language switcher. The menu of the books is open below its button.
:width: 80%
:align: center

The top bar with the menu of the books open.
```

- **Home**, **Posts**, **Tags** and **About** each link a page of this website in English; switch to German, and they lead to the German pages.
- **Books** is a menu because this website has several books, such as the Documentation and this Demo Book. It is in bold while you read a doc of any of them. A click elsewhere or Escape closes it.
- **The Github mark** is a link to another website, shown as an icon. Screen readers read its label, "Blyss on Github".

## The code

The starter's links, in `blyss.config.js`:

```js
mainNavigation: [
  { translationKey: "home", label: "home" },
  { translationKey: "blyss:posts", label: "posts" },
  { translationKey: "blyss:tags", label: "tags" },
  { translationKey: "blyss:books", label: "books" },
  { translationKey: "about", label: "about" },
  { href: "https://github.com/Blooniverse/Blyss", label: "github", icon: "/assets/img/blyss/github.svg" }
],
```

## How to

1. Link a page, a post or a doc by its `translationKey`; `blyss:posts` links the archive of the posts, `blyss:tags` the tags.
2. Add `blyss:books` for the books: one book makes a link, several make a menu.
3. Link another website with `href`, and give it a `label`.
4. Name a label of `site.languages` in `label` for the text of a link in every language. Without one, a link to a page shows the page's title.
5. Add `icon` with the path of an image in `static/` to show the image instead of the text.

## Learn more

- [Main navigation](/en/books/blyss/configuration/#main-navigation)
