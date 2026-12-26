---
title: Widgets
description: Put a small interactive program of your own on a page, such as a recipe that scales with your guests, with the directive {anywidget} of Myst.
order: 11
translationKey: demo-components-widgets
---

Sometimes a page should do something of its own: scale a recipe, convert a price, roll the dice. A *widget* is such a small program, a file of Javascript that you or someone else has written. Your text names the file and gives it the data, and the page brings it to life.

## See it

How many guests are coming? Change the number, and the amounts follow:

```{anywidget} /widgets/recipe.mjs
:css: /widgets/recipe.css

{
  "title": "Pancakes",
  "label": "Servings",
  "servings": 4,
  "ingredients": [
    { "name": "flour", "amount": 250, "unit": "g" },
    { "name": "milk", "amount": 0.5, "unit": "l" },
    { "name": "eggs", "amount": 3 },
    { "name": "a pinch of salt" }
  ]
}
```

## The code

The first line names the file of the widget, `:css:` its stylesheet, and the text holds its data in JSON:

````markdown
```{anywidget} /widgets/recipe.mjs
:css: /widgets/recipe.css

{
  "title": "Pancakes",
  "label": "Servings",
  "servings": 4,
  "ingredients": [
    { "name": "flour", "amount": 250, "unit": "g" },
    { "name": "milk", "amount": 0.5, "unit": "l" },
    { "name": "eggs", "amount": 3 },
    { "name": "a pinch of salt" }
  ]
}
```
````

The same widget serves every recipe and every language, since all its words are in the data.

## How to

1. Put the files of the widget into `widgets/`, such as the starter's `recipe.mjs` and `recipe.css`.
2. Name the file after `{anywidget}`, and its stylesheet, if it has one, in `:css:`.
3. Write the data that the widget asks for below an empty line, in JSON: names and texts in double quotes, no comma after the last entry.
4. Run `npx blyss check`: it tells if a file is missing or the data is not valid JSON.

The widget loads when it comes near the window. Without Javascript, a short text takes its place.

## Learn more

- [A packing list with Preact](/en/books/demo/components/packing-list/), a widget built with a package
- [A solar system to explore](/en/books/demo/components/solar-system/), a large widget
- [Widgets in the Documentation](/en/books/blyss/components/#widgets), with a widget to write yourself
- [Widgets in Myst](https://mystmd.org/guide/widgets), which reads the same directive
