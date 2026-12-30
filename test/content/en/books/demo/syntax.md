---
title: Markdown syntax
description: The Markdown that Blyss reads, for the comparison of its two readers.
translationKey: syntax
---

A text with *italic*, _italic_, **bold**, __bold__, ***both***, `code`, ``code with ` in it`` and ~~old~~ words.
A line that ends in a backslash\
or in two spaces  
breaks. Signs such as \*, \_ and \$ stay, as do snake_case_names, 2 * 3 * 4, &amp; and &copy;.

## Links and images

[A link](/en/pages/about/), [one with a title](https://example.org/ "Title"), [a reference][one], <https://example.org/>, https://example.org/path and [`code`](/en/).

Schema.org and example.org stay words.

![A logo](/assets/img/blyss/logo.svg) and [![A linked logo](/assets/img/blyss/logo.svg)](/en/)

[one]: https://example.org/one "One"

## Lists

- One
- Two, with a paragraph

  and a second one
  - Nested
    1. Deeper

       ```js
       const list = true;
       ```

3. Three
4. Four

* Another list

- [x] Done
- [ ] Open, with **bold** and `code`

## Quotations and rules

> A quotation
> of two lines
>
> - with a list
>
> > and a quotation

***

## Tables

| Left | Centre | Right |
| :--- | :---: | ---: |
| *a* | `b \| c` | $d$ |
| [link](/en/) | {kbd}`Esc` | ~~e~~ |
| two | | {abbr}`HTML (HyperText Markup Language)` |

## Code

```js
// A comment
const greet = name => `Hello, ${name}!`;
```

```
No language: <b> & 'quotes'
```

~~~text
Tildes
~~~

    Indented by four spaces

## HTML

<div class="timeline">

- **First**: one
- **Second**: two

</div>

<p class="own">HTML with *no* Markdown</p>

A line with <kbd>HTML</kbd>, <br> and <!-- a comment --> within.

<!-- A comment
of its own -->

## Callouts

```{note}
A note.
```

:::{important} A title with `code`
Text.
:::

:::{hint}
**A bold title**

Text.
:::

```{seealso} Only a line
```

::::{tip} Nested
:class: dropdown
:open: true

:::{warning}
Within a tip.

- A list
:::
::::

:::{attention}
Text.
:::

:::{caution}
Text.
:::

:::{danger}
Text.
:::

:::{error}
Text.
:::

:::{admonition} A title of its own
:class: dropdown tip
:label: own-callout

Text.
:::

> [!IMPORTANT]
> An alert.

- A list with a callout:

  ```{note}
  Within the item.
  ```

## Formulae

Within a text: $e^{i\pi} + 1 = 0$, $$a^2$$ and {math}`a_1 * b_1`. Prices such as $5 and $10 stay, also before `$x$` in code.

$$
A = \pi r^2
$$ (eq-area)

$$
\begin{align}
(a + b)^2 &= a^2 + 2ab + b^2 \\
(a - b)^2 &= a^2 - 2ab + b^2
\end{align}
$$

```{math}
:label: eq-sum

\sum_{i=1}^n i = \frac{n(n+1)}{2}
```

## Images and figures

```{image} /assets/img/blyss/logo.svg
:alt: A logo
:width: 100px
:align: right
```

```{figure} /assets/img/blyss/gallery/rings.svg
:label: fig-rings
:alt: Rings
:width: 30%
:align: center

A **caption**.
```

:::{figure}
:label: fig-views

![A sunrise](/assets/img/blyss/gallery/sunrise.svg)
![Waves](/assets/img/blyss/gallery/waves.svg)

Two images.
:::

## Grids and cards

::::{grid} 1 1 2 3
:::{card} A card
:header: Above
:footer: `below`

Text.
:::

:::{card} A linked card
:link: /en/pages/about/

Text.
:::

:::{grid-item-card} Another card
Text.
:::

:::{grid-item}
![A logo](/assets/img/blyss/logo.svg)
:::
::::

## Roles

H{sub}`2`O, H{subscript}`2`O, 20{sup}`th`, 20{superscript}`th`, {kbd}`Ctrl` + {keyboard}`C`, {abbr}`URL (Uniform Resource Locator)`, {abbreviation}`ID (identifier)`.
{del}`an *old* text`, {delete}`old`, {strike}`old`, {u}`under`, {underline}`under`, {sc}`Small`, {smallcaps}`Small` and {unknown}`a role`.

(a-label)=
## Labels and references

(a-paragraph)=
A paragraph with a label, to which [a link](#a-paragraph) leads.

[](#fig-rings), [](#fig-views-b), [](#eq-area), [](#a-label), [](#own-callout), [Fig. {number}](#fig-rings) and [the section "{name}"](#a-label).
{ref}`fig-rings`, {ref}`the figure <fig-rings>`, {eq}`eq-sum` and {numref}`Fig. %s <fig-rings>`.

## Footnotes and citations

A footnote[^name], another[^2] and the first one again[^name].

[^name]: Its text, with **bold**.

    A second paragraph.

[^2]: See {cite}`lovelace1843`.

{cite}`hopper1950` and {cite:t}`lovelace1843` explain it {cite:p}`{see}hopper1950{p. 3}; lovelace1843`.

## Contributions

:::{contribution}
:by: human
:author: Ada
:date: 2026-12-01

What a *person* wrote.
:::

:::{contribution}
:by: agent

What an agent wrote.
:::

## Components and other names

```mermaid
flowchart LR
  write[Write] --> build[Build]
```

```{mermaid}
flowchart LR
  write[Write] --> build[Build]
```

```{recentPosts}
```

```{unknown} A directive that Blyss does not know
Its text stays code.
```

:::{unknown}
Its text stays *text*.
:::
