---
title: One component, many faces
description: Use the same component several times on one page, each with its own texts and settings, and in the hero and the overlay.
order: 11
translationKey: demo-components-many-faces
---

Set a component up once and use it wherever it helps: each block gives it a title, a text and settings of its own, so one slider can rate a spice and another can set a temperature, side by side, without touching the defaults.

## See it

```{{componentSlider}}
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

```{{componentSlider}}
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
```{{componentSlider}}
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
```{{componentSlider}}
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
- A setting that a block leaves out is the default of `blyss.config.js`, and a block without a text shows the default text of the component.
- For the hero and the overlay, write the same blocks in `_content/<language>/hero.md` and `overlay.md`; `regionPosition: below` places a component below the cards of the region.
- Hide a component there without deleting it: put a line `<!--` above its block and a line `-->` below it.

## Learn more

- [Components of the hero and the overlay in the Documentation](/en/books/blyss/components/#components-of-the-hero-and-the-overlay)
- [Blocks in the Documentation](/en/books/blyss/components/#blocks)
