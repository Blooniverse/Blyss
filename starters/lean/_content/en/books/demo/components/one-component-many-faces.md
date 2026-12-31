---
title: One component, many faces
description: Use a component several times on one page and in the hero and overlay, each with its own texts and settings.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 11
translationKey: demo-components-many-faces
tags: [components, configuration]
---

Set a component up once and use it wherever it helps: each block gives it a title, a text and settings of its own. One slider can rate a spice while another beside it sets a temperature, without touching the defaults.

## See it

```{componentSlider}
---
title: How hot do you like it?
start: 0
end: 4
steps:
  - value: 0
    description: Mild
  - value: 2
    description: Medium
  - value: 4
    description: Fiery
---

Rate the curry before you cook it.
```

```{componentSlider}
---
title: The tea
start: 60
end: 100
steps:
  - value: 70
    description: Green tea
  - value: 85
    description: Oolong
  - value: 100
    description: Black tea
---

Degrees Celsius for each kind of tea.
```

Components also live outside the text:

- The *overlay* is the bar at the bottom of this page: open it, and it shows a slider with a title and a text of its own.
- The *hero* is the region below the content of the [home page](/en/). It can show any component as well, such as a gallery or a diagram.

## The code

````markdown
```{componentSlider}
---
title: How hot do you like it?
start: 0
end: 4
steps:
  - value: 0
    description: Mild
  - value: 2
    description: Medium
  - value: 4
    description: Fiery
---

Rate the curry before you cook it.
```
````

````markdown
```{componentSlider}
---
title: The tea
start: 60
end: 100
steps:
  - value: 70
    description: Green tea
  - value: 85
    description: Oolong
  - value: 100
    description: Black tea
---

Degrees Celsius for each kind of tea.
```
````

## How to

- Write one block per occurrence: each is independent, with its own title, text and settings.
- A setting that a block leaves out takes the default of `blyss.config.js`. A block without a text shows the default text of the component.
- For the hero and the overlay, write the same blocks in `_content/<language>/hero.md` and `overlay.md`. Each shows in its place in the file.
- Hide a component there without deleting it: put a line `<!--` above its block and a line `-->` below it.

## Learn more

- [Components of the hero and the overlay in the Documentation](/en/books/blyss/components/#components-of-the-hero-and-the-overlay)
- [Blocks in the Documentation](/en/books/blyss/components/#blocks)
