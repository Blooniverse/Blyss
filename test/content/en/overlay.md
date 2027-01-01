<!--
A comment, which no page shows.
-->

```{componentSlider}
---
title: Slider in the overlay
start: 1
end: 10000
steps:
  - value: 1
    description: A Start
  - value: 2500
    description: A Quarter
  - value: 5000
    description: A Half
  - value: 7500
    description: Three Quarters
  - value: 10000
    description: And Full
---

This title and this text are the overlay's own: they stand in the block of the slider in `_content/en/overlay.md`.
```

### In the overlay

::::{grid} 1 1 2 3

:::{card} First card
Text of the card.
:::

:::{card} Second card
Text of the card.
:::

:::{card} Third card
Text of the card.
:::

::::

<!--
```{componentGallery}
---
heightOverall: 8rem
heightCenter: 140%
heightExpanded: 70%
animationSpeedScrolling: 400ms
animationSpeedImgEnlargement: 300ms
fontSizeText: 80%
---
```
-->

<!--
```{componentFlower}
---
title: Flower in the overlay
petals: 4
colourSystem: triadic
colourBaseHue: 202
animationSpeedFalling: 3s
animationSpeedText: 3s
animationSpeedFading: 4s
opacityFallen: 20%
fontSizeText: 60%
---

### The overlay's own

These texts stand in the block of the flower in `_content/en/overlay.md`: only the flower of the overlay shows them.

### One text each

Every `###` heading of the block starts the text of the next petal: four petals, four texts.

### Settings above

`petals` and the other settings of this flower stand between the two `---` of the block.

### Or none at all

A block without a text shows the text of `_content/en/components/componentFlower.md`.
```
-->

<!--
```{componentLiveDemo}
---
title: Try it live
rows: 7
themeMermaid: dark
---
```
-->

<!--
```{componentMermaid}
---
theme: neutral
---
flowchart LR
  write[Write Markdown] --> build[blyss build]
  build --> check{Valid?}
  check -- yes --> publish[Publish public/]
  check -- no --> write
```
-->

<!--
```{componentFlowchart}
---
lineWidth: 2
---
start=>start: Start
write=>operation: Write Markdown
check=>condition: Does it build?
fix=>operation: Read the message
publish=>end: Publish

start->write->check
check(yes)->publish
check(no)->fix->write
```
-->

<!--
```{componentVegaLite}
---
renderer: svg
---
{
  "description": "Posts per month as bars",
  "width": "container",
  "height": 160,
  "data": {
    "values": [
      { "month": "Aug", "posts": 2 },
      { "month": "Sep", "posts": 5 },
      { "month": "Oct", "posts": 3 },
      { "month": "Nov", "posts": 7 }
    ]
  },
  "mark": "bar",
  "encoding": {
    "x": { "field": "month", "type": "nominal", "sort": null, "title": "Month", "axis": { "labelAngle": 0 } },
    "y": { "field": "posts", "type": "quantitative", "title": "Posts" }
  }
}
```
-->

<!--
```{componentVideoPlayer}
---
mode: modal
width: 48rem
aspectRatio: 21/9
repeat: all
autoplayNext: true
---
```
-->

<!--
```{componentAudioPlayer}
---
mode: inline
width: 24rem
repeat: one
autoplayNext: false
---
```
-->

<!--
```{componentAnywidget}
---
module: /widgets/blyss/recipe/recipe.mjs
css: /widgets/blyss/recipe/recipe.css
---
{ "title": "Pancakes", "label": "Servings", "servings": 4, "ingredients": [{ "name": "flour", "amount": 250, "unit": "g" }, { "name": "eggs", "amount": 3 }] }
```
-->
