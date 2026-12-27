---
title: Markdown spice
description: How to author task lists, callouts and highlighted code as well as formulae, figures, cards, diagrams, small roles and footnotes in Markdown.
order: 4
translationKey: blyss-markdown-spice
---

Beyond plain Markdown, Blyss renders task lists, callouts and highlighted code as well as formulae, figures, cards, diagrams, small roles and footnotes.



## Task lists

A list item that starts with `[ ]` or `[x]` shows a checkbox, as on Github and in editors such as Marktext:

```markdown
- [x] Write the text
- [ ] Add a figure
- [ ] Publish
```

- [x] Write the text
- [ ] Add a figure
- [ ] Publish

A checkbox shows what the Markdown says; a reader cannot tick it.



## Callouts

A *callout* sets a note or a warning apart from the text around it. As in [Myst](https://mystmd.org/guide/admonitions), it is a [directive](#directives) with the name of its kind:

````markdown
```{note}
Build the website before you serve it.
```
````

```{note}
Build the website before you serve it.
```

The ten kinds share four colours:

- `note` and `important` inform.
- `hint`, `seealso` and `tip` advise.
- `attention`, `caution` and `warning` caution.
- `danger` and `error` warn of harm.

A callout takes its title from the first of these that it has:

1. The text after its kind, which can hold Markdown.
2. Its first block, if that is a heading or a paragraph that is bold as a whole.
3. The label of its kind in the language of the page, such as `note: "Note"` in `blyss.config.js`.

A callout without lines of its own shows the text after its kind as its text. Between colons, a callout holds a code block without a longer fence:

````markdown
:::{warning} `public/` is rebuilt
Every build deletes and recreates this directory:

```bash
npm run build
```
:::
````

:::{warning} `public/` is rebuilt
Every build deletes and recreates this directory:

```bash
npm run build
```
:::

A callout has three further forms:

- **Dropdown**: the class `dropdown` makes a callout one that opens at a click on its title. The option `open` shows it open from the start.
- **`{admonition}`**: a callout without a kind of its own. It has the title that it is given, or none, and the colour of the kind that one of its classes names.
- **Alerts**: as on Github, a quotation that starts with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]` is a callout of that kind. Each of its lines starts with `>`.

````markdown
:::{admonition} Why is `public/` not in Git?
:class: dropdown tip
It is generated output: every build recreates it.
:::

> [!IMPORTANT]
> Replace the placeholder values before you publish.
````

:::{admonition} Why is `public/` not in Git?
:class: dropdown tip
It is generated output: every build recreates it.
:::

> [!IMPORTANT]
> Replace the placeholder values before you publish.

A callout is a `div` with the classes `admonition` and its kind, and its title a paragraph with the class `admonition-title`; a dropdown is a `details` with its title as its `summary`. The starter's `static/assets/css/main.css` styles them, and any further class of the option `class` is yours to style. The starter styles one such class itself, `commands`, which makes a dropdown a code block of commands, as on the home page: its title, a command in code such as `` `npx …` ``, stands alone until a click shows the code block of the others below it. The option `label` names a callout; see [Labels and numbers](/en/books/blyss/authoring/labels-numbers-references/#labels).



## Code

A fenced code block that names its language is highlighted during the build:

```js
// Greets by name.
const greet = name => `Hello, ${name}!`;
console.log(greet("Blyss"));
```

A block without a language, or in one that the highlighter does not know, stays plain.

The starter's `static/assets/css/main.css` colours the `hljs-…` classes; preserve a contrast of at least 4.5:1 against the code background when changing them.



## Formulae

A *formula* is LaTeX between dollar signs. Within a text, one dollar sign stands on each side, as in $e^{i\pi} + 1 = 0$. A formula on lines of its own stands between two dollar signs on each side:

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

Blyss turns each formula into MathML during the build, which browsers show without a script. The build stops and names a formula that is not valid LaTeX.

No space follows the first dollar sign of a formula, none precedes its second one, and no digit follows that one, so prices such as $5 and $10 stay text. Write `\$` for any other dollar sign that starts no formula. Dollar signs in code remain text; a formula ends before a code span and is not rendered in an image description. Inline `$$…$$` is also supported. [Temml](https://temml.org/docs/en/supported.html) lists supported LaTeX.

As in [Myst](https://mystmd.org/guide/math), a formula needs no dollar signs, which suits a text about prices:

- Within a text, `{math}` precedes the LaTeX in backticks: `` {math}`a^2 + b^2 = c^2` `` gives {math}`a^2 + b^2 = c^2`.
- On lines of its own, a formula is the body of a `{math}` [directive](#directives):

````markdown
```{math}
\int_0^1 x^2 \, dx = \frac{1}{3}
```
````

```{math}
\int_0^1 x^2 \, dx = \frac{1}{3}
```

A formula on lines of its own can have a label and a number; see [Labels and numbers](/en/books/blyss/authoring/labels-numbers-references/#formulae).

Formulas also work in component texts, fragments and the cards of the regions. The starter's local Temml assets must match the installed version; see [Templates and the lean theme](/en/books/blyss/templates/#top-bar-and-fonts).



## Images and figures

`![description](url)` shows an image within a text. As in [Myst](https://mystmd.org/guide/figures), two [directives](#directives) show an image on lines of its own, each with the URL of the image after its name:

- `{image}` shows the image alone.
- `{figure}` shows it with a caption, the body of the directive.

````markdown
```{figure} /assets/img/gallery/lighthouse.svg
:alt: A lighthouse in front of an orange sky
:width: 30%
:align: center

