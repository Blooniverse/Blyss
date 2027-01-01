---
title: Markdown spice
description: How to author task lists, callouts and highlighted code as well as formulae, figures, cards, diagrams, small roles, citations and footnotes in Markdown.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 4
translationKey: blyss-markdown-spice
tags: [visualisation, data-visualisation, markdown, myst, callouts, cards, citations, diagrams, figures, formulae, latex, mermaid, scientific writing]
---

Blyss renders more than plain Markdown: task lists, callouts, highlighted code, formulae, figures, cards, diagrams, small roles, citations and footnotes.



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
- **`{admonition}`**: a callout without a kind of its own. It has the title that it is given, or none. Its colour is that of the kind that one of its classes names.
- **Alerts**: as on Github, a quotation that starts with a kind is a callout of that kind: `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]`. Each of its lines starts with `>`.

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

A callout is a `div` with the classes `admonition` and its kind. Its title is a paragraph with the class `admonition-title`; a dropdown is a `details` with its title as its `summary`. The starter's `static/assets/css/main.css` styles both forms, and any further class of the option `class` is yours to style. The starter styles one such class itself: `commands` makes a dropdown a code block of commands, as on the home page. The title of such a dropdown is a command in code, such as `` `npx …` ``. It stands alone until a click shows the code block of the other commands below it. The option `label` names a callout; see [Labels and numbers](/en/books/blyss/authoring/labels-numbers-references/#labels).



## Code

A fenced code block that names its language is highlighted during the build:

```js
// Greets by name.
const greet = name => `Hello, ${name}!`;
console.log(greet("Blyss"));
```

A block stays plain if it names no language, or one that the highlighter does not know.

The starter's `static/assets/css/main.css` colours the `hljs-…` classes; preserve a contrast of at least 4.5:1 against the code background when changing them.



## Formulae

A *formula* is LaTeX between dollar signs. Within a text, one dollar sign stands on each side: $e^{i\pi} + 1 = 0$. A formula on lines of its own stands between two dollar signs on each side:

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

Blyss turns each formula into MathML during the build, which browsers show without a script. The build stops and names a formula that is not valid LaTeX.

