---
title: Eine Packliste mit Preact
description: Ein kleines Widget, das mit dem npm-Paket Preact gebaut und schon fertig ist, sodass Ihre Website weder das Paket noch ein Werkzeug zum Bauen braucht.
order: 12
translationKey: demo-components-packing-list
---

Tausende fertige Pakete in Javascript stehen frei zur Verfügung, und ein Widget kann auf ihnen aufbauen. Dieses verwendet [Preact](https://preactjs.com/), einen kleinen Verwandten von React, der eine Liste neu zeichnet, sobald sich etwas darauf ändert. Das Paket steckt schon in der Datei des Widgets: Sie installieren nichts.

## So sieht es aus

Haken Sie ab, was in der Tasche ist, ergänzen Sie, was fehlt, und entfernen Sie, was zu Hause bleibt:

```{anywidget} /widgets/packing-list.mjs
:css: /widgets/packing-list.css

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
```{anywidget} /widgets/packing-list.mjs
:css: /widgets/packing-list.css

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

Alle Wörter stehen in den Daten. `{count}`, `{total}` und `{item}` stehen für das, was das Widget einsetzt.

## So geht's

1. Kopieren Sie den Block oben in eine Seite. Der Starter hat `packing-list.mjs` und `packing-list.css` in `widgets/`.
2. Schreiben Sie einen eigenen `title` und eigene `items`.
3. Übersetzen Sie für eine andere Sprache auch die übrigen Texte, wie es die [englische Übersetzung](/en/books/demo/components/packing-list/) dieses Dokuments tut.

Die Seite behält keine Änderungen: Lädt sie neu, beginnt die Liste von vorn. Das Widget umfasst mit Preact etwa 7 Kilobyte, komprimiert.

### Das Widget selbst ändern

Seine Quelle ist `widgets/sources/packing-list.jsx`, etwa 50 Zeilen in JSX, das HTML innerhalb von Javascript schreibt. Haben Sie sie geändert, machen Sie die fertige Datei neu:

```bash
npm install --no-save preact@11.3.0 esbuild@0.28.2
npx esbuild widgets/sources/packing-list.jsx --bundle --format=esm --jsx=automatic --minify --outfile=widgets/packing-list.mjs
```

## Mehr erfahren

- [Widgets](/de/books/demo/komponenten/widgets/), mit einem Rezept, das kein Paket braucht
- [Widgets mit Paketen und React](/de/books/blyss/komponenten/widgets-mit-paketen/) und wie Blyss solche Widgets für Sie bauen kann
