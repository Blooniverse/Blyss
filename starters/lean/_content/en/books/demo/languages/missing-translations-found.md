---
title: Missing translations found
description: One command lists every page that still lacks a translation, with the command that creates it.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-languages-missing
tags: [languages, cli]
---

In a website of several languages, it is easy to lose track of which page still waits for its translation. Blyss keeps track for you: a single check names each gap and tells you how to fill it.

## See it

Say you have written a new post in English and not yet in German. `npx blyss check` builds the whole website in memory, writes nothing, and reports:

```text
Warning: _content/en/posts/261220-winter-opening-hours.md: Its translationKey "261220-winter-opening-hours" has no page in de: create the translation with the same translationKey, as in blyss new post --lang de --key 261220-winter-opening-hours "<title>".
Blyss checked 98 localized page(s): no problems, 1 warning(s).
```

The warning names the file, the language it lacks and the command that creates the translation. This command already holds the right `translationKey`; only the title is yours to write. A missing translation never stops the build. Until it arrives, the page simply shows only its own language in the language switcher.

## The code

The check and the command it suggests, with a German title:

```text
npx blyss check
npx blyss new post --lang de --key 261220-winter-opening-hours "Öffnungszeiten im Winter"
```

`blyss new` creates the German post as a draft with a valid front matter. Write it, then remove its line `draft: true` to publish it.

## How to

1. Run `npx blyss check` in your website.
2. Copy the command of a warning, and replace `<title>` with the title in the other language.
3. Write the new page, then remove `draft: true`.
4. Run the check again until no translation is missing. `npx blyss check --json` gives the same report to a script or an AI agent. The report also lists every `translationKey` and the languages it lacks.

## Learn more

- [The commands of Blyss](/en/books/blyss/installation/#commands)
- [Translations](/en/books/blyss/authoring/translations/)
