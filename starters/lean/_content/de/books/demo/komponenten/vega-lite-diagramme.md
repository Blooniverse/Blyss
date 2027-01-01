---
title: Vega-Lite-Diagramme
description: Machen Sie aus Ihren eigenen Zahlen Balken-, Linien- und andere Diagramme mit Vega-Lite, so breit wie der Text und mit Titel.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 8
translationKey: demo-components-vega-lite
tags: [visualisierung, datenvisualisierung, komponenten, diagramme, vega-lite]
---

Lassen Sie Ihre Zahlen sprechen: Beschreiben Sie ein Diagramm in wenigen Zeilen, und Vega-Lite zeichnet es. Das Diagramm erhält Achsen, Farben und einen Tooltip für jeden Balken. Die Daten können direkt in der Seite stehen.

## So sieht es aus

```{componentVegaLite}
---
title: Sonnenstunden am See
---
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "width": "container",
  "height": 200,
  "data": {
    "values": [
      { "month": "Jan", "hours": 60 },
      { "month": "Feb", "hours": 90 },
      { "month": "Mär", "hours": 140 },
      { "month": "Apr", "hours": 190 },
      { "month": "Mai", "hours": 220 },
      { "month": "Jun", "hours": 240 },
      { "month": "Jul", "hours": 260 },
      { "month": "Aug", "hours": 235 },
      { "month": "Sep", "hours": 180 },
      { "month": "Okt", "hours": 120 },
      { "month": "Nov", "hours": 65 },
      { "month": "Dez", "hours": 50 }
    ]
  },
  "mark": { "type": "bar", "tooltip": true },
  "encoding": {
    "x": { "field": "month", "type": "ordinal", "sort": null, "title": "Monat" },
    "y": { "field": "hours", "type": "quantitative", "title": "Sonnenstunden" }
  }
}
```

## Der Code

````markdown
```{componentVegaLite}
---
title: Sonnenstunden am See
---
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "width": "container",
  "height": 200,
  "data": {
    "values": [
      { "month": "Jan", "hours": 60 },
      { "month": "Feb", "hours": 90 },
      { "month": "Mär", "hours": 140 },
      { "month": "Apr", "hours": 190 },
      { "month": "Mai", "hours": 220 },
      { "month": "Jun", "hours": 240 },
      { "month": "Jul", "hours": 260 },
      { "month": "Aug", "hours": 235 },
      { "month": "Sep", "hours": 180 },
      { "month": "Okt", "hours": 120 },
      { "month": "Nov", "hours": 65 },
      { "month": "Dez", "hours": 50 }
    ]
  },
  "mark": { "type": "bar", "tooltip": true },
  "encoding": {
    "x": { "field": "month", "type": "ordinal", "sort": null, "title": "Monat" },
    "y": { "field": "hours", "type": "quantitative", "title": "Sonnenstunden" }
  }
}
```
````

## So geht's

- Schreiben Sie die Beschreibung des Diagramms in JSON in einen Codeblock in der Sprache `vega-lite`; ist das JSON ungültig, stoppt der Build mit einer Meldung.
- `"width": "container"` macht das Diagramm so breit wie den Text.
- Setzen Sie die Zahlen in `"data": { "values": [...] }`, oder verlinken Sie eine Datei mit `"data": { "url": "..." }`.
- Nennen Sie den Block `{componentVegaLite}`, um dem Diagramm wie oben einen `title` darunter zu geben.
- Vega-Lite kommt standardmäßig aus einem Content Delivery Network; Sie können die [Diagrammbibliotheken auch selbst hosten](/de/books/blyss/komponenten/#diagrammbibliotheken-selbst-hosten).

## Mehr erfahren

- [Komplexe Charts in der Dokumentation](/de/books/blyss/verfassen/markdown-wuerze/#komplexe-charts)
