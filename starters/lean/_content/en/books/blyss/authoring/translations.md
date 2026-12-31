---
title: Translations
description: How Blyss links the versions of a page in several languages.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: blyss-translations
tags: [languages, navigation]
---

## Linking translations

Each language has its own content in `_content/<language>/`. A page, a post or a doc shares its `translationKey` with its translations in the other languages:

```markdown
---
title: Hello World
translationKey: 261110-init-hello-world
---
```

Blyss links such pages in the language switcher. It also declares them to search engines as `hreflang` alternates, in the head of each page and in `sitemap.xml`. The translation in the default language is the `x-default` alternate as well, for the visitors of any other language.

The names of the files and of their directories may differ from language to language, and with them the URLs. In German, for example, `/en/posts/261110-hello-world/` is `/de/posts/261110-init-hallo-welt/`.

Within a language, each page has a key of its own: two pages of one language with the same key stop the build. A page without a translation shows only its own language in the language switcher.

## What every language needs

Every language needs its own:

- `pages/index.md` and `pages/about.md`, with the `translationKey` of the starter (`home` and `about`). The starter's [main navigation](/en/books/blyss/configuration/#main-navigation) links the home page and the about page by their `translationKey`.
- Start page for each book, such as `books/blyss/index.md`. The same navigation links the start pages of the books by `blyss:books`.
- Not-found page, `pages/404.md`.
- Components and cards of the [hero and the overlay](/en/books/blyss/templates/#hero-and-overlay), and texts of the [components](/en/books/blyss/components/).
- Labels in `blyss.config.js`.

## Generated pages

Blyss generates the archive of the posts, the tag index and the tag pages for each language. It links them across the languages by itself. The pages of a tag are linked only where their URLs end alike, as `/en/tags/blyss/` and `/de/tags/blyss/` do.

## Further languages

[Configuration and languages](/en/books/blyss/configuration/#languages) describes `site.languages`, the default language and how to add or remove a language.
