---
title: Blume
description: Eine experimentelle, verspielte Komponente, die bei jedem Klick ein Blütenblatt fallen lässt und dessen Text zeigt.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 10
translationKey: demo-components-flower
tags: [komponenten, interaktiv]
---

Etwas zum Spielen: Die Blume ist eine experimentelle Komponente. Klicken oder tippen Sie auf ein Blütenblatt, und es schwebt drehend zu Boden und hinterlässt einen kurzen Text.

## So sieht es aus

```{componentFlower}
---
title: Fünf kleine Wünsche
petals: 5
colourBaseHue: 330
---

### Sonne

Ein warmer Morgen.

### Tee

Eine Tasse, die heiß bleibt.

### Buch

Noch ein Kapitel.

### Spaziergang

Ein Weg am See entlang.

### Schlaf

Eine lange, ruhige Nacht.
```

## Der Code

````markdown
```{componentFlower}
---
title: Fünf kleine Wünsche
petals: 5
colourBaseHue: 330
---

### Sonne

Ein warmer Morgen.

### Tee

Eine Tasse, die heiß bleibt.

### Buch

Noch ein Kapitel.

### Spaziergang

Ein Weg am See entlang.

### Schlaf

Eine lange, ruhige Nacht.
```
````

## So geht's

- Setzen Sie `petals` von 3 bis 24 und `colourBaseHue` von 0 bis 360 für die Farbe der Blütenblätter.
- Beginnen Sie den Text jedes Blütenblatts mit einer `###`-Überschrift: Der erste Text gehört zum ersten Blütenblatt und so weiter.