A lighthouse from the **gallery** of the starter.
```
````

```{figure} /assets/img/gallery/lighthouse.svg
:alt: A lighthouse in front of an orange sky
:width: 30%
:align: center

A lighthouse from the **gallery** of the starter.
```

Both have these options:

- `alt`: the description of the image for readers who cannot see it.
- `width`: a number with a unit of CSS, such as `30%` of the width of the text or `300px`; a number alone counts in pixels. The starter's stylesheet keeps an image within the width of the text.
- `align`: `left`, `center` or `right`. Without it, the image stands like the text around it.
- `label`, and `enumerated` for a figure: they name and number it; see [Labels and numbers](/en/books/blyss/authoring/labels-numbers-references/#figures).

An aligned image has the class `align-left`, `align-center` or `align-right` on its paragraph or on its `figure`, by which the stylesheet places it.

A figure without a URL shows the images of its body side by side, each with a letter and its description below it. The rest of its body is the caption of them all:

````markdown
:::{figure}
![A sun rising over blue hills](/assets/img/gallery/sunrise.svg)
![Waves in three shades of blue](/assets/img/gallery/waves.svg)

Two images of the gallery.
:::
````

:::{figure}
![A sun rising over blue hills](/assets/img/gallery/sunrise.svg)
![Waves in three shades of blue](/assets/img/gallery/waves.svg)

Two images of the gallery.
:::



## Grids and cards

As in [Myst](https://mystmd.org/guide/dropdowns-cards-and-tabs#grids), two [directives](#directives) lay out a text in boxes and columns:

- `{grid}` puts the blocks that it holds in columns. Its argument gives their number, from the narrowest grid to the widest, as up to four whole numbers from 1 to 12, such as `1 1 2 3`. A missing number repeats the one before it; without them, a grid has one column, and two once it is wide enough. The columns follow the width of the grid, not that of the window, so a grid fits the text of a page and the full width of the hero alike.
- `{card}` is a box with a title, its argument, and a text, its body. The title is no heading, so it shows in no list "On this page".

````markdown
::::{grid} 1 1 3
:::{card} Write
Plain Markdown, one directory per language.
:::

:::{card} Check
:footer: `blyss check`
Every file, before it goes online.
:::

:::{card} Publish
:link: /en/books/blyss/deployment/
Static files for any web server.
:::
::::
````

::::{grid} 1 1 3
:::{card} Write
Plain Markdown, one directory per language.
:::

:::{card} Check
:footer: `blyss check`
Every file, before it goes online.
:::

:::{card} Publish
:link: /en/books/blyss/deployment/
Static files for any web server.
:::
::::

A card has these options:

- `header` and `footer`: a line above the title and one below the text.
- `url`, or `link` as in Sphinx Design: it makes the whole card a link to that URL, with the title as the text of the link. A card with a URL therefore needs a title, and links in that title show as text.
- `link-type` as in Sphinx Design, but only with its default, `url`: Blyss takes `link` for a URL, so any other type, such as `ref`, stops the build.

The fence of a grid is longer than those of its cards, so that it holds them. `{grid-item}` holds anything else in a column, such as an image or a grid with a fence longer still, and `{grid-item-card}` is another name for `{card}`.



## Timelines

A list between `<div class="timeline">` and `</div>` shows its items along a line, such as the steps of a project. An empty line on each side of the list keeps it Markdown:

```markdown
<div class="timeline">

