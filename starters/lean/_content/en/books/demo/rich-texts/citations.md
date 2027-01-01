---
title: Citations
description: Sources cited by a short key and listed below the text, in one style and linked both ways.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 8
translationKey: demo-rich-texts-citations
tags: [markdown, science, citations, scientific writing]
---

Say where a thought comes from, and leave the rest to Blyss. A *citation* names a source by a short key. Blyss writes the authors and the year in its place, and lists every source below the text.

## See it

{cite}`knuth1984` asked programmers to explain a program to people, not only to instruct a computer. A few lines can be enough to open up a whole language {cite:p}`{see}kernighan1988{chap. 1}`. Today, widgets explain with things to touch {cite:p}`manz2024anywidget; knuth1984`.

## The code

````markdown
{cite}`knuth1984` asked programmers to explain a program to people, not only to instruct a computer. A few lines can be enough to open up a whole language {cite:p}`{see}kernighan1988{chap. 1}`. Today, widgets explain with things to touch {cite:p}`manz2024anywidget; knuth1984`.
````

The sources stand in a file with the ending `.bib` in `_content/bib/`, here `sources.bib`:

````bibtex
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
````

## How to

- Save your sources in a `.bib` file. Reference managers such as Zotero write one, and many journals offer an entry beside each article.
- Write `{cite}` where the authors are part of the sentence, and `{cite:p}` for a citation in brackets.
- Separate several sources with a semicolon. Put words before and after a key in braces.
- Follow a citation to its source, and the arrow there back to the text.

## Learn more

- [Citations in "Markdown spice"](/en/books/blyss/authoring/markdown-spice/#citations)
