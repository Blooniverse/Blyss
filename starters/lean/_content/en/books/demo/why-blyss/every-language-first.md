---
title: Every language first
description: Blyss treats each language of a website as an equal, from the URL to the search engine.
order: 2
translationKey: demo-languages
---

## Equals, not afterthoughts

In Blyss, each language has its own directory of content, its own clean URLs, such as `/en/books/demo/` and `/de/books/demo/`, and its own texts, written for its readers. No language is a translation layer on top of another.

## Linked by one key

Pages that say the same thing in different languages share a `translationKey`. Blyss uses it to link them: the language switcher leads to the same page in the other language, and search engines learn of the versions through hreflang links. `blyss check` lists the pages that still lack a translation, with the command that creates each one.

## As many as you need

The starter comes in English and German, but Blyss takes its languages, their order and the default language from `blyss.config.js`. Add a third language there and in `_content/`, and the website grows with it.
