---
title: Das Overlay
description: Eine Leiste am unteren Fensterrand, deren Schaltfläche ein Panel mit Komponenten und Karten öffnet, auf den Seitentypen Ihrer Wahl.
order: 5
translationKey: demo-look-overlay
---

Das *Overlay* hält auf jeder Seite etwas Nützliches einen Klick entfernt bereit, ohne Ihrem Text Platz zu nehmen: Eine Leiste wartet am unteren Fensterrand, und ihre Schaltfläche öffnet ein Panel mit den Komponenten und Karten Ihrer Wahl.

## So sieht es aus

Probieren Sie es gleich aus: Die Schaltfläche **Overlay** sitzt unten rechts in diesem Fenster. Klicken Sie darauf, und ein Panel öffnet sich mit dem Medienplayer "Blyss in unter einer Minute", einem Schieberegler und den Karten "Gut zu wissen". Schließen Sie es mit seiner Schaltfläche **Schließen**, mit Escape oder mit einem Klick daneben.

```{figure} /assets/img/demo/look/overlay.svg
:alt: Zwei Skizzen einer Seite: links das geschlossene Overlay, eine Leiste mit Schaltfläche am unteren Fensterrand; rechts das geöffnete Panel mit einer Komponente und drei Karten
:width: 80%
:align: center

Das Overlay geschlossen und geöffnet.
```

Am Ende einer Seite geht die Leiste in der Fußzeile auf und lässt nur ihre Schaltfläche zurück.

## Der Code

Der Schieberegler unter dem Medienplayer ist ein Block in `_content/de/overlay.md`, mit eigenem Titel und eigenem Text:

````markdown
```{{componentSlider}}
---
title: Schieberegler im Overlay
start: 1
end: 10000
steps:
  - value: 1
    description: Ein Anfang
  - value: 2500
    description: Ein Viertel
  - value: 5000
    description: Die Hälfte
  - value: 7500
    description: Drei Viertel
  - value: 10000
    description: Und Voll
---

Dieser Titel und dieser Text gehören nur zum Overlay: Sie stehen im Block des Schiebereglers in `_content/de/overlay.md`.
```
````

Darunter folgen in der Datei die [Karten](/de/books/demo/aussehen/karten/) "Gut zu wissen".

`blyss.config.js` wählt die Seitentypen, die es zeigen:

```js
overlay: {
  showOn: {
    page: true,
    post: true,
    book: true,
    home: false,
    list: true,
    "not-found": true
  }
},
synchroniseHeroOverlay: false,
```

## So geht's

1. Schreiben Sie das Overlay in `_content/<Sprache>/overlay.md`: Text, Karten und Komponenten, in der Reihenfolge, in der es sie zeigen soll.
2. Wählen Sie die Seitentypen in `overlay.showOn`: Seiten, Beiträge, Dokumente, Startseiten, Listen und Fehlerseiten.
3. Setzen Sie `synchroniseHeroOverlay: true`, damit das Overlay stattdessen den Inhalt des Heros zeigt.

## Mehr erfahren

- [Hero und Overlay](/de/books/blyss/vorlagen/#hero-und-overlay)
- [Komponenten in Hero und Overlay](/de/books/blyss/komponenten/#komponenten-in-hero-und-overlay)
