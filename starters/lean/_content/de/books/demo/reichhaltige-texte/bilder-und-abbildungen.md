---
title: Bilder und Abbildungen
description: Bilder mit Bildunterschrift, Größe und Ausrichtung, automatisch nummeriert und nebeneinander gezeigt.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 6
translationKey: demo-rich-texts-figures
tags: [visualisierung, markdown, medien, abbildungen, wissenschaftliches schreiben]
---

Mit einer Bildunterschrift sagt ein Bild mehr. Eine *Abbildung* gibt einem Bild eine Bildunterschrift, eine Größe und einen Platz auf der Seite. Mit einem Label nummeriert Blyss sie für Sie.

## So sieht es aus

```{figure} /assets/img/blyss/books/demo/rich-texts/balloon.svg
:label: abb-ballon
:alt: Ein gelb-blauer Heißluftballon schwebt an weißen Wolken vorbei
:width: 35%
:align: center

Ein Heißluftballon über den **Morgenwolken**.
```

:::{figure}
:label: abb-draussen

![Ein gelber Drachen fliegt über blauen Hügeln](/assets/img/blyss/books/demo/rich-texts/kite.svg)
![Ein Segelboot mit weißen Segeln auf blauem Meer](/assets/img/blyss/books/demo/rich-texts/boat.svg)

Zwei Tage draußen: einer in den Hügeln, einer auf dem Meer.
:::

## Der Code

````markdown
```{figure} /assets/img/blyss/books/demo/rich-texts/balloon.svg
:label: abb-ballon
:alt: Ein gelb-blauer Heißluftballon schwebt an weißen Wolken vorbei
:width: 35%
:align: center

Ein Heißluftballon über den **Morgenwolken**.
```

:::{figure}
:label: abb-draussen

![Ein gelber Drachen fliegt über blauen Hügeln](/assets/img/blyss/books/demo/rich-texts/kite.svg)
![Ein Segelboot mit weißen Segeln auf blauem Meer](/assets/img/blyss/books/demo/rich-texts/boat.svg)

Zwei Tage draußen: einer in den Hügeln, einer auf dem Meer.
:::
````

## So geht's

- Schreiben Sie `{figure}` und die URL des Bildes hinter die Begrenzung, darunter die Bildunterschrift als Inhalt.
- Beschreiben Sie das Bild mit `:alt:` für alle, die es nicht sehen können.
- Legen Sie mit `:width:` die Größe fest (etwa `35%` oder `300px`) und mit `:align:` den Platz: `left`, `center` oder `right`.
- Geben Sie der Abbildung ein `:label:`, und Blyss nummeriert sie: "Abbildung 1", "Abbildung 2" und so weiter.
- Lassen Sie die URL weg und setzen Sie mehrere Bilder in den Inhalt: Sie stehen nebeneinander, jedes mit einem Buchstaben.

## Mehr erfahren

- [Bilder und Abbildungen in "Markdown-Würze"](/de/books/blyss/verfassen/markdown-wuerze/#bilder-und-abbildungen)
- [Abbildungen in "Labels, Nummern, Referenzen"](/de/books/blyss/verfassen/labels-nummern-referenzen/#abbildungen)
