---
title: The overlay
description: A bar at the bottom of the window whose button opens a panel of components and cards, on the kinds of pages you choose.
order: 5
translationKey: demo-look-overlay
---

The *overlay* keeps something useful one click away on every page, without taking room from your text: a bar waits at the bottom of the window, and its button opens a panel with the components and cards you choose.

## See it

Try it now: the button **Overlay** sits at the bottom right of this window. Click it, and a panel opens with a slider and the cards "Good to know". Close it with its button **Close**, with Escape or with a click outside.

```{figure} /assets/img/demo/look/overlay.svg
:alt: Two sketches of a page: on the left the closed overlay, a bar with a button at the bottom of the window; on the right the opened panel with a component and three cards
:width: 80%
:align: center

The overlay closed and opened.
```

When you reach the end of a page, the bar fades into the footer and leaves only its button.

## The code

The slider in the panel is a block in `_content/en/overlay.md`, with its own title and text:

````markdown
```{{componentSlider}}
---
title: Slider in the overlay
regionPosition: above
start: 1
end: 10000
steps:
  - value: 1
    description: A Start
  - value: 2500
    description: A Quarter
  - value: 5000
    description: A Half
  - value: 7500
    description: Three Quarters
  - value: 10000
    description: And Full
---

This title and this text are the overlay's own: they stand in the block of the slider in `_content/en/overlay.md`.
```
````

`blyss.config.js` chooses the kinds of pages that show it:

```js
overlay: {
  showOn: {
    page: true,
    post: true,
    book: true,
    home: false,
    list: true,
    "not-found": true
  },
  cards: true
},
synchroniseHeroOverlay: false,
```

## How to

1. Put the components of the overlay in `_content/<language>/overlay.md`, and its cards in `overlayCards.md`.
2. Switch the cards on or off with `overlay.cards`.
3. Choose the kinds of pages in `overlay.showOn`: pages, posts, docs, home pages, lists and not-found pages.
4. Set `synchroniseHeroOverlay: true` to show the components and the cards of the hero in the overlay instead.

## Learn more

- [Hero and overlay](/en/books/blyss/templates/#hero-and-overlay)
- [Components of the hero and the overlay](/en/books/blyss/components/#components-of-the-hero-and-the-overlay)
