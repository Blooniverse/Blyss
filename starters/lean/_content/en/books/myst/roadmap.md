---
title: Roadmap
description: The way of Blyss to Myst, from the first callouts to the next steps, in order and with links to the issues.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 3
translationKey: myst-roadmap
tags: [myst, markdown]
---

This roadmap gives an order, not dates. The issues on Github hold the details: [issue 145](https://github.com/Blooniverse/Blyss/issues/145) plans the building blocks and roles, [issue 161](https://github.com/Blooniverse/Blyss/issues/161) the front matter, the components and the widgets. [Issue 209](https://github.com/Blooniverse/Blyss/issues/209) plans more structured data, with further fields of the front matter.

Status: 1 January 2027. The [latest version](https://github.com/Blooniverse/Blyss/blob/main/starters/lean/_content/en/books/myst/roadmap.md) is on Github.

## What is done

### Blyss 1.0.0

<div class="timeline">

- Callouts, figures and formulae as in Myst ([#32](https://github.com/Blooniverse/Blyss/pull/32))
- Labels, numbers, `{admonition}`, callouts that open at a click, and figures with several images ([#33](https://github.com/Blooniverse/Blyss/pull/33))
- References to labels, also with the roles `{ref}`, `{numref}` and `{eq}` ([#34](https://github.com/Blooniverse/Blyss/pull/34))
- Options that only Myst uses no longer stop the build: it warns and goes on ([#84](https://github.com/Blooniverse/Blyss/pull/84))

</div>

### Blyss 2.0.0

<div class="timeline">

- Grids and cards ([#153](https://github.com/Blooniverse/Blyss/pull/153))
- Myst's own parser as an experimental option, after a [trial](https://github.com/Blooniverse/Blyss/issues/159) ([#160](https://github.com/Blooniverse/Blyss/pull/160))
- Following Myst becomes a rule for everyone who works on Blyss ([#162](https://github.com/Blooniverse/Blyss/pull/162))
- Front matter with the names of Myst: `date`, `subtitle`, `authors` and `tags` ([#163](https://github.com/Blooniverse/Blyss/pull/163))
- Components are directives, such as `{componentSlider}` ([#164](https://github.com/Blooniverse/Blyss/pull/164))
- Widgets with `{anywidget}`, diagrams with `{mermaid}`, and paths as in Myst ([#165](https://github.com/Blooniverse/Blyss/pull/165))
- A comparison of terms, in [Terminology](/en/books/blyss/terminology/) ([#166](https://github.com/Blooniverse/Blyss/pull/166))
- A [solar system](/en/books/demo/widgets/solar-system/), which shows how far a widget can go ([#168](https://github.com/Blooniverse/Blyss/pull/168))
- [Widgets in JSX and Typescript](/en/books/blyss/components/widgets-with-packages/), with React and other packages of npm; finished modules, `.mjs` and `.js`, are published as they are, as in Myst ([#170](https://github.com/Blooniverse/Blyss/pull/170))
- [Small roles](/en/books/blyss/authoring/markdown-spice/#roles): abbreviations, keys, subscript and superscript, deleted and underlined text, and small capitals ([#179](https://github.com/Blooniverse/Blyss/pull/179))
- [Citations](/en/books/blyss/authoring/markdown-spice/#citations) with `{cite}`, `{cite:p}` and `{cite:t}`, from `.bib` files ([#186](https://github.com/Blooniverse/Blyss/pull/186))
- [More about authors and texts](/en/books/blyss/authoring/pages-and-posts/#authors-licence-and-image) in the front matter: authors with fields such as `orcid` and `affiliations`; also a licence and an image for the structured data ([#215](https://github.com/Blooniverse/Blyss/pull/215))
- [One front matter](/en/books/blyss/authoring/pages-and-posts/#front-matter-and-urls) for pages, posts and docs: subtitle, dates, authors and tags work alike on all three ([#218](https://github.com/Blooniverse/Blyss/pull/218))
- [Statements of your own](/en/books/blyss/authoring/pages-and-posts/#statements-of-your-own) in the structured data, with the field `statements`, an addition of Blyss ([#223](https://github.com/Blooniverse/Blyss/pull/223))
- [Provenance](/en/books/blyss/agentic-co-authoring/#provenance-for-programs) of the turns of humans and AI agents in the structured data, an addition of Blyss ([#224](https://github.com/Blooniverse/Blyss/pull/224))
- [Organisations and AI agents as authors](/en/books/blyss/authoring/pages-and-posts/#authors), with `by`, an addition of Blyss ([#229](https://github.com/Blooniverse/Blyss/pull/229))
- [What a widget can rely on](/en/books/blyss/components/#what-a-widget-can-rely-on): the supported part of the specification of anywidget, tried with the same widgets in Blyss and in Myst ([#227](https://github.com/Blooniverse/Blyss/pull/227))
- [A theme for Myst](/en/books/myst/to-myst-and-back/#with-the-look-of-your-website) and Jupyter Book 2 in the starter, experimental: it shows the texts of a website in its own look ([#PRNUM](https://github.com/Blooniverse/Blyss/pull/PRNUM))

</div>

## What comes next

<div class="timeline">

1. **More building blocks**: tabs, dropdowns, asides and buttons. (Issue 145)
2. **Advice on the building blocks**: which one helps when, for authors and for AI agents, and how HTML of one's own can match them. (Issue 145)
3. **More directives**: tables with captions, tables from lists and from comma-separated values (CSV), code with a caption and a file name, quotations with their source, glossaries, and a table of contents. (Issue 145)

</div>

On demand, once a website needs them:

- **A bibliography** with `{bibliography}`: the list of sources in a place of one's own, or one list for a whole book. ([Issue 188](https://github.com/Blooniverse/Blyss/issues/188))
- **Components as packages** of npm, once their interface is stable ([issue 92](https://github.com/Blooniverse/Blyss/issues/92)). [Widgets](/en/books/blyss/components/widgets-with-packages/) can come from packages already.
- **All of YAML** in the front matter (such as texts of several lines), through a further package. (Issue 161)
- **Little interactive explanations**, such as a recipe in a text whose numbers follow a slider. (Issue 145)

## Under consideration

These parts of Myst would suit Blyss, but no issue plans them. A place on this list is no promise:

- **Links by file**, as in `[the next doc](./next.md)`. This would close the largest gap between the two tools.
- **More forms of citations**, such as the year alone with `{cite:year}`.
- **Hidden remarks**: lines that start with `%`, which Blyss shows today.
- **More warnings**: for directives and roles of Myst that Blyss does not know yet. Links to labels that a page lacks could cause a warning, too. Today, both pass without a word.
- **Images beside the text**, named by a relative path.
- **Definition lists**, references with `@`, options in the braces (as in `{tip .dropdown}`), and the lines `^^^` and `+++` in cards.
- **Widgets that use other widgets**, as the specification of anywidget describes them. Myst has no way to name a widget of a page yet, but [considers its label for it](https://github.com/jupyter-book/mystmd/issues/2961).
- **Numbered headings**, and references from one page to another.
- **Including** other files and embedding parts of other pages, as well as theorems, proofs and exercises.
- **Further fields** of the front matter, such as keywords, abbreviations and an abstract.
- **Myst's official test cases** as tests of Blyss.

[Myst specs](/en/books/myst/specs/) shows the status of each directive, role and field.

## How the roadmap changes

An idea becomes a plan once an issue describes it. Whoever changes what Blyss reads of Myst updates this book in the same pull request. An issue that plans a step gets its line here. Is something missing? [Open an issue](https://github.com/Blooniverse/Blyss/issues) and tell what you would use it for.
