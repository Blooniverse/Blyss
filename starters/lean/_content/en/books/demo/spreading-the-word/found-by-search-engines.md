---
title: Found by search engines
description: The structured data, the sitemap and the feeds that each Blyss build writes for you.
order: 1
translationKey: demo-found
---

## Structured data on every page

Each page carries Schema.org JSON-LD in a single `@graph`: a post is a `BlogPosting`, a doc a `TechArticle`, each with its headline, its dates and its publisher. Search engines read it to show rich results, without any plugin.

## A sitemap and alternates

The build writes `sitemap.xml` with every page of every language, and links each page to its translations. A search engine thus shows your German readers the German page and your English readers the English one.

## Feeds for your followers

Each language gets an RSS feed of its posts, and each book a feed of its docs. Readers who follow your website in a feed reader see each new post without visiting it.

:::{note}
Set `site.baseUrl` in `blyss.config.js` before you publish: the canonical URLs, the sitemap and the JSON-LD all use it.
:::
