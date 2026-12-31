---
title: Flower
description: An experimental, playful component that drops a petal at each click and reveals the text that the petal held.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 10
translationKey: demo-components-flower
tags: [components, interactive]
---

Something to play with: the flower is an experimental component. Click or touch a petal, and it twirls to the ground and leaves a short text behind.

## See it

```{componentFlower}
---
title: Five small wishes
petals: 5
colourBaseHue: 330
---

### Sun

A warm morning.

### Tea

A cup that stays hot.

### Book

A chapter more.

### Walk

A path by the lake.

### Sleep

A long, quiet night.
```

## The code

````markdown
```{componentFlower}
---
title: Five small wishes
petals: 5
colourBaseHue: 330
---

### Sun

A warm morning.

### Tea

A cup that stays hot.

### Book

A chapter more.

### Walk

A path by the lake.

### Sleep

A long, quiet night.
```
````

## How to

- Set `petals` from 3 to 24, and `colourBaseHue` from 0 to 360 for the colour of the petals.
- Start the text of each petal with a `###` heading: the first text belongs to the first petal, and so on.
