---
title: Callouts
description: Notes, tips and warnings that stand apart from the text, in ten kinds and four colours.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-rich-texts-callouts
tags: [markdown, callouts]
---

A *callout* sets a note, a tip or a warning apart from the text around it. That way, readers see what matters at a glance. You pick its kind and, if you like, its title; Blyss picks the colour.

## See it

```{note}
The shop opens at nine on weekdays.
```

:::{tip} Save time at the counter
Order online and collect your parcel the same day.
:::

:::{warning} Mind the step
The entrance has a single **high step**. Ask us for the ramp.
:::

```{danger}
Never leave candles burning unattended.
```

:::{admonition} Opening hours on public holidays
:class: dropdown seealso
We open from ten until two, except on New Year's Day.
:::

## The code

````markdown
```{note}
The shop opens at nine on weekdays.
```

:::{tip} Save time at the counter
Order online and collect your parcel the same day.
:::

:::{warning} Mind the step
The entrance has a single **high step**. Ask us for the ramp.
:::

```{danger}
Never leave candles burning unattended.
```

:::{admonition} Opening hours on public holidays
:class: dropdown seealso
We open from ten until two, except on New Year's Day.
:::
````

## How to

- Open a block with three backticks or three colons and the kind in braces, such as `{note}`, and close it with the same fence.
- Choose among ten kinds in four colours: `note` and `important` inform; `hint`, `seealso` and `tip` advise. `attention`, `caution` and `warning` caution; `danger` and `error` warn of harm.
- Write a title after the kind, or leave it out. A callout without a title takes the name of its kind in the language of the page, such as "Note".
- Prefer colons for a callout with several paragraphs or a code block in it.
- Add `:class: dropdown` to make a callout open at a click on its title.

## Learn more

- [Callouts in "Markdown spice"](/en/books/blyss/authoring/markdown-spice/#callouts)
