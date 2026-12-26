---
title: A packing list with Preact
description: A small widget built with the npm package Preact and finished beforehand, so that your website needs neither the package nor a build tool.
order: 12
translationKey: demo-components-packing-list
---

Thousands of ready-made packages of Javascript are free to use, and a widget can build on them. This one uses [Preact](https://preactjs.com/), a small relative of React, which redraws a list whenever something on it changes. The package is already in the file of the widget: you install nothing.

## See it

Tick off what is in the bag, add what is missing, and remove what stays at home:

```{anywidget} /widgets/packing-list.mjs
:css: /widgets/packing-list.css

{
  "title": "A day at the lake",
  "items": ["towels", "sun cream", "the picnic blanket", "a good book"],
  "packed": "{count} of {total} packed",
  "done": "All packed. Off to the lake!",
  "add": "What else?",
  "button": "Add",
  "remove": "Remove {item}"
}
```

## The code

The block looks like that of any other widget. Whether a widget uses a package makes no difference to your text:

````markdown
```{anywidget} /widgets/packing-list.mjs
:css: /widgets/packing-list.css

{
  "title": "A day at the lake",
  "items": ["towels", "sun cream", "the picnic blanket", "a good book"],
  "packed": "{count} of {total} packed",
  "done": "All packed. Off to the lake!",
  "add": "What else?",
  "button": "Add",
  "remove": "Remove {item}"
}
```
````

All words are in the data. `{count}`, `{total}` and `{item}` stand for what the widget fills in.

## How to

1. Copy the block above into a page. The starter has `packing-list.mjs` and `packing-list.css` in `widgets/`.
2. Write a `title` and `items` of your own.
3. For another language, translate the other texts too, as the [German translation](/de/books/demo/komponenten/packliste/) of this doc does.

The page keeps no changes: when it loads again, the list starts afresh. The widget takes about 7 kilobytes, compressed, with Preact in it.

### Change the widget itself

Its source is `widgets/sources/packing-list.jsx`, about 50 lines in JSX, which writes HTML within Javascript. Once you have changed it, make the finished file anew:

```bash
npm install --no-save preact@11.3.0 esbuild@0.28.2
npx esbuild widgets/sources/packing-list.jsx --bundle --format=esm --jsx=automatic --minify --outfile=widgets/packing-list.mjs
```

## Learn more

- [Widgets](/en/books/demo/components/widgets/), with a recipe that needs no package
- [Widgets with packages and React](/en/books/blyss/components/widgets-with-packages/), on how Blyss can build such widgets for you
