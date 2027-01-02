---
title: Syntax & more
subtitle: Every block once
description: All blocks of Myst that the theme shows.
date: 2026-12-01
dateModified: 2026-12-24
authors:
  - name: Ada Lovelace
    orcid: 0000-0002-1825-0097
    affiliations: [Analytical Engines]
tags: [Über uns, alpha]
---

## Text

**Bold**, *italic*, {del}`gone`, H{sub}`2`O, x{sup}`2`, {kbd}`Ctrl`, {abbr}`HTML (Hypertext Markup Language)` and `a < b`.

- [x] done
- [ ] open

1. one
2. two

   second paragraph

> A quotation

A note[^first], the same again[^first] and another[^second].

[^first]: The *first* note.
[^second]: The second note cites {cite:t}`knuth1984`.

### Formulae

Inline $a^2 < b$ and

```{math}
:label: pythagoras
a^2 + b^2 = c^2
```

See [](#pythagoras), [](#figure-waves), [the section](#tables) and [](#video-player).

(tables)=
## Tables

| Left | Right |
| :--- | ---: |
| a | 1 |

```{list-table} A table with a caption
:header-rows: 1
* - Name
  - Value
* - x
  - 2
```

## Blocks

```{figure} ../../media/waves.svg
:name: figure-waves
:width: 50%
:align: center
:alt: Waves
Three waves
```

:::{warning} Mind the gap
Careful.
:::

:::{tip}
:class: dropdown
Hidden at first.
:::

:::{dropdown} More
Details.
:::

::::{tab-set}
:::{tab-item} First
One
:::
:::{tab-item} Second
Two
:::
::::

::::{grid} 1 2 2 3
:::{card} A card
:link: ./components.md
Body
:::
:::{card}
Plain
:::
::::

:::{prf:theorem} Euclid
:label: euclid
There are infinitely many primes.
:::

### Twice

:::{note}
:label: twice
This callout and the heading above it have one name. See [](#twice).
:::

:::{aside}
Beside the text.
:::

Term
: Its definition

```{code-block} javascript
:caption: A caption
const a = "<b>";
```

```{mermaid}
flowchart LR
  a --> b
```

Cited in parentheses {cite:p}`knuth1984`.

```{iframe} https://example.com/embed
```