- **Spring**: the first sketch
- **Summer**: the first website

</div>
```

<div class="timeline">

- **Spring**: the first sketch
- **Summer**: the first website

</div>

A bulleted list shows a filled dot at each item, for what is done. A numbered list shows its numbers in rings, for what comes next. The [roadmap](/en/books/myst/roadmap/) of the book on Myst uses both.



## Diagrams

A fenced code block in the language of a diagram component shows that diagram instead of its code. The browser draws it once it comes near the window, with a library that it loads then; until that moment, and without Javascript, the code is shown.


### Mermaid

The language `mermaid` shows a [Mermaid](https://mermaid.js.org/) diagram:

```mermaid
flowchart LR
  write[Write Markdown] --> build[blyss build]
  build --> check{Valid?}
  check -- yes --> publish[Publish public/]
  check -- no --> write
```

### Flowcharts

The languages `flowchart` and `flow` show a [flowchart.js](https://flowchart.js.org/) flowchart:

```flowchart
start=>start: Start
write=>operation: Write Markdown
check=>condition: Does it build?
fix=>operation: Read the message
publish=>end: Publish

start->write->check
check(yes)->publish
check(no)->fix->write
```

### Complex charts

The language `vega-lite` shows a [Vega-Lite](https://vega.github.io/vega-lite/) chart from its specification in JSON. This [Seattle weather example](https://vega.github.io/vega-lite/examples/interactive_seattle_weather.html) loads a CSV from Vega-Lite: drag across the dates to filter the bars, or click a weather type to filter the points.

```vega-lite
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "title": "Seattle Weather, 2012-2015",
  "data": {
    "url": "https://vega.github.io/vega-lite/examples/data/seattle-weather.csv"
  },
  "vconcat": [
    {
      "encoding": {
        "color": {
          "condition": {
            "param": "brush",
            "title": "Weather",
            "field": "weather",
            "type": "nominal",
            "scale": {
              "domain": ["sun", "fog", "drizzle", "rain", "snow"],
              "range": ["#e7ba52", "#a7a7a7", "#aec7e8", "#1f77b4", "#9467bd"]
            }
          },
          "value": "lightgray"
        },
        "size": {
          "title": "Precipitation",
          "field": "precipitation",
          "scale": { "domain": [-1, 50] },
          "type": "quantitative"
        },
        "x": {
          "field": "date",
          "timeUnit": "monthdate",
          "title": "Date",
          "axis": { "format": "%b" }
        },
        "y": {
          "title": "Maximum Daily Temperature (C)",
          "field": "temp_max",
          "scale": { "domain": [-5, 40] },
          "type": "quantitative"
        }
      },
      "width": 600,
      "height": 300,
      "mark": "point",
      "params": [
        { "name": "brush", "select": { "type": "interval", "encodings": ["x"] } }
      ],
      "transform": [{ "filter": { "param": "click" } }]
    },
    {
      "encoding": {
        "color": {
          "condition": {
            "param": "click",
            "field": "weather",
            "scale": {
              "domain": ["sun", "fog", "drizzle", "rain", "snow"],
              "range": ["#e7ba52", "#a7a7a7", "#aec7e8", "#1f77b4", "#9467bd"]
            }
          },
          "value": "lightgray"
        },
        "x": { "aggregate": "count" },
        "y": { "title": "Weather", "field": "weather" }
      },
      "width": 600,
      "mark": "bar",
      "params": [
        { "name": "click", "select": { "type": "point", "encodings": ["color"] } }
      ],
      "transform": [{ "filter": { "param": "brush" } }]
    }
  ]
}
```


### Settings

`components.componentMermaid`, `components.componentFlowchart` and `components.componentVegaLite` in `blyss.config.js` hold the settings of the diagrams, among them the URLs of their libraries. A block of the component gives a single diagram a title and settings of its own: its front matter holds them, and the code follows it.



## Directives

Callouts, `{image}`, `{figure}`, `{math}` and the [grids and cards](#grids-and-cards) are directives of [Myst](https://mystmd.org/guide/syntax-overview), and, with Blyss's own [`{contribution}`](/en/books/blyss/agentic-co-authoring/#turns-of-humans-and-agents), the only ones that Blyss itself brings. The [components](/en/books/blyss/components/#blocks) of a website are directives too, such as `{componentSlider}`, and so is [`{recentPosts}`](/en/books/blyss/authoring/pages-and-posts/#posts-and-lists). The starter's components also serve two more directives of Myst: `{mermaid}` for [diagrams](#diagrams) and [`{anywidget}`](/en/books/blyss/components/#widgets) for widgets. They share one form:

- **Name**: the opening fence names the directive in braces. The text after the name is its *argument*, such as a title or a URL.
- **Fences**: a directive stands between two lines of at least three backticks or of at least three colons, which mean the same. Colons suit a body of Markdown, such as that of a callout: another tool, such as Github, then shows the body as text rather than as code. Backticks suit a formula. Leave an empty line between a fence of colons and a list, a quotation or a table above it, which would take it in otherwise.
- **Nesting**: the closing fence is at least as long as the opening one. A directive therefore holds a directive or a code block with a shorter fence, or with the other kind of fence.
- **Options**: they follow the opening fence at once, as lines of `:key: value` or as lines of `key: value` between two lines of `---`. A line of text that starts like an option follows an empty line.
- **Strictness**: an option that Myst knows but Blyss does not use, such as the `icon` of a callout or the `height` of an image, changes nothing; the build and `blyss check` warn of it, so that texts written for Myst build as they are. Any other option, such as a misspelt one, stops the build with a message that names the file. So do an image without a URL, a `width`, an `align` or the columns of a grid that are not valid, and a card with a URL but no title. The options of a component are its settings: it checks the values of those that it knows and ignores any other name, so check the spelling of a setting that has no effect.
- **Other names**: a fence with any other name in braces stays what it is in Markdown, a code block between backticks and text between colons.

Directives work in every Markdown text, also within a list, a quotation or another directive. So do diagrams and components, except in the text of a component, where they stay code, and in a card with a URL, where the build stops.



## Roles

A *role* does within a line what a directive does with a block: a name in braces stands before a text in backticks. As in [Myst](https://mystmd.org/guide/roles), these roles write what Markdown has no signs for:

| Role | Markdown | Result |
| --- | --- | --- |
| `{abbr}` | `` {abbr}`HTML (HyperText Markup Language)` `` | {abbr}`HTML (HyperText Markup Language)` |
| `{kbd}` | `` {kbd}`Ctrl` + {kbd}`C` `` | {kbd}`Ctrl` + {kbd}`C` |
| `{sub}` | `` H{sub}`2`O `` | H{sub}`2`O |
| `{sup}` | `` 20{sup}`th` century `` | 20{sup}`th` century |
| `{del}` | `` {del}`old` `` | {del}`old` |
| `{u}` | `` {u}`underlined` `` | {u}`underlined` |
| `{sc}` | `` {sc}`Small Capitals` `` | {sc}`Small Capitals` |

- **Long names** mean the same: `{abbreviation}`, `{keyboard}`, `{subscript}`, `{superscript}`, `{delete}`, `{strike}`, `{underline}` and `{smallcaps}`.
- **Abbreviations**: the meaning in brackets at the end shows when a mouse rests on the abbreviation. Readers without a mouse may miss it, so spell out an important one in the text.
- **Markdown within a role**: `{abbr}` and `{kbd}` hold plain text, the others Markdown, such as `` {del}`an *old* text` ``.
- **Underlined text** looks like a link to many readers. Use it sparingly.
- **Small capitals** are a `span` with the class `smallcaps`, which `static/assets/css/main.css` styles, as HTML has no element for them.

These roles work in every Markdown text, also in headings and links. The role `{math}` writes a [formula](#formulae); `{ref}`, `{numref}` and `{eq}` write [references](/en/books/blyss/authoring/labels-numbers-references/#references). Any other name in braces stays in the text as it is written.



## Footnotes

A footnote has a name in square brackets after a caret[^name], and its text follows that name and a colon on a line of its own, anywhere in the file. Blyss numbers the footnotes in the order of their first references[^order] and lists them below the text, each with a link back.

[^name]: This footnote is written as `[^name]: This footnote …`. Its name can be a word or a number.
[^order]: The names do not matter for the numbers, and a footnote can be referred to several times.

    A further paragraph of a footnote is indented by four spaces.

Pages, posts and docs have footnotes; the texts of the components, of the hero and of the overlay have none.

Names contain no spaces. An unreferenced definition is omitted; an undefined reference, or one in link text or an image description, stays as written. The `footnotes` and `backToText` labels provide screen-reader text.
