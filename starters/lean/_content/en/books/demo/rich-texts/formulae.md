---
title: Formulae
description: Mathematics written in LaTeX and typeset as MathML, which browsers show without a script.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-rich-texts-formulae
tags: [markdown, science, formulae, latex, scientific writing]
---

Write mathematics as you would on paper: readers see it typeset, sharp at any size. Blyss turns LaTeX into MathML while it builds the website, so the page needs no script to show a formula.

## See it

A circle of radius $r$ has the area $\pi r^2$, and Euler's identity $e^{i\pi} + 1 = 0$ links five famous numbers.

A formula can stand on lines of its own:

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

With a label, it gets a number at the end of its line:

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$ (eq-sum)

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$ (eq-integral)

## The code

````markdown
A circle of radius $r$ has the area $\pi r^2$, and Euler's identity $e^{i\pi} + 1 = 0$ links five famous numbers.

A formula can stand on lines of its own:

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

With a label, it gets a number at the end of its line:

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$ (eq-sum)

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$ (eq-integral)
````

## How to

- Put LaTeX between single dollar signs for a formula within a sentence: `$\pi r^2$`.
- Put it between double dollar signs on lines of their own for a formula set apart.
- Add a label in brackets after the closing `$$`, such as `(eq-sum)`, to number the formula.
- Write prices such as $5 and $10 freely: they stay text.
- A formula that is not valid LaTeX stops the build, which names it; so no broken formula goes online.

## Learn more

- [Formulae in "Markdown spice"](/en/books/blyss/authoring/markdown-spice/#formulae)
- [Formulae in "Labels, numbers, references"](/en/books/blyss/authoring/labels-numbers-references/#formulae)
