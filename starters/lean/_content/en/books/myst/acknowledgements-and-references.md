---
title: Acknowledgements and references
description: The people and projects that Blyss owes its language to, how to cite them, and the sources of this book.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 8
translationKey: myst-acknowledgements
tags: [myst, science, citations, jupyter]
---

Blyss invents little syntax of its own because others have done that work, and done it well. This chapter thanks them. It also shows how to cite them.

## Acknowledgements

- **Myst**: the language, its specification and its document engine. The Executable Books team created the language with a grant from the Sloan Foundation. The engine began at Curvenote, which developed it further with the team and 2i2c. Today, the community of Project Jupyter takes care of all three.
- **Jupyter Book**: the project that Myst was made for. It shows what a book of structured texts can be.
- **anywidget**: the specification that the [widgets](/en/books/blyss/components/#widgets) of Blyss follow. It comes from Trevor Manz, Nezar Abdennur and Nils Gehlenborg.
- **Sphinx and ReStructuredText**: the origin of directives and roles, which Myst brought to Markdown.
- **Commonmark**: the common standard of Markdown, on which Myst builds.

## Cite them

Do you use these tools in scientific work? Their makers ask you to cite them:

- **The document engine of Myst**: its entry at Zenodo, an archive for research {cite:p}`mystmd`. Each version has its own Digital Object Identifier (DOI); name the version that you use.

  [![DOI 10.5281/zenodo.14805610](/assets/img/blyss/books/myst/doi-mystmd.svg)](https://doi.org/10.5281/zenodo.14805610)

- **Jupyter Book 2 and Myst**: the paper on both {cite:p}`jupyter2025book`.
- **Myst in scientific publishing**: the paper on the ideas behind it {cite:p}`cockett2024continuous`.
- **anywidget**: the paper on its widgets {cite:p}`manz2024anywidget`.

The projects explain it themselves: [Cite Myst](https://mystmd.org/guide/cite) and [Cite Jupyter Book](https://jupyterbook.org/cite). Texts in Blyss cite by a short key, as this page does. See [Citations](/en/books/blyss/authoring/markdown-spice/#citations).

## Sources on the web

- **History**: the [background of Myst](https://mystmd.org/guide/background) and the [history of Jupyter Book](https://jupyterbook.org/community/history).
- **Language**: the [specification of Myst](https://mystmd.org/spec), its [guide](https://mystmd.org/guide) and its [guiding principles](https://mystmd.org/guide/guiding-principles).
- **Widgets**: the [docs of anywidget](https://anywidget.dev/) and its [source](https://github.com/manzt/anywidget).
