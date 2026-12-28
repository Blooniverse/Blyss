<!--
The hero of the home pages: templates/hero.html shows this file as it stands, in its order. It holds Markdown, as a
page does: text, directives such as the {grid} of {card}s below, and components.

A block, a directive too, shows the component that its first line names:
- Its settings are the lines between its two ---, which blyss.config.js explains. A setting that is left out, like
  the libraries of the diagrams, is that of components.<name> there.
- Its text is the hero's own: title among the settings, and the text below the second ---, as for the slider and
  the flower. A block without them, like that of the gallery, shows the title and the text of components/<name>.md
  beside this file. The text of a diagram is its code.
- A comment like this one hides what it holds, such as the components below: remove the line above and the line
  below a block to show it.
-->

### Why Blyss

::::{grid} 1 1 2 3

:::{card} Markdown++
Ready for AI and for knowledge management systems.

- **Data visualisation**: Extensive charting — via [Flowchart.js](https://flowchart.js.org/), [Mermaid](https://mermaid.js.org/), even [Vega-Lite](https://vega.github.io/vega-lite/).
- **Formulae**: LaTeX in Markdown to MathML in HTML — via [Temml.org](https://temml.org/).
- **Code highlighting**: Supports nearly 200 languages — via [Highlight.js](https://highlightjs.org/).
- **Callouts, figures**: Admonitions, images, figures (as [Myst](https://mystmd.org/guide) directives), plus Github alerts.
- **Grid & cards**: Layout grids and cards – as [Myst](https://mystmd.org/guide) directives.
- **Inline text roles**: `{abbr}`, `{kbd}`, `{sub}`, `{sup}`, `{del}`, `{strike}`, `{u}` & `{sc}` – as in [Myst](https://mystmd.org/guide).
- **Citations**: `` {cite}`key` `` – as in [Myst](https://mystmd.org/guide), with the sources from `.bib` files listed below the text.
- **Labels, numbers & references**: Numbered figures & formulae, plus refs that fill in their own text.
- **Task lists**: `- [x]` and `- [ ]` as checkboxes.
- **Footnotes**: `[^footnote]`
- **Front matter**: Title, description, date, tags – with the fields named as in [Myst](https://mystmd.org/guide).
- **Tables**: Cells between vertical bars – as in Github Flavored Markdown.
- **Timelines**: Lists along a line, such as the steps of a project.
- **Copy Markdown**: One button copies the Markdown of a doc – for notes, emails or AI assistants.
:::

:::{card} Authoring, components & widgets
- **3 content types**: doc, page, post.
    - `draft: true` in Frontmatter.
- **Books**: Any number of books in `_content/<language>/books/`, each with its own navigation.
- **AI co-authoring**: Human and agent turns as attributed, dated `{contribution}` blocks.
    - `AGENTS.md` and `_authoring/` in the starter.
- **Themeable**: Own templates, styles and components; a lean starter included — see [your own theme](/en/books/blyss/templates/#your-own-theme).
- **Multilingual**: EN/DE are defaults — they can be extended.
- **AIO & SEO**: Semantic RDF graph as JSON-LD, plus a classic sitemap.xml.
- **RSS feeds**: RSS XML feeds of the posts of each language and of the docs of each book.
- [ In-browser content editing via: [Decap CMS](https://decapcms.org/) or [Tina](https://tina.io/). ]
- **Components**: Native Markdown components as plug-ins – engine-decoupled & transferable between websites.
    - **Multimedia player**: Video, audio, graphics & texts in 1 playlist — local & remote files, streams, Youtube.
- **Widgets**: Interactive Javascript modules, as in [Myst](https://mystmd.org/guide/widgets) and Jupyter Book 2 — via [anywidget](https://anywidget.dev/); optionally in JSX & Typescript, with React, Preact and other npm packages.
:::

:::{card} Local control & cybersecurity
> [!IMPORTANT]
> - **Local-first**: Full control for devs & authors. Ideal for Git-based workflows.
> - **Cybersecurity**:
>     - 0 (ZERO) dependencies in the Node.js server!
>     - 3 (THREE) dependencies in the build engine: `highlight.js`, `marked`, `temml` (nor any further dependencies)!
>     - Optional and experimental: `myst-parser` (with dependencies of its own) reads the Markdown in place of `marked` – see [Reading with myst-parser](/en/books/blyss/markdown-and-more/#reading-with-myst-parser).
>     - Optional: `esbuild` builds widgets from JSX, Typescript & npm packages, only if installed – see [Widgets with packages and React](/en/books/blyss/components/widgets-with-packages/).
> - **Private & portable**: No tracking, no cookies; plain static files for any web server.
- **Configurable**: Via blyss.config.js and component Markdown.
- **Library API**: `import { build, check, createContent } from "blyss-ssg"`.
- **Server**: Live preview & checks:
    - Rebuild and reload on changes – automatically.
    - Content checks including drafts – with JSON reports for agents and scripts.
:::

::::

```{componentMediaPlayer}
---
title: Blyss in under a minute
width: 39em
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

<!--
```{componentSlider}
---
title: Slider in the hero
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

This title and this text are the hero's own: they stand in the block of the slider in `_content/en/hero.md`.
```
-->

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
title: Flower in the hero
petals: 4
colourSystem: triadic
colourBaseHue: 202
animationSpeedFalling: 3s
animationSpeedText: 3s
animationSpeedFading: 4s
opacityFallen: 20%
fontSizeText: 60%
---

### The hero's own

These texts stand in the block of the flower in `_content/en/hero.md`: only the flower of the hero shows them.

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
module: /widgets/recipe.mjs
css: /widgets/recipe.css
---
{ "title": "Pancakes", "label": "Servings", "servings": 4, "ingredients": [{ "name": "flour", "amount": 250, "unit": "g" }, { "name": "eggs", "amount": 3 }] }
```
-->
