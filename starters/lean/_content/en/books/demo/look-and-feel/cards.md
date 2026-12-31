---
title: Cards
description: Short texts side by side in a page, a post, a doc, the hero or the overlay, written as a grid of cards.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 6
translationKey: demo-look-cards
tags: [design, markdown, cards]
---

*Cards* present a few key points at a glance: short texts side by side under one heading. They stand in as many columns as the screen has room for. You write them as a `{grid}` of `{card}`s in any Markdown, and Blyss lays them out.

## See it

Open the overlay with the button **Overlay** at the bottom of this window: its three cards "Good to know" stand side by side below the slider. The hero of the [home page](/en/) shows the cards "Why Blyss" with lists, links and a callout.

```{figure} /assets/img/blyss/books/demo/look/cards.svg
:alt: A sketch of three cards side by side under a dark heading. Each has a blue title and a list, and one has a callout.
:width: 60%
:align: center

Cards under their heading, each as long as its text.
```

## The code

The cards of the overlay stand in `_content/en/overlay.md`, below a `###` heading. A `{grid}` holds them; its fence is longer than theirs. The argument of each `{card}` is its title:

```markdown
### Good to know

::::{grid} 1 1 2 3

:::{card} On the pages you choose
The overlay waits as a bar at the bottom of the window. `overlay.showOn` in `blyss.config.js` switches it on or off for each kind of page: pages, posts, docs, home pages, lists and "not found" pages.
:::

:::{card} Its own content
`_content/en/overlay.md` holds all of it, in its order: the slider above, these cards and any other Markdown. Each component stands there with its settings and its text. The hero of the home pages has a file of its own, `hero.md`.
:::

:::{card} Or a copy of the hero
With `synchroniseHeroOverlay: true`, the overlay shows the content of `hero.md` instead of its own.
:::

::::
```

## How to

1. Write a `{grid}` with a `{card}` for each key point: in `_content/<language>/hero.md` or `overlay.md`, or in any page, post or doc.
2. Give each card its title after `{card}`; within a card, use lists, links and callouts as you like.
3. Choose the columns with the numbers after `{grid}`, such as `1 1 2 3` (from the narrowest grid to the widest).
4. Make a whole card a link with `:link:`, and add a line above or below its text with `:header:` and `:footer:`.

## Learn more

- [Grids and cards](/en/books/blyss/authoring/markdown-spice/#grids-and-cards)
- [Hero and overlay](/en/books/blyss/templates/#hero-and-overlay)
