---
title: Widgets
description: Ein kleines interaktives Programm auf einer Seite mit der Direktive {anywidget} von Myst, etwa ein Rezept, das mit Ihrer Gästezahl wächst.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-02
order: 3
translationKey: demo-widgets
tags: [visualisierung, widgets, myst, interaktiv, javascript]
---

Manchmal soll eine Seite selbst etwas tun: ein Rezept umrechnen, einen Preis umwandeln, würfeln. Ein *Widget* ist ein solches kleines Programm, eine Datei mit Javascript, die Sie oder andere geschrieben haben. Ihr Text nennt die Datei und gibt ihr die Daten, und die Seite erweckt sie zum Leben.

## So sieht es aus

Wie viele Gäste kommen? Ändern Sie die Zahl, und die Mengen folgen:

```{anywidget} /widgets/blyss/recipe/recipe.mjs
:css: /widgets/blyss/recipe/recipe.css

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

Die erste Zeile nennt die Datei des Widgets und `:css:` sein Stylesheet; der Text enthält seine Daten in JSON:

````markdown
```{anywidget} /widgets/blyss/recipe/recipe.mjs
:css: /widgets/blyss/recipe/recipe.css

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

1. Legen Sie die Dateien des Widgets in `widgets/` oder einem Verzeichnis darin ab, wie der Starter `recipe.mjs` und `recipe.css` in `widgets/blyss/recipe/`.
2. Nennen Sie die Datei hinter `{anywidget}` und ihr Stylesheet (falls sie eines hat) in `:css:`.
3. Schreiben Sie unter eine Leerzeile in JSON die Daten, die das Widget erwartet. Namen und Texte stehen in doppelten Anführungszeichen, und nach dem letzten Eintrag steht kein Komma.
4. Führen Sie `npx blyss check` aus: Es meldet, wenn eine Datei fehlt oder die Daten kein gültiges JSON sind.

Das Widget lädt, wenn es in die Nähe des Fensters kommt. Ohne Javascript steht ein kurzer Text an seiner Stelle.

## In diesem Kapitel

1. [Eine Packliste mit Preact](/de/books/demo/widgets/packliste/): ein Widget, gebaut mit einem Paket von npm; Ihre Website braucht keines.
2. [Ein Sonnensystem zum Erkunden](/de/books/demo/widgets/sonnensystem/): ein großes Widget mit den Planeten in drei Dimensionen an jedem Datum.
3. [Ein Modell aus Blender](/de/books/demo/widgets/modell-aus-blender/): Ihr eigenes 3D-Modell auf einer Seite, zum Drehen und Ansehen von allen Seiten.

## Mehr erfahren

- [Widgets in der Dokumentation](/de/books/blyss/komponenten/#widgets), mit einem Widget zum Selbstschreiben
- [Widgets in Myst](https://mystmd.org/guide/widgets), das dieselbe Direktive liest
