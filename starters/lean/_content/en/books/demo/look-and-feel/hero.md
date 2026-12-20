---
title: The hero
description: A showcase below the content of the home page, with components and cards of your choice.
order: 4
translationKey: demo-look-hero
---

The *hero* is the showcase of your home page: below its text, it shows what you want every visitor to see, such as a gallery, a diagram or a few cards that make your case. On a large screen it slides up over the page as the reader scrolls.

## See it

The hero lives on the home page only. Open the [home page](/en/) and scroll down: the hero "Why Blyss" follows the text, with three cards.

```{figure} /assets/img/demo/look/hero.svg
:alt: A sketch of a home page: the title and the text at the top, below them the hero in a tinted panel with its heading, a component and three cards
:width: 60%
:align: center

The home page with its hero below the text.
```

## The code

Each language has two files of its hero. `_content/en/hero.md` holds its components, each in a block with its own settings and text, here a slider above the cards:

````markdown
```{{componentSlider}}
---
title: Our first year
regionPosition: above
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
````

`_content/en/heroCards.md` holds its [cards](/en/books/demo/look-and-feel/cards/), and `blyss.config.js` switches them on:

```js
hero: {
  cards: true
},
```

## How to

1. Add the components of the hero to `_content/<language>/hero.md`, each in a block; the starter's file holds all of them, hidden in comments, ready to show.
2. Place a component below the cards with `regionPosition: below`.
3. Write the cards in `_content/<language>/heroCards.md`, and switch them on or off with `hero.cards`.
4. Leave both empty, and the home page has no hero at all.

## Learn more

- [Hero and overlay](/en/books/blyss/templates/#hero-and-overlay)
- [Components of the hero and the overlay](/en/books/blyss/components/#components-of-the-hero-and-the-overlay)
