---
title: Schieberegler
description: Lassen Sie Besuchende durch einen Wertebereich mit selbst benannten Schritten gleiten, etwa den Phasen eines Projekts.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-components-slider
tags: [komponenten, interaktiv, storytelling]
---

Machen Sie einen Ablauf greifbar: Der Schieberegler reicht von einem Anfang bis zu einem Ende. Er markiert die Schritte dazwischen, jeden mit einem Namen Ihrer Wahl. Gut passt er zu den Phasen eines Projekts, den Stufen eines Kurses oder den Etappen eines Plans.

## So sieht es aus

```{componentSlider}
---
title: Unsere Website in zwölf Wochen
start: 0
end: 12
steps:
  - value: 0
    description: Auftakt
  - value: 3
    description: Erste Entwürfe
  - value: 6
    description: Durchsicht
  - value: 9
    description: Übersetzung
  - value: 12
    description: Start
---

Schieben Sie den Regler durch die Wochen des Projekts: Die Zahl zeigt die Woche, die Marken darunter nennen ihre Phasen.
```

## Der Code

````markdown
```{componentSlider}
---
title: Unsere Website in zwölf Wochen
start: 0
end: 12
steps:
  - value: 0
    description: Auftakt
  - value: 3
    description: Erste Entwürfe
  - value: 6
    description: Durchsicht
  - value: 9
    description: Übersetzung
  - value: 12
    description: Start
---

Schieben Sie den Regler durch die Wochen des Projekts: Die Zahl zeigt die Woche, die Marken darunter nennen ihre Phasen.
```
````

## So geht's

- Schreiben Sie einen Block namens `{componentSlider}` an die Stelle, an die der Schieberegler gehört.
- Setzen Sie `start` und `end` als ganze Zahlen: Der Schieberegler beginnt in der Mitte dazwischen.
- Zählen Sie die `steps` auf, jeden mit einem `value` von `start` bis `end` und einer `description`.
- Schreiben Sie den Text unter das zweite `---`: Er steht unter dem Schieberegler.

## Mehr erfahren

- [Blöcke pro Verwendung in der Dokumentation](/de/books/blyss/komponenten/#blöcke-pro-verwendung)