No space follows the first dollar sign of a formula, and none precedes its second one. No digit follows the second one either. Prices such as $5 and $10 therefore stay text. Write `\$` for any other dollar sign that starts no formula. Dollar signs in code remain text; a formula ends before a code span and is not rendered in an image description. Inline `$$…$$` is also supported. [Temml](https://temml.org/docs/en/supported.html) lists supported LaTeX.

As in [Myst](https://mystmd.org/guide/math), a formula can do without dollar signs. This form suits a text about prices:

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

`![description](url)` shows an image within a text. As in [Myst](https://mystmd.org/guide/figures), two [directives](#directives) show an image on lines of its own. Both take the URL of the image after their name:

- `{image}` shows the image alone.
- `{figure}` shows it with a caption, the body of the directive.

````markdown
```{figure} /assets/img/blyss/gallery/lighthouse.svg
:alt: A lighthouse in front of an orange sky
:width: 30%
:align: center

A lighthouse from the **gallery** of the starter.
```
````

```{figure} /assets/img/blyss/gallery/lighthouse.svg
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

The stylesheet places an aligned image by its class: `align-left`, `align-center` or `align-right`. The class stands on the paragraph of the image or on its `figure`.

A figure without a URL shows the images of its body side by side. Each has a letter and its description below it. The rest of the body is the caption of them all:

````markdown
:::{figure}
![A sun rising over blue hills](/assets/img/blyss/gallery/sunrise.svg)
![Waves in three shades of blue](/assets/img/blyss/gallery/waves.svg)

Two images of the gallery.
:::
````

:::{figure}
![A sun rising over blue hills](/assets/img/blyss/gallery/sunrise.svg)
![Waves in three shades of blue](/assets/img/blyss/gallery/waves.svg)

Two images of the gallery.
:::



## Grids and cards

As in [Myst](https://mystmd.org/guide/dropdowns-cards-and-tabs#grids), two [directives](#directives) lay out a text in boxes and columns:

- `{grid}` puts the blocks that it holds in columns. Its argument gives the number of columns as up to four whole numbers from 1 to 12, such as `1 1 2 3`. They run from the narrowest grid to the widest. A missing number repeats the one before it; without any numbers, a grid has one column – and two once it is wide enough. The columns follow the width of the grid, not that of the window. A grid therefore fits the text of a page and the full width of the hero alike.
- `{card}` is a box with a title (its argument) and a text (its body). The title is no heading, so it shows in no list "On this page".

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
- `url`, or `link` as in Sphinx Design: it makes the whole card a link to that URL. The title is the text of the link. A card with a URL therefore needs a title, and links in that title show as text.
- `link-type` as in Sphinx Design, but only with its default `url`: Blyss takes `link` for a URL. Any other type such as `ref` therefore stops the build.

The fence of a grid is longer than those of its cards, so that it holds them. `{grid-item}` holds anything else in a column, such as an image or a grid with a fence longer still. `{grid-item-card}` is another name for `{card}`.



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

A fenced code block in the language of a diagram component shows that diagram instead of its code. The browser draws the diagram once it comes near the window. Only then does it load the library for it. Until that moment the code is shown, as it is without Javascript.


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

`blyss.config.js` holds the settings of the diagrams, among them the URLs of their libraries. They stand under `components.componentMermaid`, `components.componentFlowchart` and `components.componentVegaLite`. A block of the component gives a single diagram a title and settings of its own. The front matter of the block holds them, and the code follows it.



## Directives

Callouts and the [grids and cards](#grids-and-cards) are directives of [Myst](https://mystmd.org/guide/syntax-overview), as are `{image}`, `{figure}` and `{math}`. Together with Blyss's own [`{contribution}`](/en/books/blyss/agentic-co-authoring/#turns-of-humans-and-agents), they are the only ones that Blyss itself brings. The [components](/en/books/blyss/components/#blocks) of a website are directives too, such as `{componentSlider}`; so is [`{recentPosts}`](/en/books/blyss/authoring/pages-and-posts/#posts-and-lists). The starter's components also serve two more directives of Myst: `{mermaid}` for [diagrams](#diagrams) and [`{anywidget}`](/en/books/blyss/components/#widgets) for widgets. All directives share one form:

- **Name**: the opening fence names the directive in braces. The text after the name is its *argument*, such as a title or a URL.
- **Fences**: a directive stands between two lines of at least three backticks or of at least three colons. Both mean the same. Colons suit a body of Markdown, such as that of a callout: other tools such as Github then show the body as text rather than as code. Backticks suit a formula. Leave an empty line above a fence of colons if a list, a quotation or a table precedes it. Otherwise, they would take the fence in.
- **Nesting**: the closing fence is at least as long as the opening one. A directive therefore holds a directive or a code block whose fence is shorter or of the other kind.
- **Options**: they follow the opening fence at once. Their lines have the form `:key: value`, or `key: value` between two lines of `---`. A line of text that starts like an option follows an empty line.
- **Strictness**: an option that Myst knows but Blyss does not use changes nothing. Examples are the `icon` of a callout and the `height` of an image. The build and `blyss check` warn of such an option, so that texts written for Myst build as they are. Any other option (such as a misspelt one) stops the build with a message that names the file. The same goes for an image without a URL and for an invalid `width` or `align`. Invalid columns of a grid and a card with a URL but no title stop the build too. The options of a component are its settings: the component checks the values of those that it knows and ignores any other name. If a setting has no effect, check its spelling.
- **Other names**: a fence with any other name in braces stays what it is in Markdown: a code block between backticks and text between colons.

Directives work in every Markdown text, also within a list, a quotation or another directive. Diagrams and components do so too, with two exceptions. In the text of a component, they stay code. In a card with a URL, they stop the build.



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

These roles work in every Markdown text, also in headings and links. The role `{math}` writes a [formula](#formulae); `{ref}`, `{numref}` and `{eq}` write [references](/en/books/blyss/authoring/labels-numbers-references/#references). A [citation](#citations) has the role `{cite}`. Any other name in braces stays in the text as it is written.



## Citations

A *citation* names a source: a book, an article or a page of another website. As in [Myst](https://mystmd.org/guide/citations), it is a role with the key of the source. Blyss shows the authors and the year in its place. It lists the sources of a page below its text, before the footnotes:

| Markdown | Result |
| --- | --- |
| `` {cite}`knuth1984` explains it. `` | {cite}`knuth1984` explains it. |
| `` It is explained {cite:p}`knuth1984`. `` | It is explained {cite:p}`knuth1984`. |
| `` {cite:p}`{see}knuth1984{p. 99}; kernighan1988` `` | {cite:p}`{see}knuth1984{p. 99}; kernighan1988` |

- **Within a sentence**: `{cite}` and `{cite:t}` mean the same.
- **In brackets**: `{cite:p}` puts the citation in brackets.
- **Several sources** stand in one role, separated by a semicolon or a comma.
- **Words before and after**: they stand in braces before and after a key, such as "see" and the page.

These roles work in the texts of pages, posts and docs, also in headings and footnotes. Elsewhere, a citation stays as it is written: in the texts of components, of the hero and of the overlay, in the text of a link and in the description of an image.


### Sources

The sources stand in files with the ending `.bib`, in the format Bibtex. Reference managers such as Zotero write them, and many journals offer the entry of an article:

```bibtex
@article{knuth1984,
  author  = {Knuth, Donald E.},
  title   = {Literate Programming},
  journal = {The Computer Journal},
  volume  = {27},
  number  = {2},
  pages   = {97--111},
  year    = {1984},
  doi     = {10.1093/comjnl/27.2.97}
}
```

- **Files**: Keep the files in `_content/bib/`, as the starter does with `sources.bib`. The texts of all languages share the sources: each needs only one entry, however many texts cite it. Blyss reads the `.bib` files in the other folders of `_content/` too, such as one beside the docs of a book. It publishes none of them.
- **Keys**: the word after the opening brace is the key, here `knuth1984`; upper and lower case matter. The Digital Object Identifier (DOI) of an entry works in place of its key. Blyss looks it up only in the files and fetches nothing from other servers.
- **Mistakes**: a citation without a source stops the build, as does a broken entry. The message names the file. If two different sources have the same key, the last one counts, and the build and `blyss check` warn of it. They also warn of a `crossref` that names no entry.
- **Style**: the list follows the style of the American Psychological Association (APA) but keeps the order of the text. An entry shows what a source has: authors or editors, year, title, journal or book, volume, pages, edition, publisher, and its DOI or URL. It leaves out other fields, such as `note` and `abstract`.
- **Structured data**: the JSON-LD of the page names each source in the `citation` of its text, with most details of the list. The type of the entry decides the type of Schema.org: `@article` and `@inproceedings` become a `ScholarlyArticle`, `@book` a `Book`, `@incollection` a `Chapter` and `@phdthesis` a `Thesis`. An entry such as `@misc` becomes a `CreativeWork`. A DOI identifies its source (`@id`): programs then recognise the same source in other texts and on other websites.
- **LaTeX in an entry**: accents such as `{\"o}` become letters, and `$…$` holds a formula.
- **Words**: the labels of each language in `blyss.config.js` name the list (`references`) and give its abbreviations, such as `citationPages` for "pp.". The rules for the class `references` in `static/assets/css/main.css` style it.
- **Table of contents**: it shows the list in italics, as it is no section of the text. The rule for the class `back-matter` in `main.css` does this.



## Footnotes

A footnote has a name in square brackets after a caret[^name]. Its text follows that name and a colon on a line of its own, anywhere in the file. Blyss numbers the footnotes in the order of their first references[^order]. It lists them below the text, each with a link back.

[^name]: This footnote is written as `[^name]: This footnote …`. Its name can be a word or a number.
[^order]: The names do not matter for the numbers, and a footnote can be referred to several times.

    A further paragraph of a footnote is indented by four spaces.

Pages, posts and docs have footnotes; the texts of the components, of the hero and of the overlay have none.

Names contain no spaces. An unreferenced definition is omitted; an undefined reference stays as written, and so does one in link text or an image description. The `footnotes` and `backToText` labels provide screen-reader text.
