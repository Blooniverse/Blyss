---
title: The overlay
description: On the kinds of pages you choose, a bar at the bottom of the window opens a panel of components and cards.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-look-overlay
tags: [design, components, cards]
---

The *overlay* keeps something useful one click away on every page, without taking room from your text: a bar waits at the bottom of the window. Its button opens a panel with the components and cards you choose.

## See it

Try it now: the button **Overlay** sits at the bottom right of this window. Click it, and a panel opens. It shows the media player "Blyss in under a minute", a slider and the cards "Good to know". Close the panel with its button **Close**, with Escape or with a click outside.

```{figure} /assets/img/blyss/books/demo/look/overlay.svg
:alt: Two sketches of a page. On the left, the overlay is closed: a bar with a button at the bottom of the window; on the right, the panel with a component and three cards is open.
:width: 80%
:align: center

The overlay closed and opened.
```

When you reach the end of a page, the bar fades into the footer and leaves only its button.

## The code

The slider below the media player is a block in `_content/en/overlay.md`, with its own title and text:

````markdown
```{componentSlider}
---
title: Slider in the overlay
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

Below it, the file goes on with the [cards](/en/books/demo/look-and-feel/cards/) "Good to know".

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
  }
},
synchroniseHeroOverlay: false,
```

## How to

1. Write the overlay in `_content/<language>/overlay.md`: text, cards and components, in the order it should show them.
2. Choose the kinds of pages in `overlay.showOn`: pages, posts, docs, home pages, lists and not-found pages.
3. Set `synchroniseHeroOverlay: true` to show the content of the hero in the overlay instead.

## Learn more

- [Hero and overlay](/en/books/blyss/templates/#hero-and-overlay)
- [Components of the hero and the overlay](/en/books/blyss/components/#components-of-the-hero-and-the-overlay)
