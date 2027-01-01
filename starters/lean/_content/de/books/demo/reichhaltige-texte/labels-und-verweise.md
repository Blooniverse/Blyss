---
title: Labels und Verweise
description: Benennen Sie eine Abbildung, eine Formel oder eine Hinweisbox einmal, und jeder Verweis zeigt die richtige Nummer oder den Titel.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 7
translationKey: demo-rich-texts-references
tags: [markdown, wissenschaft, abbildungen, formeln, labels, verweise, wissenschaftliches schreiben]
---

Sie verschieben eine Abbildung nach oben oder fügen eine Formel vor einer anderen ein? Die Nummern ändern sich, und Ihre Verweise ziehen mit. Ein *Label* benennt ein Element einer Seite; ein *Verweis* darauf zeigt seine Nummer oder seinen Titel. Die richtige Angabe setzt Blyss bei jedem Erstellen der Website ein.

## So sieht es aus

```{figure} /assets/img/blyss/books/demo/rich-texts/tree.svg
:label: abb-baum
:alt: Ein runder blauer Baum unter einer weißen Sonne vor gelbem Himmel
:width: 30%
:align: center

Eine Eiche im Park, für diese Vorführung gezeichnet.
```

$$
h = d \cdot \tan \alpha
$$ (gl-hoehe)

:::{hint} Einen Baum aus der Ferne messen
:label: tipp-abstand
Stellen Sie sich in bekanntem Abstand auf und messen Sie den Winkel zur Spitze.
:::

Der Baum aus [](#abb-baum) ist in Kurzform {numref}`Abb. %s <abb-baum>`. Formel {eq}`gl-hoehe` ergibt seine Höhe aus dem Abstand $d$ und dem Winkel $\alpha$, wie der Hinweis {ref}`tipp-abstand` erklärt. Auch [dieser Absatz](#absatz-label) hat ein Label.

(absatz-label)=
Jeder Block kann ein Label haben, wie dieser Absatz, und ein Link mit eigenem Text führt zu ihm.

## Der Code

````markdown
```{figure} /assets/img/blyss/books/demo/rich-texts/tree.svg
:label: abb-baum
:alt: Ein runder blauer Baum unter einer weißen Sonne vor gelbem Himmel
:width: 30%
:align: center

Eine Eiche im Park, für diese Vorführung gezeichnet.
```

$$
h = d \cdot \tan \alpha
$$ (gl-hoehe)

:::{hint} Einen Baum aus der Ferne messen
:label: tipp-abstand
Stellen Sie sich in bekanntem Abstand auf und messen Sie den Winkel zur Spitze.
:::

Der Baum aus [](#abb-baum) ist in Kurzform {numref}`Abb. %s <abb-baum>`. Formel {eq}`gl-hoehe` ergibt seine Höhe aus dem Abstand $d$ und dem Winkel $\alpha$, wie der Hinweis {ref}`tipp-abstand` erklärt. Auch [dieser Absatz](#absatz-label) hat ein Label.

(absatz-label)=
Jeder Block kann ein Label haben, wie dieser Absatz, und ein Link mit eigenem Text führt zu ihm.
````

## So geht's

- Benennen Sie eine Abbildung, eine Formel oder eine Hinweisbox mit `:label:`. Oder geben Sie einer nummerierten Formel ihr Label in Klammern hinter `$$` und jedem anderen Block eine Zeile `(label)=` darüber.
- Vergeben Sie jedes Label nur einmal pro Seite, aus Buchstaben, Ziffern und Bindestrichen, etwa `abb-baum`.
- Verweisen Sie darauf mit einem leeren Link, `[](#abb-baum)`, oder mit `{ref}`, `{numref}` oder `{eq}` vor dem Label in Backticks.
- Schreiben Sie `%s` in den Text eines `{numref}` oder `{number}` in einen Linktext, wo die Nummer stehen soll.
- Verlassen Sie sich auf den Build: Er stoppt bei einem Verweis auf ein Label, das der Seite fehlt; so bricht kein Verweis unbemerkt.

## Mehr erfahren

- [Labels, Nummern, Referenzen](/de/books/blyss/verfassen/labels-nummern-referenzen/)
- [Verweise](/de/books/blyss/verfassen/labels-nummern-referenzen/#verweise), mit allen ihren Formen
