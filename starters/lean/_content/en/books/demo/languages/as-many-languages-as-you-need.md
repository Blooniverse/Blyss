---
title: As many languages as you need
description: Add a third language, or a tenth, with one entry in the configuration and one directory of content.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: demo-languages-more
tags: [languages, configuration]
---

English and German are only where the starter begins. Perhaps your readers also speak French, Portuguese or Japanese. Blyss gives each language the same standing, without a plugin and without a change to the templates.

## See it

![Three pages side by side, each marked with its own shape and joined below by one line to a single point](/assets/img/blyss/books/demo/languages/three-languages.svg)

Each language is one entry in `blyss.config.js` and one directory in `_content/`. The order of the entries is the order of the language switcher. The key of each language, such as `fr`, names its directory and starts its URLs. Nothing in Blyss itself knows English or German: it takes every language from the configuration.

## The code

A third language (French) in `blyss.config.js`, after the two of the starter:

```js
site: {
  defaultLanguage: "en",
  languages: {
    en: { label: "English", locale: "en", /* … */ },
    de: { label: "Deutsch", locale: "de", /* … */ },
    fr: {
      label: "Français",
      locale: "fr",
      description: "Un site web multilingue, créé avec Blyss.",
      labels: {
        home: "Accueil",
        previous: "Précédent",
        next: "Suivant"
        // … and every other label of the other languages
      }
    }
  }
}
```

## How to

1. Add the language to `site.languages`, with its `label`, its `locale`, a `description` and the same labels as the other languages.
2. Add a description in the new language to each step of the slider, `components.componentSlider`.
3. Create `_content/fr/` like `_content/en/`. It needs the home page, the about page, the not-found page and the start page of each book. Add the texts of the hero, the overlay and the components.
4. Translate posts and docs whenever you are ready, with the same `translationKey` as their originals.
5. Run `npx blyss check`: it lists every page that still lacks its French version.

## Learn more

- [Add or remove a language](/en/books/blyss/configuration/#add-or-remove-a-language)
