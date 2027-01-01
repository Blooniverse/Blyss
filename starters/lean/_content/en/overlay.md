<!--
The overlay: templates/overlay.html shows this file as it stands, in its order. It holds Markdown, as a page does:
text, directives such as the {grid} of {card}s below, and components.

A block, a directive too, shows the component that its first line names:
- Its settings are the lines between its two ---, which blyss.config.js explains. A setting that is left out, like
  the libraries of the diagrams, is that of components.<name> there.
- Its text is the overlay's own: title among the settings, and the text below the second ---, as for the slider and
  the flower. A block without a title shows none. A block without a text, like that of the gallery, shows the text of
  components/<name>.md beside this file. The text of a diagram is its code.
- A comment like this one hides what it holds, such as the components below: remove the line above and the line
  below a block to show it.
-->

```{componentMediaPlayer}
---
title: Blyss in under a minute
width: 70vh
aspectRatio: 16/9
controls: simple
showPlaylist: false
repeat: all
shuffle: false
imageDuration: 6s
textDuration: 8s
textStyle: statement
---

- **Markdown in. Website out.**

  Blyss builds fast, bilingual static websites from plain Markdown – charts, formulae and media included, with only 3 dependencies.

- [From Markdown to website](/assets/media/blyss/markdown-to-website.mp4) ![A web page with a heading, a bar chart, a formula and three cards, on the Blyss gradient](/assets/img/blyss/markdown-to-website.svg) Plain Markdown sweeps through the Blyss gradient and becomes a page

- ![Markdown++: one page with a flowchart, a line chart, a formula, code, a callout and a video](/assets/img/blyss/markdown-plus.svg) All in plain Markdown

- **Bilingual from the first page.**

  **Found by search engines and AI:** a semantic graph in every page.

  **Written with agents:** every turn attributed, every check as JSON.

- [Write, preview, publish](/assets/media/blyss/write-preview-publish.mp4) ![An editor and a browser side by side, a globe above them and a check mark below](/assets/img/blyss/write-preview-publish.svg) What you type shows at once, in English and German; once checked, it goes online

- ![Local control: Markdown files and a Git branch on a laptop, a shield with 0 and a package with 3](/assets/img/blyss/local-control.svg) 0 dependencies in the server, 3 in the build engine

- **Small source. Big expression.**

  Your next website starts with one command: `npx blyss-ssg init my-site`
```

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

### Good to know

::::{grid} 1 1 2 3

:::{card} On the pages you choose
The overlay waits as a bar at the bottom of the window. `overlay.showOn` in `blyss.config.js` switches it on or off for each kind of page: pages, posts, docs, home pages, lists and "not found" pages.
:::

:::{card} Its own content
`_content/en/overlay.md` holds all of it, in its order: the slider above, these cards and any other Markdown. Each component stands there with its settings and its text. The hero of the home pages has a file of its own, `hero.md`.
:::

:::{card} Or a copy of the hero
With `synchroniseHeroOverlay: true`, the overlay shows the content of `hero.md` instead of its own.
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
```{anywidget} /widgets/blyss/recipe/recipe.mjs
:css: /widgets/blyss/recipe/recipe.css

{ "title": "Pancakes", "label": "Servings", "servings": 4, "ingredients": [{ "name": "flour", "amount": 250, "unit": "g" }, { "name": "eggs", "amount": 3 }] }
```
-->
