---
title: Von Suchmaschinen gefunden
description: Die strukturierten Daten, die Sitemap und die Feeds, die jeder Build von Blyss für Sie schreibt.
order: 1
translationKey: demo-found
---

## Strukturierte Daten auf jeder Seite

Jede Seite trägt Schema.org-JSON-LD in einem einzigen `@graph`: Ein Beitrag ist ein `BlogPosting`, ein Dokument ein `TechArticle`, jeweils mit Überschrift, Datum und Herausgeber. Suchmaschinen lesen es für erweiterte Suchergebnisse, ganz ohne Plugin.

## Eine Sitemap und Alternativen

Der Build schreibt `sitemap.xml` mit jeder Seite jeder Sprache und verknüpft jede Seite mit ihren Übersetzungen. So zeigt eine Suchmaschine Ihren deutschen Leserinnen und Lesern die deutsche Seite und Ihren englischen die englische.

## Feeds für Ihr Publikum

Jede Sprache erhält einen RSS-Feed ihrer Beiträge und jedes Buch einen Feed seiner Dokumente. Wer Ihrer Website in einem Feedreader folgt, sieht jeden neuen Beitrag, ohne vorbeizuschauen.

:::{note}
Setzen Sie `site.baseUrl` in `blyss.config.js`, bevor Sie veröffentlichen: Die kanonischen URLs, die Sitemap und das JSON-LD verwenden es.
:::
