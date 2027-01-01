---
title: Vega-Lite charts
description: Turn your own figures into bar, line and other charts with Vega-Lite, as wide as the text and with a title.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 8
translationKey: demo-components-vega-lite
tags: [visualisation, data-visualisation, components, diagrams, vega-lite]
---

Let your figures speak: describe a chart in a few lines, and Vega-Lite draws it. The chart gets axes, colours and a tooltip for every bar. The data can stand right in the page.

## See it

```{componentVegaLite}
---
title: Hours of sunshine at the lake
---
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "width": "container",
  "height": 200,
  "data": {
    "values": [
      { "month": "Jan", "hours": 60 },
      { "month": "Feb", "hours": 90 },
      { "month": "Mar", "hours": 140 },
      { "month": "Apr", "hours": 190 },
      { "month": "May", "hours": 220 },
      { "month": "Jun", "hours": 240 },
      { "month": "Jul", "hours": 260 },
      { "month": "Aug", "hours": 235 },
      { "month": "Sep", "hours": 180 },
      { "month": "Oct", "hours": 120 },
      { "month": "Nov", "hours": 65 },
      { "month": "Dec", "hours": 50 }
    ]
  },
  "mark": { "type": "bar", "tooltip": true },
  "encoding": {
    "x": { "field": "month", "type": "ordinal", "sort": null, "title": "Month" },
    "y": { "field": "hours", "type": "quantitative", "title": "Hours of sunshine" }
  }
}
```

## The code

````markdown
```{componentVegaLite}
---
title: Hours of sunshine at the lake
---
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "width": "container",
  "height": 200,
  "data": {
    "values": [
      { "month": "Jan", "hours": 60 },
      { "month": "Feb", "hours": 90 },
      { "month": "Mar", "hours": 140 },
      { "month": "Apr", "hours": 190 },
      { "month": "May", "hours": 220 },
      { "month": "Jun", "hours": 240 },
      { "month": "Jul", "hours": 260 },
      { "month": "Aug", "hours": 235 },
      { "month": "Sep", "hours": 180 },
      { "month": "Oct", "hours": 120 },
      { "month": "Nov", "hours": 65 },
      { "month": "Dec", "hours": 50 }
    ]
  },
  "mark": { "type": "bar", "tooltip": true },
  "encoding": {
    "x": { "field": "month", "type": "ordinal", "sort": null, "title": "Month" },
    "y": { "field": "hours", "type": "quantitative", "title": "Hours of sunshine" }
  }
}
```
````

## How to

- Write the chart's specification in JSON, in a fenced code block in the language `vega-lite`. The build stops with a message if the JSON is invalid.
- `"width": "container"` makes the chart as wide as the text.
- Put the figures in `"data": { "values": [...] }`, or link a file with `"data": { "url": "..." }`.
- Name the block `{componentVegaLite}` to give the chart a `title` below it, as above.
- Vega-Lite comes from a content delivery network by default; you can also [host the diagram libraries yourself](/en/books/blyss/components/#host-diagram-libraries-yourself).

## Learn more

- [Complex charts in the Documentation](/en/books/blyss/authoring/markdown-spice/#complex-charts)
