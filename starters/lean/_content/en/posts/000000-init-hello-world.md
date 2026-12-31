---
title: Hello Blyss
description: Small source. Big expression.
date: 2000-01-01
authors:
  - name: Blooniverse
    by: organization
translationKey: 000000-init-hello-world
tags: [blyss, markdown]
---

![Blyss illustration](/assets/img/blyss/blyss-showcase-github.svg)

## Your words, your website

This post lives in `_content/en/posts/000000-init-hello-world.md` and appears at `/en/posts/000000-init-hello-world/`. Its front-matter `tags` make it discoverable under `/en/tags/`; the [post archive](/en/posts/) brings your writing together.

## One story, many languages

Give translated pages or posts the same `translationKey`. Their filenames and clean URLs can differ: this post's German counterpart is `000000-init-hallo-welt.md`, at `/de/posts/000000-init-hallo-welt/`. Blyss links the available versions in the language switcher and adds `hreflang` for search engines. It also declares each page's language in its JSON-LD graph. No translation? Only the available language appears.

English and German are the defaults, not the limit. [Add the languages you need](/en/books/blyss/configuration/#languages).
