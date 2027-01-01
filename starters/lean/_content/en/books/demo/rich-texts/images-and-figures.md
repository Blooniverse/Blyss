---
title: Images and figures
description: Pictures with captions, sizes and alignment, numbered for you and shown side by side.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 6
translationKey: demo-rich-texts-figures
tags: [visualisation, markdown, media, figures, scientific writing]
---

A picture says more with a caption. A *figure* gives an image a caption, a size and a place on the page. Give the figure a label, and Blyss numbers it for you.

## See it

```{figure} /assets/img/blyss/books/demo/rich-texts/balloon.svg
:label: fig-balloon
:alt: A yellow and blue hot-air balloon drifting past white clouds
:width: 35%
:align: center

A hot-air balloon over the **morning clouds**.
```

:::{figure}
:label: fig-outdoors

![A yellow kite flying above blue hills](/assets/img/blyss/books/demo/rich-texts/kite.svg)
![A sailing boat with white sails on a blue sea](/assets/img/blyss/books/demo/rich-texts/boat.svg)

Two days outdoors: one on the hills, one on the sea.
:::

## The code

````markdown
```{figure} /assets/img/blyss/books/demo/rich-texts/balloon.svg
:label: fig-balloon
:alt: A yellow and blue hot-air balloon drifting past white clouds
:width: 35%
:align: center

A hot-air balloon over the **morning clouds**.
```

:::{figure}
:label: fig-outdoors

![A yellow kite flying above blue hills](/assets/img/blyss/books/demo/rich-texts/kite.svg)
![A sailing boat with white sails on a blue sea](/assets/img/blyss/books/demo/rich-texts/boat.svg)

Two days outdoors: one on the hills, one on the sea.
:::
````

## How to

- Write `{figure}` and the URL of the image after the fence, then its caption as the body.
- Describe the image for readers who cannot see it with `:alt:`.
- Set its size with `:width:` (such as `35%` or `300px`) and its place with `:align:` `left`, `center` or `right`.
- Give it a `:label:` and Blyss numbers it: "Figure 1", "Figure 2" and so on.
- Leave out the URL and put several images in the body: they stand side by side, each with a letter.

## Learn more

- [Images and figures in "Markdown spice"](/en/books/blyss/authoring/markdown-spice/#images-and-figures)
- [Figures in "Labels, numbers, references"](/en/books/blyss/authoring/labels-numbers-references/#figures)
