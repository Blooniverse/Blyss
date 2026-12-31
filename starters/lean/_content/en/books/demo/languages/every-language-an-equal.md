---
title: Every language an equal
description: Each language has its own directory of content, its own texts and clean URLs, and visitors reach the default one from the root.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: demo-languages-equal
tags: [languages]
---

In a Blyss website, no language is a translation layer on top of another. Each one has its own content and its own addresses, so you can write for your German readers as freely as for your English ones.

## See it

This doc lives in the English part of the website, and its address says so: it starts with `/en/`. Its German counterpart starts with `/de/` and has a German name. Here is how the files of a website turn into its pages:

```text
_content/en/pages/privacy.md                  →  /en/pages/privacy/
_content/de/pages/datenschutz.md              →  /de/pages/datenschutz/
_content/en/posts/000000-init-hello-world.md  →  /en/posts/000000-init-hello-world/
_content/de/posts/000000-init-hallo-welt.md   →  /de/posts/000000-init-hallo-welt/
```

The root of the website, `/`, has no page of its own. It leads visitors to the default language with a temporary redirect, the HTTP status 302:

```text
GET /
HTTP/1.1 302 Found
Location: /en/
```

Try it: [the root of this website](/) takes you to the English home page, since English is its default language.

## The code

Two settings in `blyss.config.js` decide which languages there are and which one the root leads to:

```js
site: {
  defaultLanguage: "en", // the language of / and /404.html
  languages: {
    en: { label: "English", locale: "en", /* … */ },
    de: { label: "Deutsch", locale: "de", /* … */ }
  }
}
```

## How to

- Write each text in `_content/<language>/`, such as `_content/en/` and `_content/de/`.
- Name the files in each language as its readers would: the name of a file becomes its URL.
- Choose the language that `/` leads to with `site.defaultLanguage`; without it, the first language is the default.
- Publish with a host that Blyss writes the redirect for, or set up the redirect yourself.

## Learn more

- [Configuration and languages](/en/books/blyss/configuration/#languages)
- [The files of the hosts](/en/books/blyss/deployment/#files-of-the-hosts)
