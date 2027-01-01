---
title: Labels and references
description: Name a figure, a formula or a callout once, and every reference to it shows the right number or title.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 7
translationKey: demo-rich-texts-references
tags: [markdown, science, figures, formulae, labels, references, scientific writing]
---

Move a figure up, add a formula before another: the numbers change, and your references keep up. A *label* names an element of a page; a *reference* to it shows its number or its title. Blyss fills in the right one every time it builds the website.

## See it

```{figure} /assets/img/blyss/books/demo/rich-texts/tree.svg
:label: fig-tree
:alt: A round blue tree under a white sun on a yellow sky
:width: 30%
:align: center

An oak in the park, drawn for this demo.
```

$$
h = d \cdot \tan \alpha
$$ (eq-height)

:::{hint} Measure a tree from a distance
:label: tip-distance
Stand at a known distance and measure the angle to the top.
:::

The tree of [](#fig-tree) is {numref}`Fig. %s <fig-tree>` in the short form. Formula {eq}`eq-height` gives its height from the distance $d$ and the angle $\alpha$, as the hint {ref}`tip-distance` explains. [This paragraph](#para-intro) has a label too.

(para-intro)=
Any block can have a label, as this paragraph does, and a link with a text of your own leads to it.

## The code

````markdown
```{figure} /assets/img/blyss/books/demo/rich-texts/tree.svg
:label: fig-tree
:alt: A round blue tree under a white sun on a yellow sky
:width: 30%
:align: center

An oak in the park, drawn for this demo.
```

$$
h = d \cdot \tan \alpha
$$ (eq-height)

:::{hint} Measure a tree from a distance
:label: tip-distance
Stand at a known distance and measure the angle to the top.
:::

The tree of [](#fig-tree) is {numref}`Fig. %s <fig-tree>` in the short form. Formula {eq}`eq-height` gives its height from the distance $d$ and the angle $\alpha$, as the hint {ref}`tip-distance` explains. [This paragraph](#para-intro) has a label too.

(para-intro)=
Any block can have a label, as this paragraph does, and a link with a text of your own leads to it.
````

## How to

- Label a figure, a formula or a callout with `:label:`. Or give a numbered formula its label in brackets after `$$`, and any other block a line `(label)=` above it.
- Give each label once per page, of letters, digits and hyphens, such as `fig-tree`.
- Refer to it with an empty link, `[](#fig-tree)`, or with `{ref}`, `{numref}` or `{eq}` before the label in backticks.
- Where the number goes, write `%s` in a `{numref}` text or `{number}` in a link text.
- Count on the build: it stops at a reference to a label that the page lacks, so no reference breaks unseen.

## Learn more

- [Labels, numbers, references](/en/books/blyss/authoring/labels-numbers-references/)
- [References](/en/books/blyss/authoring/labels-numbers-references/#references), with every form they take
