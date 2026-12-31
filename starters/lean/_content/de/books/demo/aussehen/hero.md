---
title: Der Hero
description: Ein Schaufenster unter dem Inhalt der Startseite, mit Text, Karten und Komponenten Ihrer Wahl.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: demo-look-hero
tags: [design, komponenten, karten]
---

Der *Hero* ist das Schaufenster Ihrer Startseite. Er steht unter ihrem Text und zeigt, was alle Besuchenden sehen sollen: eine Galerie, ein Diagramm oder ein paar Karten, die für Ihr Anliegen werben. Auf großen Bildschirmen gleitet der Hero beim Scrollen über die Seite.

## So sieht es aus

Der Hero gehört allein zur Startseite. Öffnen Sie die [Startseite](/de/) und scrollen Sie nach unten: Auf den Text folgt der Hero. Er zeigt die Überschrift "Warum Blyss", ein Widget des Sonnensystems und drei Karten. Weiter unten steht "Jetzt starten", der Inhalt nach dem Hero: drei Karten, die Links sind, und der Medienplayer "Blyss in unter einer Minute". Der Player hat einfache Bedienelemente, und seine Wiedergabeliste wartet hinter ihrer Schaltfläche.

```{figure} /assets/img/blyss/books/demo/look/hero.svg
:alt: Skizze einer Startseite mit Titel und Text. Darunter steht der Hero in einem getönten Feld mit Überschrift, einer Komponente und drei Karten.
:width: 60%
:align: center

Die Startseite mit ihrem Hero unter dem Text.
```

## Der Code

`_content/de/hero.md` enthält den ganzen Hero in seiner Reihenfolge: Markdown wie in einer Seite, mit Text, [Karten](/de/books/demo/aussehen/karten/) und Komponenten. Jede Komponente hat einen Block mit eigenen Einstellungen und eigenem Text. Hier ein Schieberegler über zwei Karten:

````markdown
```{componentSlider}
---
title: Unser erstes Jahr
start: 1
end: 12
steps:
  - value: 1
    description: Eröffnung
  - value: 6
    description: Ein halbes Jahr
  - value: 12
    description: Ein Jahr
---

Gehen Sie unsere ersten zwölf Monate durch.
```

### Warum wir

::::{grid} 1 1 2

:::{card} Gleich nebenan
Unser Laden ist um die Ecke.
:::

:::{card} Lange geöffnet
Bis zehn Uhr, jeden Tag.
:::

::::
````

## So geht's

1. Schreiben Sie den Hero in `_content/<Sprache>/hero.md`: Text, Karten und Komponenten, in der Reihenfolge, in der er sie zeigen soll.
2. Fügen Sie eine Komponente als Block ein; die `overlay.md` des Starters enthält alle, bereit zum Kopieren.
3. Verschieben Sie eine Komponente über oder unter die Karten, indem Sie ihren Block verschieben.
4. Bleibt die Datei leer oder fehlt sie, hat die Startseite dieser Sprache keinen Hero.
5. Mit `_content/<Sprache>/heroAfter.md` zeigen Sie unter dem Hero mehr, wie "Jetzt starten". Der Titel der Datei wird zur Überschrift, dann folgt ihr Text.

## Mehr erfahren

- [Hero und Overlay](/de/books/blyss/vorlagen/#hero-und-overlay)
- [Komponenten in Hero und Overlay](/de/books/blyss/komponenten/#komponenten-in-hero-und-overlay)
