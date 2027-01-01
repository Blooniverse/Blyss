---
title: Live-Vorschau
description: Speichern Sie eine Datei, und Ihr Browser zeigt die Änderung einen Augenblick später, Entwürfe inklusive.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 8
translationKey: demo-writing-live-preview
tags: [schreiben, cli, vorschau, entwürfe, local-first]
---

Schreiben fällt leichter, wenn Sie das Ergebnis sehen. Mit der Live-Vorschau läuft Ihre Website auf Ihrem eigenen Rechner. Nach jedem Speichern einer Datei erstellt Blyss die Website neu, und Ihr Browser lädt die Seite von selbst neu.

## So sieht es aus

```{image} /assets/img/blyss/books/demo/writing/live-preview.svg
:alt: Ein Editor und ein Browser nebeneinander, verbunden durch einen kreisförmigen Pfeil
:width: 60%
:align: center
```

Stellen Sie Editor und Browser nebeneinander. Starten Sie die Vorschau im Ordner Ihrer Website, und sie sagt Ihnen, wo Sie hinsehen sollen:

````text
$ npm run dev
Blyss is serving public/ on port 3000 of 127.0.0.1: http://127.0.0.1:3000/
Blyss is watching the sources of the website and rebuilds it with its drafts after each change.
````

Speichern Sie dann eine Änderung: Das Terminal bestätigt sie, und der Browser zeigt sie:

````text
Rebuilt: Blyss built 63 localized page(s), including 1 draft(s).
````

Stimmt etwas nicht, etwa ein Datum, das keines ist? Dann zeigt die Seite im Browser stattdessen die Meldung von Blyss, bis Ihr nächstes Speichern den Fehler behebt.

## Der Code

`npm run dev` ist eines der Skripte jeder Website, die `blyss init` anlegt, in ihrer `package.json`:

````json
"scripts": {
  "build": "blyss build",
  "dev": "blyss serve --watch --drafts"
}
````

## So geht's

1. Öffnen Sie ein Terminal im Ordner Ihrer Website.
2. Führen Sie `npm run dev` aus und öffnen Sie `http://127.0.0.1:3000/` in Ihrem Browser.
3. Bearbeiten Sie eine Seite, einen Beitrag, ein Dokument, eine Vorlage oder `blyss.config.js` und speichern Sie: Die geöffneten Seiten laden neu.
4. Drücken Sie `Strg+C` im Terminal, um die Vorschau zu beenden.

## Mehr erfahren

- [Befehle](/de/books/blyss/installation/#befehle) in der Dokumentation, mit allen Optionen von `blyss serve`
