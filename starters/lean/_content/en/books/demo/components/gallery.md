---
title: Gallery
description: Show a series of images as a strip that visitors browse, enlarge and read the captions of.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: demo-components-gallery
tags: [components, media, figures, storytelling]
---

Tell a story in pictures: the gallery lines up your images and brings one at a time to the centre. There the image shows its caption, and a click or a touch enlarges it. You write a plain list of images, and Blyss does the rest.

## See it

A day at the lake, from dawn to night. Use the arrows or the arrow keys to move along. Click or touch the image in the centre to see it larger: the arrow keys move along there too.

```{componentGallery}
---
title: A day at the lake
---

- ![A lake at dawn below a peach sky, the sun just above the hills](/assets/img/blyss/books/demo/components/dawn.svg) Dawn: the first light on the water
- ![The lake in the morning below a light blue sky, with green hills](/assets/img/blyss/books/demo/components/morning.svg) Morning: the hills turn green
- ![The lake at noon below a bright blue sky, the sun high above](/assets/img/blyss/books/demo/components/noon.svg) Noon: the sun at its highest
- ![The lake at sunset below an orange sky, the red sun low on the right](/assets/img/blyss/books/demo/components/sunset.svg) Sunset: the water glows *orange*
- ![The lake at dusk below a violet sky, with the first star](/assets/img/blyss/books/demo/components/dusk.svg) Dusk: the first star appears
- ![The lake at night below a crescent moon and stars](/assets/img/blyss/books/demo/components/night.svg) Night: moonlight on the lake
```

The same gallery can look quite different. This one shows only the evening, with taller images, a centre that hardly grows and slower scrolling:

```{componentGallery}
---
title: The evening
heightOverall: 12rem
heightCenter: 110%
animationSpeedScrolling: 800ms
---

- ![The lake at sunset below an orange sky, the red sun low on the right](/assets/img/blyss/books/demo/components/sunset.svg) Sunset
- ![The lake at dusk below a violet sky, with the first star](/assets/img/blyss/books/demo/components/dusk.svg) Dusk
- ![The lake at night below a crescent moon and stars](/assets/img/blyss/books/demo/components/night.svg) Night
```

## The code

Each gallery is a block named `{componentGallery}`. Its settings stand between the two lines of `---`, and the list of images follows them:

````markdown
```{componentGallery}
---
title: A day at the lake
---

- ![A lake at dawn below a peach sky, the sun just above the hills](/assets/img/blyss/books/demo/components/dawn.svg) Dawn: the first light on the water
- ![The lake in the morning below a light blue sky, with green hills](/assets/img/blyss/books/demo/components/morning.svg) Morning: the hills turn green
- ![The lake at noon below a bright blue sky, the sun high above](/assets/img/blyss/books/demo/components/noon.svg) Noon: the sun at its highest
- ![The lake at sunset below an orange sky, the red sun low on the right](/assets/img/blyss/books/demo/components/sunset.svg) Sunset: the water glows *orange*
- ![The lake at dusk below a violet sky, with the first star](/assets/img/blyss/books/demo/components/dusk.svg) Dusk: the first star appears
- ![The lake at night below a crescent moon and stars](/assets/img/blyss/books/demo/components/night.svg) Night: moonlight on the lake
```

```{componentGallery}
---
title: The evening
heightOverall: 12rem
heightCenter: 110%
animationSpeedScrolling: 800ms
---

- ![The lake at sunset below an orange sky, the red sun low on the right](/assets/img/blyss/books/demo/components/sunset.svg) Sunset
- ![The lake at dusk below a violet sky, with the first star](/assets/img/blyss/books/demo/components/dusk.svg) Dusk
- ![The lake at night below a crescent moon and stars](/assets/img/blyss/books/demo/components/night.svg) Night
```
````

## How to

- Put your images in `static/`, for instance in `static/assets/img/`, and link them from `/assets/img/…`.
- Write one list item per image: the image with its alt text, then its caption. The caption may hold Markdown such as *emphasis*.
- Set `title` and any setting of the gallery in the block. For instance, `heightOverall` is the height of the strip and `heightExpanded` that of the enlarged image.
- Leave a setting out, and the gallery keeps the one of `components.componentGallery` in `blyss.config.js`.

## Learn more

- [Blocks in the Documentation](/en/books/blyss/components/#blocks)
