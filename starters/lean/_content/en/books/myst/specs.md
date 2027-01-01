---
title: Myst specs
description: The syntax, directives, roles and front matter of Myst in tables, each with its status in Blyss and a link to its description.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 5
translationKey: myst-specs
tags: [myst, markdown, front matter]
---

These tables sum up what Myst offers to authors and what Blyss does with it. They are an outline: the [specification](https://mystmd.org/spec) and the [guide of Myst](https://mystmd.org/guide) have the details, and the [roadmap](/en/books/myst/roadmap/) has the plans.

Status: 31 December 2026, with `mystmd` 1.15.0 and Blyss 2.0.0 (not yet released). Myst calls its specification unfinished, so its side can change as well.

## The status

| Status | Meaning |
| --- | --- |
| Works | Blyss reads it as Myst does; small differences are named |
| Partly | Blyss reads a part of it |
| Planned | an issue plans it, without a date |
| Considered | it would suit Blyss, but no issue plans it |
| Not planned | it serves notebooks, print or the tools of Myst; or Blyss has another way |

What happens to a text that uses something Blyss does not know:

- **A directive or a role** stays in the text as it is written. The website builds, but without a warning.
- **An option** that only Myst uses changes nothing, and the build warns. Any other unknown option stops the build, as it is most likely misspelt.
- **A field** of the front matter changes nothing, and the build warns.
- **A link with a text** can name a label that its page lacks, as in `[text](#label)`. It is then published without a warning and leads nowhere. Such a link without a text stops the build.

## Text and structure

Myst describes them in its [overview of the syntax](https://mystmd.org/guide/syntax-overview) and under [Typography](https://mystmd.org/guide/typography).

| Myst | Status | What it is | In Blyss |
| --- | --- | --- | --- |
| [Commonmark](https://mystmd.org/guide/commonmark) | Works | headings, lists, links, images, code and more | [Markdown in brief](/en/books/blyss/markdown-and-more/#markdown-in-brief) |
| [Tables](https://mystmd.org/guide/tables), task lists and bare URLs | Works | the additions of Github | [Github Flavored Markdown](/en/books/blyss/markdown-and-more/#github-flavored-markdown) |
| `> [!NOTE]` | Works | the callouts of Github | [Callouts](/en/books/blyss/authoring/markdown-spice/#callouts) |
| `[^1]` | Works | footnotes | [Footnotes](/en/books/blyss/authoring/markdown-spice/#footnotes) |
| `:::{name}` and ```` ```{name} ```` | Works | directives between colons or backticks, also one in another | [Directives](/en/books/blyss/authoring/markdown-spice/#directives) |
| `:key: value`, or lines between `---` | Works | the options of a directive | [Directives](/en/books/blyss/authoring/markdown-spice/#directives) |
| `{tip .dropdown #label}` | Considered | [options in the braces](https://mystmd.org/guide/inline-options), which Myst itself still tests | the directive stays text |
| `$…$` and `$$…$$ (label)` | Works | [formulae](https://mystmd.org/guide/math) in LaTeX | [Formulae](/en/books/blyss/authoring/labels-numbers-references/#formulae) |
| `(label)=` | Works | a [label](https://mystmd.org/guide/cross-references) for the next block | [Labels](/en/books/blyss/authoring/labels-numbers-references/#labels) |
| `[](#label)`, with `{number}`, `{name}` and `%s` in its text | Works | a reference to a label | within a page; one to another page is considered |
| `@label` | Considered | the short form of a reference | stays text |
| Numbers for headings | Considered | "Section 2.1" and references to it | headings have no numbers |
| `[text](./other.md)` | Considered | a link to another file of the project | write the URL, as in `/en/pages/about/` |
| Links to a digital object identifier (DOI), to Wikipedia or to another project | Considered | [external references](https://mystmd.org/guide/external-references) that fetch their title | an ordinary link with a text works |
| `![text](./image.png)` | Considered | an image beside the file | images are in `static/` |
| `% remark` | Considered | a line that readers do not see | shows as text; `<!-- remark -->` is hidden in both |
| `+++` | Considered | the start of a new [block](https://mystmd.org/guide/blocks) | shows as text |
| A term, and `: ` before its meaning on the next line | Considered | definition lists | shows as text |

## Directives

Myst lists them in its [reference of directives](https://mystmd.org/guide/directives). Components of a website add directives of their own, see [Components](/en/books/blyss/components/#component-templates-and-data).

| Myst | Status | What it is | In Blyss |
| --- | --- | --- | --- |
| `{admonition}`, `{note}`, `{tip}`, `{hint}`, `{important}`, `{attention}`, `{caution}`, `{warning}`, `{danger}`, `{error}`, `{seealso}` | Works | [callouts](https://mystmd.org/guide/admonitions) | with `class`, `open` and `label`; see [Callouts](/en/books/blyss/authoring/markdown-spice/#callouts) |
| `{figure}`, `{image}` | Works | [figures and images](https://mystmd.org/guide/figures) | with `alt`, `width`, `align` and `label`; see [Images and figures](/en/books/blyss/authoring/markdown-spice/#images-and-figures) |
| `{math}` | Works | [formulae](https://mystmd.org/guide/math) | see [Formulae](/en/books/blyss/authoring/labels-numbers-references/#formulae) |
| `{grid}`, `{grid-item}`, `{card}`, `{grid-item-card}` | Works | [grids and cards](https://mystmd.org/guide/dropdowns-cards-and-tabs) | with `header`, `footer` and `url`; the lines `^^^` and `+++` are considered. See [Grids and cards](/en/books/blyss/authoring/markdown-spice/#grids-and-cards) |
| `{mermaid}` | Works | [diagrams](https://mystmd.org/guide/diagrams) | by a component of the starter; see [Mermaid](/en/books/blyss/authoring/markdown-spice/#mermaid) |
| `{anywidget}` | Works | [widgets](https://mystmd.org/guide/widgets) | by a component of the starter; see [Widgets](/en/books/blyss/components/#widgets) and [what a widget can rely on](/en/books/blyss/components/#what-a-widget-can-rely-on) |
| `{tab-set}`, `{tab-item}` | Planned | [tabs](https://mystmd.org/guide/dropdowns-cards-and-tabs) | issue 145 |
| `{dropdown}` | Planned | [a title that opens a text](https://mystmd.org/guide/dropdowns-cards-and-tabs) | issue 145; until then, a callout with `:class: dropdown` |
| `{aside}`, `{margin}`, `{sidebar}`, `{topic}` | Planned | [notes beside the text](https://mystmd.org/guide/asides) | issue 145 |
| `{table}`, `{list-table}`, `{csv-table}` | Planned | [tables with captions](https://mystmd.org/guide/tables), from lists and from CSV | issue 145; tables in Markdown work |
| `{code}`, `{code-block}` | Planned | [code](https://mystmd.org/guide/code) with a caption, a file name and line numbers | issue 145; code blocks with a language work |
| `{blockquote}`, `{epigraph}`, `{pull-quote}` | Planned | quotations with their source | issue 145; quotations in Markdown work |
| `{glossary}` | Planned | [terms and their meanings](https://mystmd.org/guide/glossaries-and-terms) | issue 145 |
| `{toc}` | Planned | a table of contents within a text | issue 145; each page, post and doc has one of its own |
| `{bibliography}` | Planned | [a list of sources](https://mystmd.org/guide/citations) | issue 188; until then, the list follows the text by itself |
| `{include}`, `{literalinclude}` | Considered | the text of another file | |
| `{embed}` | Considered | [a part of another page](https://mystmd.org/guide/embed) | |
| `{iframe}` | Considered | a page of another website within a text | the HTML element `<iframe>` works |
| `{prf:theorem}`, `{prf:proof}`, `{prf:definition}` and their kind | Considered | [theorems and proofs](https://mystmd.org/guide/proofs-and-theorems) | |
| `{exercise}`, `{solution}` | Considered | [exercises](https://mystmd.org/guide/exercises) | |
| `{code-cell}` | Not planned | [code that runs](https://mystmd.org/guide/notebooks-with-markdown) | Blyss runs no notebooks |
| `{raw}`, `{div}` | Not planned | HTML, LaTeX or Typst as it is; a group with a class | HTML in the text works |
| `{index}`, `{show-index}` | Not planned | an index, as at the end of a printed book | |
| `{myst}`, `{mdast}` | Not planned | the live editor of Myst and its inner structure | the component `componentLiveDemo` shows Markdown live |

## Roles

Myst lists them in its [reference of roles](https://mystmd.org/guide/roles).

| Myst | Status | What it is | In Blyss |
| --- | --- | --- | --- |
| `{math}` | Works | a formula within a text | also between dollar signs |
| `{ref}`, `{numref}`, `{eq}` | Works | [references](https://mystmd.org/guide/cross-references) to labels | see [References](/en/books/blyss/authoring/labels-numbers-references/#references) |
| `{abbreviation}`, `{abbr}` | Works | an abbreviation with its meaning | [Roles](/en/books/blyss/authoring/markdown-spice/#roles) |
| `{keyboard}`, `{kbd}` | Works | a key | |
| `{subscript}`, `{sub}`, `{superscript}`, `{sup}` | Works | lowered and raised text | |
| `{delete}`, `{del}`, `{strike}`, `{underline}`, `{u}`, `{smallcaps}`, `{sc}` | Works | deleted and underlined text, and small capitals | small capitals need the starter's rule for the class `smallcaps` |
| `{button}` | Planned | a link that looks like a button | issue 145 |
| `{term}` | Planned | a reference to a glossary | issue 145 |
| `{cite}`, `{cite:p}`, `{cite:t}` | Works | [citations](https://mystmd.org/guide/citations) | [Citations](/en/books/blyss/authoring/markdown-spice/#citations), from `.bib` files |
| `{cite:year}`, `{cite:author}`, `{cite:alp}` and their kind | Considered | citations in other forms | |
| `{doc}`, `{download}` | Considered | links to a doc and to a file | an ordinary link works |
| `{chemicalFormula}`, `{chem}`, `{si}` | Considered | chemical formulae and units | a formula in LaTeX works |
| `{prf:ref}` | Considered | a reference to a theorem | |
| `{eval}` | Not planned | the result of code | Blyss runs no code of a text |

## Front matter

Myst lists its fields under [Front matter](https://mystmd.org/guide/frontmatter). Those of Blyss are described in [Pages and posts](/en/books/blyss/authoring/pages-and-posts/#front-matter-and-urls).

| Myst | Status | What it is | In Blyss |
| --- | --- | --- | --- |
| `title`, `subtitle`, `description` | Works | the names and the summary of a text | |
| `date` | Works | the date of a text | only as `2026-12-26`, also with a time |
| `tags` | Works | keywords for readers | |
| `authors`, `author` | Partly | the authors | names, or groups with `id`, `name`, `orcid`, `url`, `github` and `affiliations`; other fields of Myst cause a warning |
| `affiliations` | Partly | the institutions of the authors | names, or groups with `id`, `name` and `url` |
| `license` | Partly | the licence of a text | a URL or an identifier of Creative Commons, for the structured data |
| `thumbnail` | Partly | an image that stands for the page | for the structured data; without the field, Blyss takes no image from the text |
| `short_title`, `label`, `banner` | Considered | a short name, a label and a wide image of the page | |
| `keywords`, `copyright`, `doi` | Considered | what search engines and libraries ask for | |
| `abbreviations`, `parts`, `abstract` | Considered | abbreviations and parts such as an abstract | |
| `bibliography`, `math`, `numbering` | Considered | sources, short forms in LaTeX, and numbers | every `.bib` file in `_content/` counts, without a field |
| `github`, `edit_url`, `source_url` | Considered | links to the source | |
| `exports`, `downloads` | Not planned | PDF files, Word documents and other files | |
| `kernelspec`, `jupyter`, `execute`, `binder` | Not planned | the settings of notebooks | |
| `venue`, `volume`, `issue`, `funding`, `arxiv` | Not planned | details of a publication in a journal | |

Of YAML (the language of the front matter), Blyss reads fields, lists and groups of fields. A text of several lines, which starts with `|` or `>`, stops the build.

## Project and output

| Myst | Status | What it is | In Blyss |
| --- | --- | --- | --- |
| `myst.yml` | Not planned | the settings of a project | `blyss.config.js`; both files can be in one folder |
| [`toc`](https://mystmd.org/guide/table-of-contents) | Not planned | the order of the pages | `order` in the front matter |
| [Plugins](https://mystmd.org/guide/plugins) that add directives | Partly | a module of Javascript | the data file of a [component](/en/books/blyss/components/#component-templates-and-data), in a form of its own |
| Plugins that add roles or change the text | Not planned | | |
| Files of widgets | Works | paths from the Markdown file or from the folder of the project | see [Files of a widget](/en/books/blyss/components/#files-of-a-widget); Blyss also makes modules of [sources](/en/books/blyss/components/widgets-with-packages/), such as JSX |
| A website | Works | pages for the browser | plain HTML instead of an application in React |
| [PDF, Word, LaTeX and Typst](https://mystmd.org/guide/documents-exports) | Not planned | documents for print | |
| Notebooks (`.ipynb`) | Not planned | texts with code that runs | |
| The abstract syntax tree (AST) of each page as JSON | Not planned | the structure for other programs | structured data as [JSON-LD](/en/books/blyss/deployment/) |

## Blyss's own additions

Myst has no counterpart for these. It leaves such a field out with a warning, and shows such a directive as an unknown one.

| Blyss | What it is |
| --- | --- |
| `{contribution}` | a turn of a human or an AI agent; see [Agentic co-authoring](/en/books/blyss/agentic-co-authoring/) |
| `{recentPosts}` | the newest posts |
| `{componentSlider}` and the other components | see [Components](/en/books/blyss/components/) |
| `dateModified`, `translationKey`, `draft`, `order`, `slug`, `type` | fields of the front matter |
| `by` of an author | tells whether a human, an organisation or an AI agent writes; see [Authors](/en/books/blyss/authoring/pages-and-posts/#authors) |
| `statements` | facts for the structured data, also with other vocabularies; see [Statements of your own](/en/books/blyss/authoring/pages-and-posts/#statements-of-your-own) |
