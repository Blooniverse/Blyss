---
title: Markdown kopieren
description: Ein Klick kopiert das Markdown eines Dokuments, einer Seite oder eines Beitrags, bereit für Ihre Notizen, eine E-Mail oder einen KI-Assistenten.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 6
translationKey: demo-writing-copy-markdown
tags: [markdown, ki]
---

Sie möchten ein Dokument in Ihren Notizen zitieren, es für Ihre eigene Website anpassen oder einem KI-Assistenten Fragen dazu stellen? Der Button **Markdown kopieren** legt den Text des Dokuments in Ihre Zwischenablage. Sie erhalten ihn als das schlichte Markdown, in dem er geschrieben ist.

## So sieht es aus

Der Button steht oben rechts in diesem Dokument, neben seinem Titel. Klicken Sie darauf und fügen Sie den Text in einen beliebigen Editor ein: Sie erhalten den Titel als Überschrift, die URL und darunter den Text, mit seinen Überschriften, Listen und seinem Code. Nennt ein Text Verfassende oder Daten, stehen sie vor der URL. So verraten Ihre Notizen stets, woher ein Text stammt. Front Matter und Navigation bleiben zurück.

Der Button erscheint in jedem Dokument, auf jeder Seite und in jedem Beitrag. Startseiten, Listen und 404-Seiten kommen ohne ihn aus. Das Kopieren braucht eine sichere Verbindung (HTTPS oder Ihren eigenen Rechner während der [Live-Vorschau](/de/books/demo/schreiben/live-vorschau/)) und einen Browser, der es erlaubt. Andernfalls weist der Button beim Klick darauf hin.

### Der Button und `index.md`

Der Text stammt aus einer Datei mit eigener URL, für KI-Agenten und andere Programme. Hängen Sie `index.md` an die URL der Seite an, wie beim [Markdown dieses Dokuments](/de/books/demo/schreiben/markdown-kopieren/index.md). Der Button kopiert diese Datei ohne das Front Matter an ihrem Anfang:

| | Der Button | `index.md` |
| --- | --- | --- |
| Für | Lesende, die den Text einfügen | Programme, die ihn abrufen |
| Beginnt mit | dem Titel als Überschrift, dem Untertitel und der URL, mit Verfassenden und Daten, falls der Text sie nennt | dem Front Matter (Titel, Untertitel, Beschreibung, URL, Sprache, Daten, Verfassende und Schlagwörter), dann demselben wie beim Button |
| Vorhanden bei | Dokumenten, Seiten und Beiträgen | diesen und den Startseiten, dort mit dem Hero |
| Braucht | einen Klick, Javascript und eine sichere Verbindung | nur die URL |

## Der Code

Hier gibt es nichts zu schreiben: Die Vorlagen des Starters enthalten den Button. Was Sie einfügen, sieht so aus und beginnt mit Titel, Verfasserangabe, Datum und URL des Dokuments:

````markdown
# Markdown kopieren

Blooniverse · 2027-01-01 · <https://example.com/de/books/demo/schreiben/markdown-kopieren/>

Sie möchten ein Dokument in Ihren Notizen zitieren, es für Ihre eigene Website anpassen oder einem KI-Assistenten Fragen dazu stellen?
````

Wurde ein Text nach seiner Veröffentlichung geändert, nennt die Zeile unter dem Titel beide Daten:

````markdown
Ada Example · 2026-11-10 (aktualisiert am 2026-11-12) · <https://example.com/de/posts/mein-beitrag/>
````

Die Beschriftung des Buttons stammt aus `copyMarkdown` in den `labels` jeder Sprache in `blyss.config.js`:

````js
copyMarkdown: "Markdown kopieren",
markdownCopied: "Markdown kopiert.",
````

## So geht's

1. Öffnen Sie ein beliebiges Dokument, eine Seite oder einen Beitrag.
2. Klicken Sie neben dem Titel auf **Markdown kopieren**.
3. Fügen Sie den Text ein, wo Sie möchten.
4. Komponentenblöcke und andere Direktiven wie `{recentPosts}` kommen so an, wie sie geschrieben sind, nicht als das, was sie zeigen.

## Mehr erfahren

- [Dokumente: Front Matter](/de/books/blyss/verfassen/buecher/dokumente/#front-matter), was der Button kopiert
- [Veröffentlichung: Für KI-Agenten und andere Programme](/de/books/blyss/bereitstellung/#für-ki-agenten-und-andere-programme)
