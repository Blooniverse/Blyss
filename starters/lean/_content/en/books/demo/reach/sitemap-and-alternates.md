---
title: Sitemap and language alternates
description: The build lists every page in a sitemap and links each page to its translations, so that search engines show readers their own language.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-reach-sitemap
tags: [seo, languages, sitemap]
---

A search engine shows each reader the right page if it knows all your pages and how they belong together. Your German readers get the German page, your English readers the English one. With every build, Blyss tells the search engine what it needs to know for that.

## See it

The build writes `sitemap.xml` at the root of the website. It lists every page in every language, except the 404 pages, and names the translations of each. This doc's entry:

```xml
<url>
  <loc>https://example.com/en/books/demo/reach/sitemap-and-alternates/</loc>
  <xhtml:link rel="alternate" hreflang="en" href="https://example.com/en/books/demo/reach/sitemap-and-alternates/"/>
  <xhtml:link rel="alternate" hreflang="de" href="https://example.com/de/books/demo/reichweite/sitemap-und-sprachversionen/"/>
  <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/en/books/demo/reach/sitemap-and-alternates/"/>
</url>
```

A dated page gets a `<lastmod>` as well, from its `dateModified` or its `date`. The head of every page names the same alternates, beside its canonical URL:

```html
<link rel="canonical" href="https://example.com/en/books/demo/reach/sitemap-and-alternates/">
<link rel="alternate" hreflang="en" href="https://example.com/en/books/demo/reach/sitemap-and-alternates/">
<link rel="alternate" hreflang="de" href="https://example.com/de/books/demo/reichweite/sitemap-und-sprachversionen/">
<link rel="alternate" hreflang="x-default" href="https://example.com/en/books/demo/reach/sitemap-and-alternates/">
```

`x-default` is the page in the default language, for readers of any other language. The language switcher in the top bar follows the same links: switch to Deutsch to read this doc in German.

## The code

One shared `translationKey` makes two files translations of each other. The front matter of this doc and of its German translation:

```yaml
# _content/en/books/demo/reach/sitemap-and-alternates.md
title: Sitemap and language alternates
translationKey: demo-reach-sitemap

# _content/de/books/demo/reichweite/sitemap-und-sprachversionen.md
title: Sitemap und Sprachversionen
translationKey: demo-reach-sitemap
```

## How to

1. Set `site.baseUrl` in `blyss.config.js` to the public URL of your website: the sitemap and the links use it.
2. Give a page and its translations the same `translationKey`.
3. Replace the `Sitemap:` URL in `static/robots.txt` with that of your website, so that search engines find the sitemap.
4. Optionally, submit `sitemap.xml` to the webmaster tools of a search engine.

## Learn more

- [Deployment and SEO: before production](/en/books/blyss/deployment/#before-production)
- [Translations](/en/books/blyss/authoring/translations/)
