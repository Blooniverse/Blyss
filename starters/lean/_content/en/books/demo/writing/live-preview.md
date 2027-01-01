---
title: Live preview
description: Save a file, and your browser shows the change a moment later, drafts included.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 8
translationKey: demo-writing-live-preview
tags: [authoring, cli, preview, drafts, local-first]
---

Writing is easier when you see the result. With the live preview, your website runs on your own computer. Each time you save a file, Blyss rebuilds the website and your browser reloads the page by itself.

## See it

```{image} /assets/img/blyss/books/demo/writing/live-preview.svg
:alt: An editor and a browser side by side, linked by a circular arrow
:width: 60%
:align: center
```

Put your editor and your browser side by side. Start the preview in the folder of your website, and it tells you where to look:

````text
$ npm run dev
Blyss is serving public/ on port 3000 of 127.0.0.1: http://127.0.0.1:3000/
Blyss is watching the sources of the website and rebuilds it with its drafts after each change.
````

Then save a change, and the terminal confirms it while the browser shows it:

````text
Rebuilt: Blyss built 63 localized page(s), including 1 draft(s).
````

Is something wrong, such as a date that is not one? Then the page in your browser shows the message of Blyss instead, until your next save fixes it.

## The code

`npm run dev` is one of the scripts of every website that `blyss init` creates, in its `package.json`:

````json
"scripts": {
  "build": "blyss build",
  "dev": "blyss serve --watch --drafts"
}
````

## How to

1. Open a terminal in the folder of your website.
2. Run `npm run dev` and open `http://127.0.0.1:3000/` in your browser.
3. Edit a page, a post, a doc, a template or `blyss.config.js`, and save: the open pages reload.
4. Press `Ctrl+C` in the terminal to stop the preview.

## Learn more

- [Commands](/en/books/blyss/installation/#commands) in the Documentation, with all options of `blyss serve`
