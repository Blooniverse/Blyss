---
title: Der Hero
description: Ein Schaufenster unter dem Inhalt der Startseite, mit Komponenten und Karten Ihrer Wahl.
order: 4
translationKey: demo-look-hero
---

Der *Hero* ist das Schaufenster Ihrer Startseite: Unter ihrem Text zeigt er, was alle Besuchenden sehen sollen, etwa eine Galerie, ein Diagramm oder ein paar Karten, die für Ihr Anliegen werben. Auf großen Bildschirmen gleitet er beim Scrollen über die Seite.

## So sieht es aus

Der Hero gehört allein zur Startseite. Öffnen Sie die [Startseite](/de/) und scrollen Sie nach unten: Auf den Text folgt der Hero "Warum Blyss" mit drei Karten.

```{figure} /assets/img/demo/look/hero.svg
:alt: Skizze einer Startseite: oben Titel und Text, darunter der Hero in einem getönten Feld mit Überschrift, einer Komponente und drei Karten
:width: 60%
:align: center

Die Startseite mit ihrem Hero unter dem Text.
```

## Der Code

Der Hero hat in jeder Sprache zwei Dateien. `_content/de/hero.md` enthält seine Komponenten, jede in einem Block mit eigenen Einstellungen und eigenem Text, hier ein Schieberegler über den Karten:

````markdown
```{{componentSlider}}
---
title: Unser erstes Jahr
regionPosition: above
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
````

`_content/de/heroCards.md` enthält seine [Karten](/de/books/demo/aussehen/karten/), und `blyss.config.js` schaltet sie ein:

```js
hero: {
  cards: true
},
```

## So geht's

1. Tragen Sie die Komponenten des Heros in `_content/<Sprache>/hero.md` ein, jede in einem Block; die Datei des Starters enthält alle, in Kommentaren verborgen und bereit zum Einblenden.
2. Stellen Sie eine Komponente mit `regionPosition: below` unter die Karten.
3. Schreiben Sie die Karten in `_content/<Sprache>/heroCards.md` und schalten Sie sie mit `hero.cards` ein oder aus.
4. Bleibt beides leer, hat die Startseite keinen Hero.

## Mehr erfahren

- [Hero und Overlay](/de/books/blyss/vorlagen/#hero-und-overlay)
- [Komponenten in Hero und Overlay](/de/books/blyss/komponenten/#komponenten-in-hero-und-overlay)
