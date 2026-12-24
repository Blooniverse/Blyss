---
title: Der Hero
description: Ein Schaufenster unter dem Inhalt der Startseite, mit Text, Karten und Komponenten Ihrer Wahl.
order: 4
translationKey: demo-look-hero
---

Der *Hero* ist das Schaufenster Ihrer Startseite: Unter ihrem Text zeigt er, was alle Besuchenden sehen sollen, etwa eine Galerie, ein Diagramm oder ein paar Karten, die für Ihr Anliegen werben. Auf großen Bildschirmen gleitet er beim Scrollen über die Seite.

## So sieht es aus

Der Hero gehört allein zur Startseite. Öffnen Sie die [Startseite](/de/) und scrollen Sie nach unten: Auf den Text folgt der Hero mit den drei Karten "Warum Blyss" und dem Medienplayer "Blyss in unter einer Minute", mit einfachen Bedienelementen und seiner Wiedergabeliste hinter ihrer Schaltfläche. Darunter steht "Jetzt starten", der Inhalt nach dem Hero.

```{figure} /assets/img/demo/look/hero.svg
:alt: Skizze einer Startseite: oben Titel und Text, darunter der Hero in einem getönten Feld mit Überschrift, einer Komponente und drei Karten
:width: 60%
:align: center

Die Startseite mit ihrem Hero unter dem Text.
```

## Der Code

`_content/de/hero.md` enthält den ganzen Hero in seiner Reihenfolge: Markdown wie in einer Seite, mit Text, [Karten](/de/books/demo/aussehen/karten/) und Komponenten, jede Komponente in einem Block mit eigenen Einstellungen und eigenem Text. Hier ein Schieberegler über zwei Karten:

````markdown
```{{componentSlider}}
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
2. Fügen Sie eine Komponente als Block ein; die Datei des Starters enthält alle, in Kommentaren verborgen und bereit zum Einblenden.
3. Verschieben Sie eine Komponente über oder unter die Karten, indem Sie ihren Block verschieben.
4. Bleibt die Datei leer oder fehlt sie, hat die Startseite dieser Sprache keinen Hero.
5. Schreiben Sie `_content/<Sprache>/heroAfter.md`, um unter dem Hero mehr zu zeigen, wie "Jetzt starten": seinen Titel als Überschrift, dann seinen Text.

## Mehr erfahren

- [Hero und Overlay](/de/books/blyss/vorlagen/#hero-und-overlay)
- [Komponenten in Hero und Overlay](/de/books/blyss/komponenten/#komponenten-in-hero-und-overlay)
