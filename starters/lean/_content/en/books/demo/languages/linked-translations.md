---
title: Linked translations
description: One translationKey joins the versions of a page, so that readers can switch language and search engines find each version.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-languages-linked
tags: [languages, seo, front matter]
---

Readers who arrive in the wrong language reach the right one in a single click. They stay on the very page they were reading. Search engines learn about every version too, so each language finds its own audience.

## See it

In the language switcher of the top bar, choose Deutsch: you land on the German version of this very doc, not on the German home page. Both versions share one key, and Blyss does the rest.

![Two versions of one page, side by side, with arrows that lead from each to the other](/assets/img/blyss/books/demo/languages/linked-pages.svg)

Blyss names each version as an `hreflang` alternate for search engines, both in the head of the page and in `sitemap.xml`. The version in the default language also stands in for every other language, as `x-default`:

```html
<link rel="alternate" hreflang="en" href="https://example.com/en/books/demo/languages/linked-translations/">
<link rel="alternate" hreflang="de" href="https://example.com/de/books/demo/sprachen/verknuepfte-uebersetzungen/">
<link rel="alternate" hreflang="x-default" href="https://example.com/en/books/demo/languages/linked-translations/">
```

## The code

The front matter of this doc in English, `languages/linked-translations.md`:

```yaml
---
title: Linked translations
translationKey: demo-languages-linked
---
```

And of its German version, `sprachen/verknuepfte-uebersetzungen.md`, with a German title and a German file name:

```yaml
---
title: Verknüpfte Übersetzungen
translationKey: demo-languages-linked
---
```

## How to

1. Give a page, post or doc a `translationKey` in its front matter.
2. Give its translation in each other language the same `translationKey`, with a title and a file name of its own.
3. Use each key once per language: two pages of one language with the same key stop the build.
4. Build: the language switcher and the `hreflang` alternates link the versions by themselves.

## Learn more

- [Linking translations](/en/books/blyss/authoring/translations/#linking-translations)
