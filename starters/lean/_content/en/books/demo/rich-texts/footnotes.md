---
title: Footnotes
description: Asides, sources and details below the text, numbered for you and linked both ways.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 9
translationKey: demo-rich-texts-footnotes
tags: [markdown, citations, scientific writing]
---

A footnote keeps a source or a side remark out of the way without losing it. Blyss numbers your footnotes, lists them below the text and links each one back to where you read it.

## See it

The first lighthouse of Alexandria stood for more than a millennium[^pharos]. Its name, Pharos, still means lighthouse in several languages[^names], and its light could be seen far out at sea[^pharos].

[^pharos]: Ancient writers describe it; its exact height is unknown.
[^names]: Such as *phare* in French and *faro* in Italian and Spanish.

    A footnote can have a second paragraph, indented by four spaces.

## The code

````markdown
The first lighthouse of Alexandria stood for more than a millennium[^pharos]. Its name, Pharos, still means lighthouse in several languages[^names], and its light could be seen far out at sea[^pharos].

[^pharos]: Ancient writers describe it; its exact height is unknown.
[^names]: Such as *phare* in French and *faro* in Italian and Spanish.

    A footnote can have a second paragraph, indented by four spaces.
````

## How to

- Mark the place with a caret and a name in square brackets, such as `[^pharos]`.
- Write the footnote on a line of its own anywhere in the file. Give it the same name, a colon, then the text.
- Choose any name without spaces: Blyss numbers the footnotes in the order of their first references.
- Refer to one footnote as often as you like; each reference links to it, and it links back to each of them.

## Learn more

- [Footnotes in "Markdown spice"](/en/books/blyss/authoring/markdown-spice/#footnotes)
