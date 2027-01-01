<!--
The hero of the home pages: templates/hero.html shows this file as it stands, in its order. It holds Markdown, as a
page does: text, directives such as the {grid} of {card}s below, and components.

A block, a directive too, shows the component that its first line names:
- Its settings are the lines between its two ---, which blyss.config.js explains. A setting that is left out, like
  the libraries of the diagrams, is that of components.<name> there.
- Its text is the hero's own: title among the settings, and the text below the second ---. A block without
  a title shows none. A block without a text shows that of components/<name>.md beside this file. The text of a
  diagram is its code.
- overlay.md beside this file holds each component of the starter in such a block, ready to copy.
-->

### Why Blyss


::::{grid} 3

:::{card} Markdown++
Write in Markdown. Add interactive components & widgets — without mixing code into content.
:::

:::{card} Build any{widget|thing}
Blyss builds multilingual static sites from composable, MyST-oriented Markdown++. Most authors can stay entirely in Markdown. When you need custom behavior, embed JS/MJS-widgets or even JSX/TS-widgets – all via {anywidget} directive; optional esbuild bundles JSX at build time. On top, Blyss provides native MD-components! Clear separation | No MDX.
:::

:::{card} Local first
Build and preview locally, then publish the static site: The Blyss SSG (static site generator) ships with a versatile and dependency-free Node.js server!
:::

::::


```{anywidget} /widgets/blyss/solar-system/solar-system.mjs
:css: /widgets/blyss/solar-system/solar-system.css

{
  "locale": "en-GB",
  "speed": 10,
  "moments": [
    { "text": "1982: all planets on one side of the Sun", "date": "1982-03-10" },
    { "text": "2012: Venus passes in front of the Sun", "date": "2012-06-06T01:30Z", "zoom": 3 },
    { "text": "2020: Jupiter and Saturn meet in the sky", "date": "2020-12-21", "true": true, "zoom": 1.5 }
  ]
}
```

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
- ...
- **Front matter**: Title, description, date, tags – with the fields named as in [Myst](https://mystmd.org/guide).
- **Tables**: Cells between vertical bars – as in Github Flavored Markdown.
- **Timelines**: Lists along a line, such as the steps of a project.
- **Copy Markdown**: One button copies the Markdown of a doc, a page or a post – for notes, emails or AI assistants.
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
- **AI agents**: The Markdown of each page at its own URL, listed in `/llms.txt`, and one RDF graph per language.
- [ In-browser content editing via: [Decap CMS](https://decapcms.org/) or [Tina](https://tina.io/). ]
- ...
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
