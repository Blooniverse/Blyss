---
title: Widgets
description: Put a small interactive program on a page with Myst's directive {anywidget}, such as a recipe that scales with your guests.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-02
order: 3
translationKey: demo-widgets
tags: [visualisation, widgets, myst, interactive, javascript]
---

Sometimes a page should do something of its own: scale a recipe, convert a price, roll the dice. A *widget* is such a small program, a file of Javascript that you or someone else has written. Your text names the file and gives it the data, and the page brings it to life.

## See it

How many guests are coming? Change the number, and the amounts follow:

```{anywidget} /widgets/blyss/recipe/recipe.mjs
:css: /widgets/blyss/recipe/recipe.css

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

The first line names the file of the widget and `:css:` its stylesheet; the text holds its data in JSON:

````markdown
```{anywidget} /widgets/blyss/recipe/recipe.mjs
:css: /widgets/blyss/recipe/recipe.css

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

1. Put the files of the widget into `widgets/` or a directory in it, as the starter does with `recipe.mjs` and `recipe.css` in `widgets/blyss/recipe/`.
2. Name the file after `{anywidget}` and its stylesheet (if it has one) in `:css:`.
3. Write the data that the widget asks for below an empty line, in JSON. Put names and texts in double quotes, and no comma after the last entry.
4. Run `npx blyss check`: it tells if a file is missing or the data is not valid JSON.

The widget loads when it comes near the window. Without Javascript, a short text takes its place.

## In this chapter

1. [A packing list with Preact](/en/books/demo/widgets/packing-list/): a widget built with a package of npm; your website needs none.
2. [A solar system to explore](/en/books/demo/widgets/solar-system/): a large widget, with the planets in three dimensions on any date.
3. [A model from Blender](/en/books/demo/widgets/model-from-blender/): your own 3D model on a page, to turn and look at from all sides.

## Learn more

- [Widgets in the Documentation](/en/books/blyss/components/#widgets), with a widget to write yourself
- [Widgets in Myst](https://mystmd.org/guide/widgets), which reads the same directive
