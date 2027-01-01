---
title: Eine Packliste mit Preact
description: Ein kleines, fertig gebautes Widget mit dem npm-Paket Preact, für das Ihre Website weder das Paket noch ein Werkzeug zum Bauen braucht.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: demo-widgets-packing-list
tags: [widgets, interaktiv, javascript, react]
---

Tausende fertige Pakete in Javascript stehen frei zur Verfügung, und ein Widget kann auf ihnen aufbauen. Dieses verwendet [Preact](https://preactjs.com/), einen kleinen Verwandten von React. Preact zeichnet eine Liste neu, sobald sich etwas darauf ändert. Das Paket steckt schon in der Datei des Widgets: Sie installieren nichts.

## So sieht es aus

Haken Sie Eingepacktes ab, ergänzen Sie Fehlendes und entfernen Sie, was zu Hause bleibt:

```{anywidget} /widgets/blyss/packing-list/packing-list.mjs
:css: /widgets/blyss/packing-list/packing-list.css

{
  "title": "Ein Tag am See",
  "items": ["Handtücher", "Sonnencreme", "die Picknickdecke", "ein gutes Buch"],
  "packed": "{count} von {total} eingepackt",
  "done": "Alles eingepackt. Auf zum See!",
  "add": "Was noch?",
  "button": "Hinzufügen",
  "remove": "{item} entfernen"
}
```

## Der Code

Der Block sieht aus wie der jedes anderen Widgets. Ob ein Widget ein Paket verwendet, spielt für Ihren Text keine Rolle:

````markdown
```{anywidget} /widgets/blyss/packing-list/packing-list.mjs
:css: /widgets/blyss/packing-list/packing-list.css

{
  "title": "Ein Tag am See",
  "items": ["Handtücher", "Sonnencreme", "die Picknickdecke", "ein gutes Buch"],
  "packed": "{count} von {total} eingepackt",
  "done": "Alles eingepackt. Auf zum See!",
  "add": "Was noch?",
  "button": "Hinzufügen",
  "remove": "{item} entfernen"
}
```
````

Alle Wörter stehen in den Daten. Für `{count}`, `{total}` und `{item}` setzt das Widget die passenden Werte ein.

## So geht's

1. Kopieren Sie den Block oben in eine Seite. Der Starter hat `packing-list.mjs` und `packing-list.css` in `widgets/blyss/packing-list/`.
2. Schreiben Sie einen eigenen `title` und eigene `items`.
3. Übersetzen Sie für eine andere Sprache auch die übrigen Texte, wie es die [englische Übersetzung](/en/books/demo/widgets/packing-list/) dieses Dokuments tut.

Die Seite behält keine Änderungen: Lädt sie neu, beginnt die Liste von vorn. Komprimiert umfasst das Widget mit Preact etwa 7 Kilobyte.

### Das Widget selbst ändern

Seine Quelle ist `widgets/blyss/sources/packing-list.jsx`: etwa 50 Zeilen in JSX, das HTML innerhalb von Javascript schreibt. Haben Sie sie geändert, machen Sie die fertige Datei neu:

```bash
npm install --no-save preact@11.3.0 esbuild@0.28.2
npx esbuild widgets/blyss/sources/packing-list.jsx --bundle --format=esm --jsx=automatic --minify --outfile=widgets/blyss/packing-list/packing-list.mjs
```

## Mehr erfahren

- [Widgets](/de/books/demo/widgets/), mit einem Rezept, das kein Paket braucht
- [Widgets mit Paketen und React](/de/books/blyss/komponenten/widgets-mit-paketen/) und wie Blyss solche Widgets für Sie bauen kann
