---
title: Formeln
description: Mathematik in LaTeX geschrieben und als MathML gesetzt, das Browser ohne Skript anzeigen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-rich-texts-formulae
tags: [markdown, wissenschaft, formeln, latex, wissenschaftliches schreiben]
---

Schreiben Sie Mathematik wie auf Papier: Ihre Leserinnen und Leser sehen sie gesetzt, scharf in jeder Größe. Blyss wandelt LaTeX beim Erstellen der Website in MathML um. Die Seite braucht daher kein Skript, um eine Formel zu zeigen.

## So sieht es aus

Ein Kreis mit dem Radius $r$ hat die Fläche $\pi r^2$, und die eulersche Identität $e^{i\pi} + 1 = 0$ verbindet fünf berühmte Zahlen.

Eine Formel kann auf eigenen Zeilen stehen:

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

Mit einem Label erhält sie eine Nummer am Ende ihrer Zeile:

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$ (gl-summe)

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$ (gl-integral)

## Der Code

````markdown
Ein Kreis mit dem Radius $r$ hat die Fläche $\pi r^2$, und die eulersche Identität $e^{i\pi} + 1 = 0$ verbindet fünf berühmte Zahlen.

Eine Formel kann auf eigenen Zeilen stehen:

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

Mit einem Label erhält sie eine Nummer am Ende ihrer Zeile:

$$
\sum_{k=1}^{n} k = \frac{n(n+1)}{2}
$$ (gl-summe)

$$
\int_0^1 x^2 \, dx = \frac{1}{3}
$$ (gl-integral)
````

## So geht's

- Setzen Sie LaTeX zwischen einfache Dollarzeichen für eine Formel im Satz: `$\pi r^2$`.
- Setzen Sie es zwischen doppelte Dollarzeichen auf eigenen Zeilen für eine abgesetzte Formel.
- Ergänzen Sie hinter dem schließenden `$$` ein Label in Klammern, etwa `(gl-summe)`, um die Formel zu nummerieren.
- Schreiben Sie Preise wie 5 $ und 10 $ unbesorgt: Sie bleiben Text.
- Eine Formel mit ungültigem LaTeX stoppt den Build und wird genannt; so geht keine kaputte Formel online.

## Mehr erfahren

- [Formeln in "Markdown-Würze"](/de/books/blyss/verfassen/markdown-wuerze/#formeln)
- [Formeln in "Labels, Nummern, Referenzen"](/de/books/blyss/verfassen/labels-nummern-referenzen/#formeln)
