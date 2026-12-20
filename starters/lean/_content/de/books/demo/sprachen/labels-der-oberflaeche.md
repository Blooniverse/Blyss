---
title: Labels der Oberfläche
description: Die Schaltflächen, Überschriften und Links, die Blyss um Ihre Texte ergänzt, sprechen die Sprache jeder Seite.
order: 5
translationKey: demo-languages-labels
---

Eine Seite ist mehr als ihr Text: Es gibt Schaltflächen, Überschriften von Listen und den Link zum nächsten Dokument. Blyss schreibt sie in der Sprache jeder Seite, aus Texten, die Sie an einer Stelle ändern können.

## So sieht es aus

Die Hinweisbox unten trägt einen Titel, den niemand in dieses Dokument geschrieben hat: Blyss nimmt ihn aus den Labels der Sprache, "Anmerkung" auf Deutsch und "Note" auf Englisch.

```{note}
Sehen Sie sich in diesem Dokument um: Die Schaltfläche "Markdown kopieren" unter seinem Titel, die Überschrift "Auf dieser Seite" seines Inhaltsverzeichnisses und das Wort "Zurück" im Link zum Dokument davor, an seinem Ende, stammen alle aus den Labels. Wechseln Sie zu English, und dort steht "Copy Markdown", "On this page" und "Previous".
```

## Der Code

Die Hinweisbox im Markdown dieses Dokuments, gekürzt:

````markdown
```{note}
Sehen Sie sich in diesem Dokument um: Die Schaltfläche "Markdown kopieren" unter seinem Titel, …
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
- Geben Sie jeder Sprache dieselben Labels: Fehlt einer Sprache ein Label, stoppt der Build mit einer Meldung, die es nennt.
- Ergänzen Sie eigene Labels, wie `github` im Starter, und nutzen Sie sie als Text eines Links in der Hauptnavigation.
- Fehlt ein Label, das Blyss erzeugt, etwa `note`, in allen Sprachen, erscheint es auf Englisch.

## Mehr erfahren

- [Sprachen in der Konfiguration](/de/books/blyss/konfiguration/#sprachen)
