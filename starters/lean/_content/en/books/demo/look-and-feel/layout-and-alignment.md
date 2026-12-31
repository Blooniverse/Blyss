---
title: Layout and alignment
description: Set the margins, the paddings and the alignment of the pages, the hero and the overlay with a few lines of configuration.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-look-layout
tags: [design, configuration]
---

Centred like a magazine cover or left-aligned like a report? Seven settings decide how much room your content gets and where it stands. The home page, the other pages, the hero and the overlay each have their own alignment. That way, every part can find its tone.

## See it

The four alignments side by side. The dashed line marks the text column:

:::{figure}
![Left-aligned: the text column and its text start at the left edge of the page](/assets/img/blyss/books/demo/look/align-left.svg)
![Centred: the text column stands in the middle, and every line is centred in it](/assets/img/blyss/books/demo/look/align-center.svg)
![Centred column, left-aligned text: the text column stands in the middle, and its lines start on its left](/assets/img/blyss/books/demo/look/align-center-left.svg)
![Centred except the cards: the heading and the component of the hero are centred, the cards below keep their text on the left](/assets/img/blyss/books/demo/look/align-center-extra.svg)

`left`, `center`, `centerLeft` for pages, and `centerExtra` for the hero and the overlay.
:::

This doc follows `alignOther`, which the starter sets to `centerLeft`: its lines start on the left. The [home page](/en/) uses `center` for its text and `centerExtra` for its hero. Open the overlay at the bottom of this page to see `centerExtra` there too.

## The code

The starter's settings, in `blyss.config.js`:

```js
layout: {
  margin: "2vmin",
  alignHome: "center",
  alignOther: "centerLeft",
  paddingHero: "1rem",
  alignHero: "centerExtra",
  paddingOverlay: "1rem",
  alignOverlay: "centerExtra"
},
```

## How to

- `margin` is the space between the coloured frame and the content. `paddingHero` and `paddingOverlay` are the space above and below the content of the hero and of the opened overlay. Each is a length in `px`, `rem`, `vw`, `vh`, `vmin` or `vmax`.
- `alignHome` aligns the home pages; `alignOther` aligns all other pages, posts, docs, lists and not-found pages. Both take `left`, `center` or `centerLeft`.
- `alignHero` and `alignOverlay` align the hero and the overlay: `left`, `center` or `centerExtra`, which centres everything but the cards. In the starter, the content after the hero takes `paddingHero` and `alignHero` too.
- The footer always starts on the left, whatever the alignment of the page.

## Learn more

- [Templates, with the layout placeholders](/en/books/blyss/templates/#templates)
- [Configuration](/en/books/blyss/configuration/#configuration)
