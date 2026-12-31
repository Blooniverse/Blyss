---
title: The hero
description: A showcase below the content of the home page, with text, cards and components of your choice.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: demo-look-hero
tags: [design, components, cards]
---

The *hero* is the showcase of your home page. It stands below the text and shows what you want every visitor to see: a gallery, a diagram or a few cards that make your case. On a large screen, the hero slides up over the page as the reader scrolls.

## See it

The hero lives on the home page only. Open the [home page](/en/) and scroll down: the hero follows the text. It shows the heading "Why Blyss", a widget of the solar system and three cards. Further down, "Start now" is the content after the hero: three cards that are links and the media player "Blyss in under a minute". The player has simple controls, and its playlist waits behind its button.

```{figure} /assets/img/blyss/books/demo/look/hero.svg
:alt: A sketch of a home page with the title and the text at the top. Below them, the hero is a tinted panel with its heading, a component and three cards.
:width: 60%
:align: center

The home page with its hero below the text.
```

## The code

`_content/en/hero.md` holds all of the hero, in its order: Markdown as in a page, with text, [cards](/en/books/demo/look-and-feel/cards/) and components. Each component has a block with its own settings and text. Here a slider above two cards:

````markdown
```{componentSlider}
---
title: Our first year
start: 1
end: 12
steps:
  - value: 1
    description: Opening day
  - value: 6
    description: Half a year
  - value: 12
    description: One year
---

Slide through our first twelve months.
```

### Why us

::::{grid} 1 1 2

:::{card} Close by
Our shop is around the corner.
:::

:::{card} Open late
Until ten, every day.
:::

::::
````

## How to

1. Write the hero in `_content/<language>/hero.md`: text, cards and components, in the order it should show them.
2. Add a component in a block; the starter's `overlay.md` holds all of them, ready to copy.
3. Move a component above or below the cards by moving its block.
4. Leave the file empty or delete it, and the home page of that language has no hero at all.
5. Write `_content/<language>/heroAfter.md` to show more below the hero, as "Start now" does. The title of the file becomes the heading, and its text follows.

## Learn more

- [Hero and overlay](/en/books/blyss/templates/#hero-and-overlay)
- [Components of the hero and the overlay](/en/books/blyss/components/#components-of-the-hero-and-the-overlay)
