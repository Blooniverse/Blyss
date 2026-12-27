---
title: Markdown kopieren
description: Ein Klick kopiert das Markdown eines Dokuments, bereit für Ihre Notizen, eine E-Mail oder einen KI-Assistenten.
order: 6
translationKey: demo-writing-copy-markdown
---

Sie möchten ein Dokument in Ihren Notizen zitieren, es für Ihre eigene Website anpassen oder einem KI-Assistenten Fragen dazu stellen? Der Button **Markdown kopieren** legt den Text des Dokuments in Ihre Zwischenablage. Sie erhalten ihn als das schlichte Markdown, in dem er geschrieben ist.

## So sieht es aus

Der Button steht direkt unter dem Titel dieses Dokuments. Klicken Sie darauf und fügen Sie den Text in einen beliebigen Editor ein: Sie erhalten den Titel als Überschrift und darunter den Text, mit seinen Überschriften, Listen und seinem Code. Front Matter und Navigation bleiben zurück.

Der Button erscheint in jedem Dokument jedes Buchs, nicht auf Seiten oder in Beiträgen. Das Kopieren braucht eine sichere Verbindung (HTTPS oder Ihren eigenen Rechner während der [Live-Vorschau](/de/books/demo/schreiben/live-vorschau/)) und einen Browser, der es erlaubt. Andernfalls weist der Button darauf hin.

## Der Code

Hier gibt es nichts zu schreiben: Die Buchvorlage des Starters enthält den Button. Was Sie einfügen, sieht so aus und beginnt mit dem Titel des Dokuments:

````markdown
# Markdown kopieren

Sie möchten ein Dokument in Ihren Notizen zitieren, es für Ihre eigene Website anpassen oder einem KI-Assistenten Fragen dazu stellen?
````

Seine Beschriftung stammt aus `copyMarkdown` in den `labels` jeder Sprache in `blyss.config.js`:

````js
copyMarkdown: "Markdown kopieren",
markdownCopied: "Markdown kopiert.",
````

## So geht's

1. Öffnen Sie ein beliebiges Dokument eines Buchs.
2. Klicken Sie unter seinem Titel auf **Markdown kopieren**.
3. Fügen Sie den Text ein, wo Sie möchten.
4. Komponentenblöcke und andere Direktiven wie `{recentPosts}` kommen so an, wie sie geschrieben sind, nicht als das, was sie zeigen.

## Mehr erfahren

- [Dokumente: Front Matter](/de/books/blyss/verfassen/buecher/dokumente/#front-matter), was der Button kopiert
