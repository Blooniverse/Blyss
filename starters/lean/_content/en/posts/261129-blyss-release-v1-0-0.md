---
title: "Blyss 1.0.0: the first release on npm"
description: Blyss 1.0.0 brings the multilingual static site generator to npm, with a bilingual starter, books, formulas, components and co-authoring with AI agents.
date: 2026-11-29
authors:
  - name: Blooniverse
    by: organization
translationKey: 261129-blyss-release-v1-0-0
tags: [blyss]
---

Blyss 1.0.0 is the first release of Blyss on npm, as [`@blooniverse/blyss`](https://www.npmjs.com/package/@blooniverse/blyss), and on [Github](https://github.com/Blooniverse/Blyss/releases/tag/v1.0.0). It turns Markdown into a static website in as many languages as you need, English and German to start with. It runs on Node.js 24 or newer and depends on three packages only: marked, highlight.js and Temml. None of them has dependencies of its own.

## Start a website

```bash
npx @blooniverse/blyss@latest init my-site
cd my-site
npm install
npm run build
npm run start
```

Then open `http://localhost:3000`. [Installation and commands](/en/books/blyss/installation/) explains each step.

## What 1.0.0 brings

- **A bilingual starter**: `blyss init` copies a complete website in English and German – with pages, posts, tags, a sitemap and a book on Blyss. A [further language](/en/books/blyss/configuration/#languages) needs its entry in `blyss.config.js` and its content.
- **Commands for authors and agents**: `blyss new` creates a draft with a valid front matter. `blyss check` reports every broken file at once (also as JSON). `blyss serve --watch` rebuilds on each change and reloads the open pages.
- **Books**: [books](/en/books/blyss/authoring/books/) gather docs, with a navigation, a table of contents and a pager.
- **Markdown and more**: LaTeX formulas (which the build turns into MathML), footnotes and highlighted code. Callouts, figures, labels and references work as in Myst. See [Markdown and more](/en/books/blyss/markdown-and-more/).
- **Components**: a [component](/en/books/blyss/components/) brings its template, stylesheet and script. A block in the Markdown gives each occurrence of the component a text and settings of its own. That is how the starter shows diagrams of Mermaid, flowchart.js and Vega-Lite. The live demo of Markdown on its home pages works the same way.
- **Co-authoring with AI agents**: the directive `{contribution}` shows who wrote each turn of a text. `AGENTS.md` tells an agent how to work on the website. See [Agentic co-authoring](/en/books/blyss/agentic-co-authoring/).
- **Hosting**: the build writes plain files into `public/` – also for a website below a path, such as a project site on Github Pages. For Azure Static Web Apps, the starter brings a configuration. See [Deployment and SEO](/en/books/blyss/deployment/).

## From Blyss 0.9

A website made with Blyss 0.9 needs changes. To name a few, `content/` is now `_content/`, pages are published below `/<language>/pages/` and dollar signs now start formulas. The [changelog of 1.0.0](https://github.com/Blooniverse/Blyss/blob/main/CHANGELOG.md#100--2026-11-29) lists all changes under "Breaking changes". Read it before you update.
