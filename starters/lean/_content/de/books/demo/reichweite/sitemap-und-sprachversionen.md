---
title: Sitemap und Sprachversionen
description: Der Build verzeichnet jede Seite in einer Sitemap und verknüpft sie mit ihren Übersetzungen, damit Suchmaschinen jede Sprache richtig zuordnen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-reach-sitemap
tags: [seo, sprachen, sitemap]
---

Eine Suchmaschine zeigt allen Lesenden die passende Seite, wenn sie alle Ihre Seiten und deren Zusammenhang kennt. Die deutschsprachige Leserschaft bekommt die deutsche Seite, die englischsprachige die englische. Bei jedem Build sagt Blyss der Suchmaschine, was sie dafür wissen muss.

## So sieht es aus

Der Build schreibt `sitemap.xml` an die Wurzel der Website. Sie verzeichnet jede Seite in jeder Sprache, außer den 404-Seiten, und nennt die Übersetzungen jeder Seite. Der Eintrag dieses Dokuments:

```xml
<url>
  <loc>https://example.com/de/books/demo/reichweite/sitemap-und-sprachversionen/</loc>
  <xhtml:link rel="alternate" hreflang="en" href="https://example.com/en/books/demo/reach/sitemap-and-alternates/"/>
  <xhtml:link rel="alternate" hreflang="de" href="https://example.com/de/books/demo/reichweite/sitemap-und-sprachversionen/"/>
  <xhtml:link rel="alternate" hreflang="x-default" href="https://example.com/en/books/demo/reach/sitemap-and-alternates/"/>
</url>
```

Eine datierte Seite erhält zusätzlich ein `<lastmod>`, aus ihrem `dateModified` oder ihrem `date`. Der Kopf jeder Seite nennt dieselben Sprachversionen, neben ihrer kanonischen URL:

```html
<link rel="canonical" href="https://example.com/de/books/demo/reichweite/sitemap-und-sprachversionen/">
<link rel="alternate" hreflang="en" href="https://example.com/en/books/demo/reach/sitemap-and-alternates/">
<link rel="alternate" hreflang="de" href="https://example.com/de/books/demo/reichweite/sitemap-und-sprachversionen/">
<link rel="alternate" hreflang="x-default" href="https://example.com/en/books/demo/reach/sitemap-and-alternates/">
```

`x-default` ist die Seite in der Standardsprache, für Lesende aller anderen Sprachen. Der Sprachwechsler in der oberen Leiste folgt denselben Links: Wechseln Sie zu English, um dieses Dokument auf Englisch zu lesen.

## Der Code

Ein gemeinsamer `translationKey` macht zwei Dateien zu Übersetzungen voneinander. Das Front Matter dieses Dokuments und seiner englischen Übersetzung:

```yaml
# _content/de/books/demo/reichweite/sitemap-und-sprachversionen.md
title: Sitemap und Sprachversionen
translationKey: demo-reach-sitemap

# _content/en/books/demo/reach/sitemap-and-alternates.md
title: Sitemap and language alternates
translationKey: demo-reach-sitemap
```

## So geht's

1. Setzen Sie `site.baseUrl` in `blyss.config.js` auf die öffentliche URL Ihrer Website: Die Sitemap und die Links verwenden sie.
2. Geben Sie einer Seite und ihren Übersetzungen denselben `translationKey`.
3. Ersetzen Sie die `Sitemap:`-URL in `static/robots.txt` durch die Ihrer Website, damit Suchmaschinen die Sitemap finden.
4. Reichen Sie `sitemap.xml` bei Bedarf in den Webmaster-Tools einer Suchmaschine ein.

## Mehr erfahren

- [Veröffentlichung: Vor der Veröffentlichung](/de/books/blyss/bereitstellung/#vor-der-veröffentlichung)
- [Übersetzungen](/de/books/blyss/verfassen/uebersetzungen/)
