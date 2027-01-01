---
title: Mermaid diagrams
description: Draw flowcharts, pie charts and timelines from a few lines of text with Mermaid, and give each diagram a title.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 6
translationKey: demo-components-mermaid
tags: [visualisation, data-visualisation, components, diagrams, mermaid]
---

Describe a diagram in words, and the page draws it: Mermaid turns a few lines of text into a flowchart, a pie chart or a timeline. Change a line, and the diagram follows; no drawing program needed.

## See it

```mermaid
flowchart LR
  idea[An idea] --> draft[A draft]
  draft --> review{Ready?}
  review -- yes --> publish[Publish]
  review -- not yet --> draft
```

The directive `{mermaid}` of Myst gives a diagram a title and settings of its own, here the theme `forest`:

```{mermaid}
---
title: How we spend a Sunday
theme: forest
---
pie
  "Sleeping in" : 3
  "A walk by the lake" : 2
  "Cooking" : 2
  "Reading" : 4
```

## The code

````markdown
```mermaid
flowchart LR
  idea[An idea] --> draft[A draft]
  draft --> review{Ready?}
  review -- yes --> publish[Publish]
  review -- not yet --> draft
```

```{mermaid}
---
title: How we spend a Sunday
theme: forest
---
pie
  "Sleeping in" : 3
  "A walk by the lake" : 2
  "Cooking" : 2
  "Reading" : 4
```
````

## How to

- Write the diagram in a fenced code block in the language `mermaid`; the [Mermaid documentation](https://mermaid.js.org/) lists its kinds.
- For a title or a theme of its own, use the directive `{mermaid}`. Put `title` and `theme` between two lines of `---` above the code.
- The browser draws a diagram when it comes near the window; until then, and without Javascript, the code is shown.
- Mermaid comes from a content delivery network by default; you can also [host the diagram libraries yourself](/en/books/blyss/components/#host-diagram-libraries-yourself).

## Learn more

- [Diagrams in the Documentation](/en/books/blyss/authoring/markdown-spice/#diagrams)
