---
title: Layout und Ausrichtung
description: Ränder, Innenabstände und die Ausrichtung von Seiten, Hero und Overlay mit wenigen Zeilen Konfiguration festlegen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-look-layout
tags: [design, konfiguration]
---

Zentriert wie ein Magazincover oder linksbündig wie ein Bericht? Sieben Einstellungen bestimmen, wie viel Raum Ihr Inhalt erhält und wo er steht. Die Startseite, die übrigen Seiten, der Hero und das Overlay haben je eine eigene Ausrichtung. So findet jeder Teil seinen Ton.

## So sieht es aus

Die vier Ausrichtungen nebeneinander. Die gestrichelte Linie zeigt die Textspalte:

:::{figure}
![Linksbündig: Textspalte und Text beginnen am linken Rand der Seite](/assets/img/blyss/books/demo/look/align-left.svg)
![Zentriert: Die Textspalte steht in der Mitte, jede Zeile ist darin zentriert](/assets/img/blyss/books/demo/look/align-center.svg)
![Zentrierte Spalte, linksbündiger Text: Die Textspalte steht in der Mitte, ihre Zeilen beginnen links](/assets/img/blyss/books/demo/look/align-center-left.svg)
![Zentriert außer den Karten: Überschrift und Komponente des Heros sind zentriert, die Karten darunter behalten ihren Text links](/assets/img/blyss/books/demo/look/align-center-extra.svg)

`left`, `center`, `centerLeft` für Seiten und `centerExtra` für Hero und Overlay.
:::

Dieses Dokument folgt `alignOther`, das der Starter auf `centerLeft` setzt: Seine Zeilen beginnen links. Die [Startseite](/de/) zentriert ihren Text mit `center` und ihren Hero mit `centerExtra`. Öffnen Sie das Overlay unten auf dieser Seite, um `centerExtra` auch dort zu sehen.

## Der Code

Die Einstellungen des Starters in `blyss.config.js`:

```js
layout: {
  margin: "2vmin",
  alignHome: "center",
  alignOther: "centerLeft",
  paddingHero: "1rem",
  alignHero: "centerExtra",
  paddingOverlay: "1rem",
  alignOverlay: "centerExtra"
},
```

## So geht's

- `margin` ist der Abstand zwischen dem farbigen Rahmen und dem Inhalt. `paddingHero` und `paddingOverlay` sind der Abstand über und unter dem Inhalt des Heros und des geöffneten Overlays. Jeder ist eine Länge in `px`, `rem`, `vw`, `vh`, `vmin` oder `vmax`.
- `alignHome` richtet die Startseiten aus, `alignOther` alle übrigen Seiten, Beiträge, Dokumente, Listen und Fehlerseiten. Beide nehmen `left`, `center` oder `centerLeft` an.
- `alignHero` und `alignOverlay` richten Hero und Overlay aus: `left`, `center` oder `centerExtra`, das alles außer den Karten zentriert. Im Starter übernimmt der Inhalt nach dem Hero `paddingHero` und `alignHero` ebenfalls.
- Die Fußzeile beginnt immer links, wie auch immer die Seite ausgerichtet ist.

## Mehr erfahren

- [Vorlagen, mit den Layout-Platzhaltern](/de/books/blyss/vorlagen/#vorlagen)
- [Website einstellen](/de/books/blyss/konfiguration/#website-einstellen)
