---
title: Labels, numbers, references
description: How to label the elements of a text, how Blyss numbers its figures, formulae and footnotes, and how to refer to them.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 5
translationKey: blyss-labels-nbrs-refs
tags: [markdown, science, figures, formulae, labels, references, scientific writing]
---

A *label* names an element of a page, a post or a doc. Blyss numbers the figures and the formulae that have a label, as well as the footnotes: each kind counts on its own and starts from 1 on every page. The numbers follow the order in which the page shows the elements. A reference to a label then shows the number or the name of its element.



## Labels

A label becomes the `id` of its element, to which a link or a [reference](#references) leads. An element gets its label in one of these ways:

- **Option**: `label`, or `name`, of a callout, an `{image}`, a `{figure}` or a `{math}` [directive](/en/books/blyss/authoring/markdown-spice/#directives).
- **Line above**: a line `(label)=` above a heading or any other block, such as a paragraph, a list or a diagram.
- **Formula**: the label in brackets after a formula between `$$`, or `\label{…}` within it.

````markdown
(remark)=
This paragraph has the label `remark`.
````

(remark)=
This paragraph has the label `remark`.

A label follows these rules:

- **Form**: it consists of letters, digits, hyphens, underscores, full stops and colons. It starts with a letter or a digit, as in `fig-rings` or `eq:area`.
- **One element**: it names one element of its page. The build stops at a label that stands twice. It also stops at one that is the `id` of an element of the templates, of a footnote or of a citation.
- **Headings**: a heading has its label as its `id`, in place of [the one from its text](/en/books/blyss/authoring/books/navigation/#headings).



## Figures

A `{figure}` with a label is numbered, and its number starts its caption:

````markdown
```{figure} /assets/img/blyss/gallery/rings.svg
:label: fig-rings
:alt: Rings in orange and blue
:width: 30%
:align: center

Rings from the gallery of the starter.
```
````

```{figure} /assets/img/blyss/gallery/rings.svg
:label: fig-rings
:alt: Rings in orange and blue
:width: 30%
:align: center

Rings from the gallery of the starter.
```

- **Word**: the label `figure` of the language of the page precedes the number, such as `figure: "Figure"` in `blyss.config.js`.
- **`enumerated`**: this option (or `numbered`) numbers a figure without a label. With `:enumerated: false`, a figure with a label stays without a number.
- **`{image}`**: an image has no caption and therefore no number, but it can have a label.
- **Style**: the number is a `span` with the class `caption-number`, which the starter's `static/assets/css/main.css` sets in bold.

The images of a [figure without a URL](/en/books/blyss/authoring/markdown-spice/#images-and-figures) have letters. If the figure has a label, each image has that label and its letter as its `id` (such as `fig-views-b`):

````markdown
:::{figure}
:label: fig-views

![A sun rising over blue hills](/assets/img/blyss/gallery/sunrise.svg)
![Blue mountains with a snow-capped peak](/assets/img/blyss/gallery/mountains.svg)

Two views from the gallery.
:::
````

:::{figure}
:label: fig-views

![A sun rising over blue hills](/assets/img/blyss/gallery/sunrise.svg)
![Blue mountains with a snow-capped peak](/assets/img/blyss/gallery/mountains.svg)

Two views from the gallery.
:::



## Formulae

A formula on lines of its own is numbered if it has a label. Its number stands at the end of its line:

````markdown
$$
A = \pi r^2
$$ (eq-area)
````

$$
A = \pi r^2
$$ (eq-area)

- **Directive**: a `{math}` directive has its label as its option `label` (or `name`). Its option `enumerated` (or `numbered`) numbers a formula without a label. With `:enumerated: false`, a formula with a label stays without a number.
- **Tags**: a formula with `\tag{…}` shows that tag in place of a number.
- **Within a text**: a formula within a text has no number.
- **Style**: the number has the class `tml-tag`, by which the starter's stylesheet places it at the end of the line.

An environment of LaTeX that numbers its lines, such as `equation`, `align` or `gather`, takes their numbers from the same sequence:

````markdown
$$
\begin{align}
(a + b)^2 &= a^2 + 2ab + b^2 \\
(a - b)^2 &= a^2 - 2ab + b^2
\end{align}
$$
````

$$
\begin{align}
(a + b)^2 &= a^2 + 2ab + b^2 \\
(a - b)^2 &= a^2 - 2ab + b^2
\end{align}
$$

`\nonumber` leaves a line without a number; so does an environment with a star, such as `align*`.



(references)=
## References

A *reference* is a link without a text to a label of its page. As in [Myst](https://mystmd.org/guide/cross-references), Blyss fills in what the label names. It also keeps this right when the order of the page changes:

- `[](#fig-rings)` gives [](#fig-rings), and `[](#fig-views-b)` gives [](#fig-views-b), the second image of its figure.
- `[](#eq-area)` gives [](#eq-area).
- `[](#references)` gives [](#references), as this heading has a label.

What a reference shows depends on its element:

- **Numbered figure**: the label `figure` of the language and its number, as in "Figure 1". An image of it adds its letter, as in "Figure 2b".
- **Numbered formula**: its number in brackets, as in "(1)", or its `\tag{…}`.
- **Name**: the text of a heading or the title of a callout. For a figure without a number, it is the first paragraph of its caption.
- **Anything else** has neither a number nor a name, such as a paragraph, a list or an `{image}`. A link to it needs a text: `[this remark](#remark)` gives [this remark](#remark).

A link with a text keeps it. In that text, `{number}` stands for the number of its element and `{name}` for its name (but not within code):

- `[Fig. {number}](#fig-rings)` gives [Fig. {number}](#fig-rings), and `[formula {number}](#eq-area)` gives [formula {number}](#eq-area).
- `[the section "{name}"](#references)` gives [the section "{name}"](#references).

Three roles of Myst write a reference as well. Each stands before the label in backticks, or before a text and the label in angle brackets:

- `` {ref}`fig-rings` `` gives {ref}`fig-rings`, and `` {eq}`eq-area` `` gives {eq}`eq-area`.
- `` {numref}`Fig. %s <fig-rings>` `` gives {numref}`Fig. %s <fig-rings>`: `%s` stands for the number, like `{number}`.

Blyss is stricter than Myst here:

- **Missing label**: the build stops at a reference to a label that its page lacks. Label the element, or give the link a text.
- **Missing number or name**: the build stops if a reference asks for a number or name that its element lacks. Myst shows "??" or the label then.
- **Other links**: only a reference shows a text without having one. Any other link without a text stops the build. This includes a link to a label of another page, as in `[](/en/books/blyss/authoring/labels-numbers-references/#fig-rings)`. Write the text of such a link yourself, as numbers start anew on every page.



## Other texts

Only pages, posts and docs have labels, numbers and references. Any other text can stand on a page more than once, but an `id` must not. Examples are the texts of a component, of the hero and of the overlay. In such a text:

- A label or the option `enumerated` stops the build.
- A line `(label)=` and a role such as `{ref}` stay text, and a link without a text stays empty.
- An environment of LaTeX shows no numbers.



## Footnotes

Blyss numbers the footnotes of a page in the order of their first references, whatever their names; see [Footnotes](/en/books/blyss/authoring/markdown-spice/#footnotes). The footnotes follow the text, so a figure or a formula within one is numbered after those of the text.
