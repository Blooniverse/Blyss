---
title: Github alerts
description: Callouts written as on Github, so the same Markdown looks right on your website and in a repository.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-rich-texts-alerts
tags: [markdown, callouts, github]
---

Already write notes for Github? A Github *alert* is a quotation that starts with its kind in brackets. Blyss shows it as a callout, so a README and your website can share the same text.

## See it

> [!NOTE]
> The library lends e-books as well as printed ones.

> [!TIP]
> Reserve a title online and pick it up within a week.

> [!IMPORTANT]
> Bring your library card to every visit.

> [!WARNING]
> Late returns cost 20 cents a day.

> [!CAUTION]
> Books left in the rain cannot be returned.

## The code

````markdown
> [!NOTE]
> The library lends e-books as well as printed ones.

> [!TIP]
> Reserve a title online and pick it up within a week.

> [!IMPORTANT]
> Bring your library card to every visit.

> [!WARNING]
> Late returns cost 20 cents a day.

> [!CAUTION]
> Books left in the rain cannot be returned.
````

## How to

- Start a quotation with `>` and, on its first line, one of `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]`.
- Start every further line of it with `>` as well.
- Let the title come from the kind: Blyss writes it in the language of the page.
- Need a title of your own or another kind? Write a [callout](/en/books/demo/rich-texts/callouts/) instead.

## Learn more

- [Callouts in "Markdown spice"](/en/books/blyss/authoring/markdown-spice/#callouts), with alerts among their forms
