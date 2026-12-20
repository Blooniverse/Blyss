---
title: Cards
description: Short texts side by side in the hero and the overlay, each written as a section of one Markdown file.
order: 6
translationKey: demo-look-cards
---

*Cards* present a few key points at a glance: short texts side by side under one heading, as many columns as the screen has room for. You write them as plain Markdown sections, and Blyss lays them out.

## See it

Open the overlay with the button **Overlay** at the bottom of this window: its three cards "Good to know" stand side by side below the slider. On the [home page](/en/), the hero shows the cards "Why Blyss", with lists, links and a callout.

```{figure} /assets/img/demo/look/cards.svg
:alt: A sketch of three cards side by side under a dark heading, each with a blue title and a list, one with a callout
:width: 60%
:align: center

Cards under their heading, each as long as its text.
```

## The code

The cards of the overlay are `_content/en/overlayCards.md`. Its `title` is their heading, and each `####` heading starts a card:

```markdown
---
title: Good to know
---

#### On the pages you choose

The overlay waits as a bar at the bottom of the window. `overlay.showOn` in `blyss.config.js` switches it on or off for each kind of page: pages, posts, docs, home pages, lists and "not found" pages.

#### Its own content

These cards come from `_content/en/overlayCards.md`, and the components above them from `_content/en/overlay.md`, which gives each its settings and its text and can place it below the cards as well. The hero of the home pages has files of its own.

#### Or a copy of the hero

With `synchroniseHeroOverlay: true`, the overlay shows the components and the cards of the hero instead of its own.
```

## How to

1. Write the cards of the hero in `_content/<language>/heroCards.md` and those of the overlay in `overlayCards.md`.
2. Start each card with a `####` heading; within a card, use `#####` and `######` headings, lists, links and callouts as you like.
3. Avoid `#`, `##` and `###` headings in these files: the build stops and tells you where.
4. Switch the cards on or off with `hero.cards` and `overlay.cards` in `blyss.config.js`.

## Learn more

- [Hero and overlay, with the cards](/en/books/blyss/templates/#hero-and-overlay)
