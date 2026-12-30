---
title: Markdown-Syntax
description: Das Markdown, das Blyss liest, für den Vergleich seiner beiden Parser.
translationKey: syntax
---

Ein Text mit *kursiven*, _schrägen_, **fetten**, __größeren__, ***beiden***, `code`, ``Code mit ` darin`` und ~~alten~~ Wörtern.
Eine Zeile mit einem Backslash am Ende\
oder mit zwei Leerzeichen  
bricht um. Zeichen wie \*, \_ und \$ bleiben, ebenso snake_case_names, 2 * 3 * 4, &amp; und &copy;.

## Links und Bilder

[Ein Link](/de/pages/about/), [einer mit Titel](https://example.org/ "Titel"), [ein Verweis][one], <https://example.org/>, https://example.org/pfad und [`code`](/de/).

Schema.org und example.org bleiben Wörter.

![Ein Logo](/assets/img/blyss/logo.svg) und [![Ein verlinktes Logo](/assets/img/blyss/logo.svg)](/de/)

[one]: https://example.org/one "One"

## Listen

- Eins
- Zwei, mit einem Absatz

  und einem zweiten
  - Verschachtelt
    1. Tiefer

       ```js
       const list = true;
       ```

3. Drei
4. Vier

* Eine andere Liste

- [x] Erledigt
- [ ] Offen, mit **Fettem** und `code`

## Zitate und Linien

> Ein Zitat
> aus zwei Zeilen
>
> - mit einer Liste
>
> > und einem Zitat

***

## Tabellen

| Links | Mitte | Rechts |
| :--- | :---: | ---: |
| *a* | `b \| c` | $d$ |
| [Link](/de/) | {kbd}`Esc` | ~~e~~ |
| zwei | | {abbr}`HTML (HyperText Markup Language)` |

## Code

```js
// Ein Kommentar
const greet = name => `Hallo, ${name}!`;
```

```
Keine Sprache: <b> & 'Zitat'
```

~~~text
Tilden: ä ö ü ß
~~~

    Eingerückt um vier Leerzeichen

## HTML

<div class="timeline">

- **Erstens**: eins
- **Zweitens**: zwei

</div>

<p class="own">HTML ohne *jedes* Markdown</p>

Eine Zeile mit <kbd>HTML</kbd>, <br> und <!-- einem Kommentar --> darin.

<!-- Ein Kommentar
für sich -->

## Hinweise

```{note}
Ein Hinweis.
```

:::{important} Ein Titel mit `code`
Ein Text.
:::

:::{hint}
**Ein fetter Titel**

Ein Text.
:::

```{seealso} Nur eine Zeile
```

::::{tip} Verschachtelt
:class: dropdown
:open: true

:::{warning}
In einem Tipp.

- Eine Liste
:::
::::

:::{attention}
Ein Text.
:::

:::{caution}
Ein Text.
:::

:::{danger}
Ein Text.
:::

:::{error}
Ein Text.
:::

:::{admonition} Ein eigener Titel
:class: dropdown tip
:label: own-callout

Ein Text.
:::

> [!IMPORTANT]
> Eine Warnung.

- Eine Liste mit einem Hinweis:

  ```{note}
  Im Listenpunkt.
  ```

## Formeln

Im Text: $e^{i\pi} + 1 = 0$, $$a^2$$ und {math}`a_1 * b_1`. Preise wie $5 und $10 bleiben, auch vor `$x$` in Code.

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

## Bilder und Abbildungen

```{image} /assets/img/blyss/logo.svg
:alt: Ein Logo
:width: 100px
:align: right
```

```{figure} /assets/img/blyss/gallery/rings.svg
:label: fig-rings
:alt: Ringe
:width: 30%
:align: center

Eine **Bildunterschrift**.
```

:::{figure}
:label: fig-views

![Ein Sonnenaufgang](/assets/img/blyss/gallery/sunrise.svg)
![Wellen](/assets/img/blyss/gallery/waves.svg)

Zwei Bilder.
:::

## Raster und Karten

::::{grid} 1 1 2 3
:::{card} Eine Karte
:header: Oben
:footer: `unten`

Ein Text.
:::

:::{card} Eine verlinkte Karte
:link: /de/pages/about/

Ein Text.
:::

:::{grid-item-card} Noch eine Karte
Ein Text.
:::

:::{grid-item}
![Ein Logo](/assets/img/blyss/logo.svg)
:::
::::

## Rollen

H{sub}`2`O, H{subscript}`2`O, m{sup}`2`, m{superscript}`2`, {kbd}`Ctrl` + {keyboard}`C`, {abbr}`URL (Uniform Resource Locator)`, {abbreviation}`ID (Bezeichner)`.
{del}`ein *alter* Text`, {delete}`alt`, {strike}`alt`, {u}`größer`, {underline}`unten`, {sc}`Klein`, {smallcaps}`Klein` und {unknown}`eine Rolle`.

(größe)=
## Labels und Verweise

(a-paragraph)=
Ein Absatz mit einem Label, zu dem [ein Link](#a-paragraph) führt.

[](#fig-rings), [](#fig-views-b), [](#eq-area), [](#größe), [](#own-callout), [Abb. {number}](#fig-rings) und [der Abschnitt "{name}"](#größe).
{ref}`fig-rings`, {ref}`die Abbildung <fig-rings>`, {eq}`eq-sum` und {numref}`Abb. %s <fig-rings>`.

## Fußnoten und Quellen

Eine Fußnote[^name], eine andere[^2] und noch einmal die erste[^name].

[^name]: Ihr Text, mit **Fettem**.

    Ein zweiter Absatz.

[^2]: Siehe {cite}`lovelace1843`.

{cite}`hopper1950` und {cite:t}`lovelace1843` erklären es {cite:p}`{siehe}hopper1950{S. 3}; lovelace1843`.

## Beiträge

:::{contribution}
:by: human
:author: Ada
:date: 2026-12-01

Was ein *Mensch* schrieb.
:::

:::{contribution}
:by: agent

Was ein Agent schrieb.
:::

## Komponenten und andere Namen

```mermaid
flowchart LR
  write[Schreiben] --> build[Erstellen]
```

```{mermaid}
flowchart LR
  write[Schreiben] --> build[Erstellen]
```

```{recentPosts}
```

```{unknown} Eine Direktive, die Blyss nicht kennt
Ihr Text bleibt Code.
```

:::{unknown}
Ihr Text bleibt *Text*.
:::
