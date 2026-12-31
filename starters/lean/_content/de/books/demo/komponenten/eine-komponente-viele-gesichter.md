---
title: Eine Komponente, viele Gesichter
description: Verwenden Sie dieselbe Komponente mehrmals auf einer Seite und dazu in Hero und Overlay, jeweils mit eigenen Texten und Einstellungen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 11
translationKey: demo-components-many-faces
tags: [komponenten, konfiguration]
---

Richten Sie eine Komponente einmal ein und setzen Sie sie überall ein, wo sie hilft: Jeder Block gibt ihr einen eigenen Titel, einen eigenen Text und eigene Einstellungen. So bewertet ein Schieberegler die Schärfe und ein zweiter daneben die Temperatur, ohne dass sich die Vorgaben ändern.

## So sieht es aus

```{componentSlider}
---
title: Wie scharf darf es sein?
start: 0
end: 4
steps:
  - value: 0
    description: Mild
  - value: 2
    description: Mittel
  - value: 4
    description: Feurig
---

Bewerten Sie das Curry, bevor Sie es kochen.
```

```{componentSlider}
---
title: Der Tee
start: 60
end: 100
steps:
  - value: 70
    description: Grüner Tee
  - value: 85
    description: Oolong
  - value: 100
    description: Schwarzer Tee
---

Grad Celsius für jede Teesorte.
```

Komponenten stehen auch außerhalb des Textes:

- Das *Overlay* ist die Leiste am unteren Rand dieser Seite: Öffnen Sie es, und es zeigt einen Schieberegler mit eigenem Titel und eigenem Text.
- Der *Hero* ist der Bereich unter dem Inhalt der [Startseite](/de/). Auch er kann jede Komponente zeigen, etwa eine Galerie oder ein Diagramm.

## Der Code

````markdown
```{componentSlider}
---
title: Wie scharf darf es sein?
start: 0
end: 4
steps:
  - value: 0
    description: Mild
  - value: 2
    description: Mittel
  - value: 4
    description: Feurig
---

Bewerten Sie das Curry, bevor Sie es kochen.
```
````

````markdown
```{componentSlider}
---
title: Der Tee
start: 60
end: 100
steps:
  - value: 70
    description: Grüner Tee
  - value: 85
    description: Oolong
  - value: 100
    description: Schwarzer Tee
---

Grad Celsius für jede Teesorte.
```
````

## So geht's

- Schreiben Sie einen Block pro Verwendung: Jeder ist eigenständig, mit eigenem Titel, Text und eigenen Einstellungen.
- Eine Einstellung, die ein Block weglässt, stammt aus `blyss.config.js`. Ein Block ohne Text zeigt den Standardtext der Komponente.
- Für Hero und Overlay schreiben Sie dieselben Blöcke in `_content/<Sprache>/hero.md` und `overlay.md`. Jeder erscheint an der Stelle, an der er in der Datei steht.
- Blenden Sie eine Komponente dort aus, ohne sie zu löschen: mit einer Zeile `<!--` über ihrem Block und einer Zeile `-->` darunter.

## Mehr erfahren

- [Komponenten in Hero und Overlay in der Dokumentation](/de/books/blyss/komponenten/#komponenten-in-hero-und-overlay)
- [Blöcke pro Verwendung in der Dokumentation](/de/books/blyss/komponenten/#blöcke-pro-verwendung)
