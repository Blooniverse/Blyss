---
title: Widgets
description: Ein kleines interaktives Programm auf einer Seite, etwa ein Rezept, das mit der Zahl Ihrer Gäste wächst, mit der Direktive {anywidget} von Myst.
order: 11
translationKey: demo-components-widgets
---

Manchmal soll eine Seite selbst etwas tun: ein Rezept umrechnen, einen Preis umwandeln, würfeln. Ein *Widget* ist ein solches kleines Programm, eine Datei mit Javascript, die Sie oder andere geschrieben haben. Ihr Text nennt die Datei und gibt ihr die Daten, und die Seite erweckt sie zum Leben.

## So sieht es aus

Wie viele Gäste kommen? Ändern Sie die Zahl, und die Mengen folgen:

```{anywidget} /widgets/recipe.mjs
:css: /widgets/recipe.css

{
  "title": "Pfannkuchen",
  "label": "Portionen",
  "servings": 4,
  "ingredients": [
    { "name": "Mehl", "amount": 250, "unit": "g" },
    { "name": "Milch", "amount": 0.5, "unit": "l" },
    { "name": "Eier", "amount": 3 },
    { "name": "eine Prise Salz" }
  ]
}
```

## Der Code

Die erste Zeile nennt die Datei des Widgets, `:css:` sein Stylesheet, und der Text enthält seine Daten in JSON:

````markdown
```{anywidget} /widgets/recipe.mjs
:css: /widgets/recipe.css

{
  "title": "Pfannkuchen",
  "label": "Portionen",
  "servings": 4,
  "ingredients": [
    { "name": "Mehl", "amount": 250, "unit": "g" },
    { "name": "Milch", "amount": 0.5, "unit": "l" },
    { "name": "Eier", "amount": 3 },
    { "name": "eine Prise Salz" }
  ]
}
```
````

Dasselbe Widget dient jedem Rezept und jeder Sprache, denn alle seine Wörter stehen in den Daten.

## So geht's

1. Legen Sie die Dateien des Widgets in `widgets/` ab, wie `recipe.mjs` und `recipe.css` des Starters.
2. Nennen Sie die Datei hinter `{anywidget}` und ihr Stylesheet, falls sie eines hat, in `:css:`.
3. Schreiben Sie die Daten, die das Widget erwartet, unter eine Leerzeile, in JSON: Namen und Texte in doppelten Anführungszeichen, kein Komma nach dem letzten Eintrag.
4. Führen Sie `npx blyss check` aus: Es meldet, wenn eine Datei fehlt oder die Daten kein gültiges JSON sind.

Das Widget lädt, wenn es in die Nähe des Fensters kommt. Ohne Javascript steht ein kurzer Text an seiner Stelle.

## Mehr erfahren

- [Eine Packliste mit Preact](/de/books/demo/komponenten/packliste/), ein Widget, das mit einem Paket gebaut ist
- [Ein Sonnensystem zum Erkunden](/de/books/demo/komponenten/sonnensystem/), ein großes Widget
- [Widgets in der Dokumentation](/de/books/blyss/komponenten/#widgets), mit einem Widget zum Selbstschreiben
- [Widgets in Myst](https://mystmd.org/guide/widgets), das dieselbe Direktive liest
