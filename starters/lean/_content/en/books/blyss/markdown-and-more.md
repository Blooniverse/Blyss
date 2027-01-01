---
title: Markdown and more
description: The core syntax of Markdown, and what Blyss adds to it, and from where.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 1
translationKey: blyss-markdown-and-more
tags: [visualisation, markdown, myst, front matter, github]
---

Every page, post and doc of a Blyss website is a Markdown file. This doc sums up plain Markdown first, then the superset that Blyss reads on top of it.



## Markdown in brief

Markdown is plain text that reads well as it is and turns into HTML. John Gruber created it in 2004, with help from Aaron Swartz. Gruber's website [daringfireball.net](https://daringfireball.net/) has the original description of its syntax. Commonmark, at [commonmark.org](https://commonmark.org/), specifies it unambiguously and offers a short help and a ten-minute tutorial. Blyss follows Commonmark.

| Write | to get |
| --- | --- |
| `*italic*` or `_italic_` | *italic* |
| `**bold**` or `__bold__` | **bold** |
| `` `code` `` | `code` |
| `[a link](https://example.com/)` | [a link](https://example.com/) |
| `![a description](/assets/img/a.svg)` | an image |
| `# Heading 1` to `###### Heading 6` | headings of six levels |
| `> A quotation` | a block quotation |
| `- An item` or `* An item` | a bulleted list |
| `1. An item` or `1) An item` | a numbered list |
| `---` or `***` on a line of its own | a horizontal rule |

A few rules complete the picture:

- **Paragraphs**: an empty line separates two paragraphs. A line break within a paragraph is a space, unless the line ends in a backslash or in two spaces.
- **Code blocks**: a code block stands between two lines of three backticks, or is indented by four spaces. The word after the opening backticks names its language.
- **Nesting**: a list item or a quotation holds the blocks that are indented below it, such as a nested list.
- **References**: `[a link][1]` keeps long URLs out of the text. The URL stands in `[1]: https://example.com/`, on a line of its own anywhere in the file.
- **Links to other websites**: a link whose URL starts with `http://`, `https://` or `//` and leads away from `site.baseUrl` opens in a new tab: Blyss gives it `target=_blank` and `rel=noopener` in the content, the templates, the navigation and the components alike. A link in HTML with a `target` of its own keeps it; one with a `rel` of its own gets `noopener` in it. It stays unchanged, however, if one of these elements precedes it on the page: `<svg>`, `<math>` (such as that of a formula), `<select>`, `<noscript>`, `<frameset>` or `<col>`. After these, browsers may read HTML differently.
- **Escapes**: a backslash before a punctuation character, as in `\*`, shows that character as it is.
- **HTML**: HTML within the Markdown passes through as it is.

Headings in a doc start at the second level: the title in the front matter is the first.



## The superset of Blyss

Blyss reads Markdown with [marked](https://marked.js.org/) and extends it with conventions that have proved themselves elsewhere. It invents little of its own: if another tool already writes something in a certain way, Blyss writes it the same way. A text thus stays portable and readable on Github, in an editor and in other tools. Where Blyss reads a convention, it is strict: a mistake stops the build rather than showing up on the website. The message names the file.


### Front matter

Every file starts with *front matter*, as introduced by [Jekyll](https://jekyllrb.com/docs/front-matter/): lines of `key: value` between two lines of `---`. Examples are the `title`, the `description` and the `translationKey` that links the languages of a text. Blyss reads a simple subset of YAML, with each field on a line of its own. Lists and groups of fields are indented below a field without a value. See [Pages and posts](/en/books/blyss/authoring/pages-and-posts/#front-matter-and-urls).


### Github Flavored Markdown

[Github Flavored Markdown](https://github.github.com/gfm/) is Commonmark with a few additions that most Markdown editors know. Blyss reads them all:

- **Tables** of cells between vertical bars, as above, with a line of hyphens below the header.
- **Strikethrough** between tildes: `~~old~~` gives ~~old~~.
- **Autolinks**: a bare URL such as https://example.com/ becomes a link.
- **Task lists**: a list item that starts with `[ ]` or `[x]` shows a checkbox.
- **Alerts**: a quotation that starts with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]` becomes a callout.
- **Heading ids**: the headings of pages, posts and docs get ids from their text – as on Github. Links to them thus look alike on both.

The footnotes of Github (a name in square brackets after a caret) go back to [PHP Markdown Extra](https://michelf.ca/projects/php-markdown/extra/) and [Pandoc](https://pandoc.org/MANUAL.html#footnotes). Blyss numbers them in the order of their references and lists them below the text.


### Myst

[Myst](https://mystmd.org/) (short for Markedly Structured Text) brings the structure of scientific writing to Markdown. It adopted this structure from ReStructuredText and Sphinx, the tools of the Python documentation. Blyss reads three of its ideas:

- **Directives**: a fenced block that names a directive in single braces, with options below the opening fence. Blyss knows the callouts, such as `{note}` and `{warning}`, as well as `{image}`, `{figure}`, `{math}`, `{grid}` and `{card}`; the starter's components add `{mermaid}` and [`{anywidget}`](/en/books/blyss/components/#widgets). A fence of colons holds a body of Markdown that other tools show as text.
- **Roles**: a word in braces before a code span. `{math}` writes a formula; `{ref}`, `{eq}` and `{numref}` write references; `{cite}` and `{cite:p}` write [citations](/en/books/blyss/authoring/markdown-spice/#citations). Others, such as `{abbr}` and `{kbd}`, write [what Markdown has no signs for](/en/books/blyss/authoring/markdown-spice/#roles).
- **Labels and references**: a line `(label)=` above a block, or the option `label`, names an element. A link without a text to that label, such as `[](#fig-rings)`, shows its number or its name.

Any other name in braces stays what it is in Markdown. A Myst text with directives that Blyss does not know thus still builds. [The Myst Compass](/en/books/myst/) lists what Blyss reads of Myst and what is planned, and tells why it follows Myst.

The other way round, Myst can read the Markdown of a website of Blyss; so can [Jupyter Book 2](https://jupyterbook.org/), which builds on Myst. The website then needs a `myst.yml` beside `blyss.config.js`. Myst looks for a file such as `/assets/img/harbour.jpg` in the folder of the website, while Blyss keeps it in `static/`. A link there makes both find it, on Linux and Macos:

```bash
ln -s static/assets assets
```

Components of the website and `{recentPosts}` need plugins of the same names in Myst.

#### Reading with myst-parser

Blyss reads Markdown with `marked`. As an experimental option, `myst-parser` (the parser of Myst's own tools) reads it instead. Install its packages in the website, then set `markdown: "myst"` in `blyss.config.js`.

```bash
npm install --save-exact markdown-it-dollarmath@0.5.0 myst-parser@1.8.1
```

A build without them names this command. `BLYSS_MARKDOWN=myst npx blyss build` tries the option without changing the file, and `BLYSS_MARKDOWN=marked` overrides it.

Blyss keeps its directives, roles, footnotes and components. The pages therefore look the same, with two exceptions:

- Only `~~text~~` strikes text through, not `~text~`.
- Only the text of a page, a post or a doc has footnotes. Elsewhere, an indented line below `[^name]: …` is code.

Components that read Markdown in the browser keep `marked`. `myst-parser` adds about 60 packages to the website, and `npm audit` reports advisories on packages that it requires: those on `markdown-it` 13 and `linkify-it` concern texts written to slow a build down. The one on `csv-parse`, which reads tables in comma-separated values (CSV), concerns a prototype replacement. Blyss trusts its authors, who write these texts. An experimental option may change, or go, in any version.


### Formulae

Mathematics stands between dollar signs: `$…$` within a text and `$$…$$` on lines of its own. This notation comes from TeX and LaTeX, by way of Pandoc and Jupyter notebooks. [Temml](https://temml.org/) turns each formula into MathML during the build, so that the browser shows it without a script. Blyss's rules for dollar signs keep prices such as $5 and $10 as text.


### Diagrams

As on Github, a fenced code block in the language `mermaid` shows a [Mermaid](https://mermaid.js.org/) diagram. Blyss adds `flowchart` for [flowchart.js](https://flowchart.js.org/) and `vega-lite` for [Vega-Lite](https://vega.github.io/vega-lite/) charts. Without Javascript and wherever else the text is read, the code of a diagram shows as code.


### Components

The *components* of a website (such as the slider and the gallery) are reusable parts that a text places. They are to Blyss what shortcodes are to [Hugo](https://gohugo.io/content-management/shortcodes/). A *component block* is a directive with the name of the component, such as `{componentSlider}`: its options are the settings of that one occurrence, and its body is its text. The plugins of Myst add directives in the same way. See [Components](/en/books/blyss/components/#blocks).


### Further reading

[Markdown spice](/en/books/blyss/authoring/markdown-spice/) shows each of these extensions at work, and [Labels, numbers, references](/en/books/blyss/authoring/labels-numbers-references/) explains the numbering of figures and formulae.
