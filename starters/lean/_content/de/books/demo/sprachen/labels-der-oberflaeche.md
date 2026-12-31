---
title: Labels der Oberfläche
description: Die Schaltflächen, Überschriften und Links, die Blyss um Ihre Texte ergänzt, sprechen die Sprache jeder Seite.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-languages-labels
tags: [sprachen, konfiguration]
---

Eine Seite ist mehr als ihr Text: Es gibt Schaltflächen, Überschriften von Listen und den Link zum nächsten Dokument. Blyss schreibt sie in der Sprache jeder Seite, aus Texten, die Sie an einer Stelle ändern können.

## So sieht es aus

Die Hinweisbox unten trägt einen Titel, den niemand in dieses Dokument geschrieben hat. Blyss nimmt ihn aus den Labels der Sprache: "Anmerkung" auf Deutsch und "Note" auf Englisch.

```{note}
Sehen Sie sich in diesem Dokument um. Neben seinem Titel steht die Schaltfläche "Markdown kopieren", und sein Inhaltsverzeichnis heißt "Auf dieser Seite". An seinem Ende steht "Zurück" im Link zum Dokument davor. All das stammt aus den Labels. Wechseln Sie zu English, und dort steht "Copy Markdown", "On this page" und "Previous".
```

## Der Code

Die Hinweisbox im Markdown dieses Dokuments, gekürzt:

````markdown
```{note}
Sehen Sie sich in diesem Dokument um. Neben seinem Titel steht die Schaltfläche "Markdown kopieren", …
```
````

Und ihre Labels, neben vielen anderen, in `site.languages` von `blyss.config.js`:

```js
en: {
  labels: {
    onThisPage: "On this page",
    copyMarkdown: "Copy Markdown",
    previous: "Previous",
    next: "Next",
    note: "Note"
  }
},
de: {
  labels: {
    onThisPage: "Auf dieser Seite",
    copyMarkdown: "Markdown kopieren",
    previous: "Zurück",
    next: "Weiter",
    note: "Anmerkung"
  }
}
```

## So geht's

- Suchen Sie das Label in `site.languages` von `blyss.config.js`, etwa `previous`, und ändern Sie seinen Text in jeder Sprache.
- Geben Sie jeder Sprache dieselben Labels: Fehlt einer Sprache ein Label, stoppt der Build und nennt es in seiner Meldung.
- Ergänzen Sie eigene Labels, wie `github` im Starter. Nutzen Sie sie als Text eines Links in der Hauptnavigation.
- Ein Label, das Blyss erzeugt (etwa `note`), erscheint auf Englisch, wenn Sie es in allen Sprachen weglassen.

## Mehr erfahren

- [Sprachen in der Konfiguration](/de/books/blyss/konfiguration/#sprachen)
