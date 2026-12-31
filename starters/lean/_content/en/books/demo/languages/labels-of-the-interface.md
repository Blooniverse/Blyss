---
title: Labels of the interface
description: The buttons, headings and links that Blyss adds around your texts speak the language of each page.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-languages-labels
tags: [languages, configuration]
---

A page is more than its text: there are also buttons, the headings of lists and the links to the next doc. Blyss writes them in the language of each page, from texts that you can change in one place.

## See it

The callout below has a title that nobody wrote into this doc. Blyss takes it from the labels of the language: "Note" in English and "Anmerkung" in German.

```{note}
Look around this doc. Beside its title is the button "Copy Markdown", and its table of contents is named "On this page". At its end, the link to the doc before it says "Previous". All of these come from the labels. Switch to Deutsch, and they read "Markdown kopieren", "Auf dieser Seite" and "Zurück".
```

## The code

The callout in this doc's Markdown, shortened:

````markdown
```{note}
Look around this doc. Beside its title is the button "Copy Markdown", …
```
````

And its labels, among many others, in `site.languages` of `blyss.config.js`:

```js
en: {
  labels: {
    onThisPage: "On this page",
    copyMarkdown: "Copy Markdown",
    previous: "Previous",
    next: "Next",
    note: "Note"
  }
},
de: {
  labels: {
    onThisPage: "Auf dieser Seite",
    copyMarkdown: "Markdown kopieren",
    previous: "Zurück",
    next: "Weiter",
    note: "Anmerkung"
  }
}
```

## How to

- Find the label in `site.languages` of `blyss.config.js`, such as `previous`, and change its text in each language.
- Give every language the same labels: a label that one language lacks stops the build, with a message that names it.
- Add a label of your own, such as `github` in the starter. Use it as the text of a link in the main navigation.
- A label that Blyss generates, such as `note`, reads in English if you leave it out in every language.

## Learn more

- [Configuration and languages](/en/books/blyss/configuration/#languages)
