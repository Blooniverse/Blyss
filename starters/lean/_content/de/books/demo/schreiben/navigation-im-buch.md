---
title: Navigation im Buch
description: Die Navigation am Rand, "Auf dieser Seite" und die Links zum vorigen und zum nächsten Dokument – alles aus Ihren Ordnern und Überschriften.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 5
translationKey: demo-writing-navigation
tags: [navigation, schreiben, bücher]
---

Ein langes Buch braucht gute Wegweiser. Blyss stellt sie aus dem auf, was Sie ohnehin schreiben: Ihren Ordnern und Überschriften. So wissen Ihre Leserinnen und Leser immer, wo sie sind und wohin es weitergeht.

## So sieht es aus

Sehen Sie sich in diesem Dokument um: Alles, was Ihnen hier den Weg weist, hat Blyss erstellt.

### Die Navigation am Rand

Auf einem breiten Bildschirm bleibt die Navigation beim Scrollen neben dem Text stehen, auf einem schmalen steht sie darüber. Sie führt die Startseite des Buchs auf, danach seine Kapitel und Dokumente; das Dokument, das Sie gerade lesen, hebt sie hervor. Wie lang das Buch auch ist, die Navigation behält dieses Dokument im Blick: Sie öffnet sich dort, wo Sie sie verlassen haben. So müssen Sie nie wieder nach unten scrollen, um Ihre Stelle zu finden.

### Auf dieser Seite

"Auf dieser Seite" listet die `##`-Überschriften dieses Dokuments auf, jede mit ihren `###`-Überschriften wie dieser. Jeder Eintrag springt direkt zu seiner Überschrift. In einem breiten Fenster bleibt die Liste neben dem Text stehen. Bei weniger Platz öffnet sie eine Schaltfläche oben rechts. Auf einem Handy im Hochformat ist sie ein Kasten über dem Text. Seiten und Beiträge haben dieselbe Liste.

### Zurück und weiter

Ganz unten führen zwei Links zum vorigen und zum nächsten Dokument, in der Reihenfolge der Navigation. So lässt sich das ganze Buch von vorne bis hinten lesen.

## Der Code

Ein Kapitel wie dieses ist ein Ordner mit einer `index.md` als Startseite. Die Zahl `order` im Front Matter jeder Datei legt ihren Platz fest:

````text
_content/de/books/demo/
├── index.md             die Startseite des Buchs
└── schreiben/           ein Kapitel
    ├── index.md         order: 1, die Startseite des Kapitels
    ├── buecher.md       order: 4
    └── navigation-im-buch.md   order: 5
````

````markdown
---
title: Navigation im Buch
description: Die Navigation am Rand, "Auf dieser Seite" und die Links zum vorigen und zum nächsten Dokument.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-writing-navigation
tags: [navigation, schreiben, bücher]
---

Ein langes Buch braucht gute Wegweiser.

## So sieht es aus

### Die Navigation am Rand
````

## So geht's

1. Fassen Sie die Dokumente eines Kapitels in einem Ordner zusammen. Geben Sie dem Ordner eine `index.md` mit dem Titel des Kapitels.
2. Nummerieren Sie die Dokumente mit `order`, ab `1`: Niedrigere Zahlen kommen zuerst.
3. Gliedern Sie mit `##`- und `###`-Überschriften: Aus ihnen entsteht "Auf dieser Seite".
4. Halten Sie Überschriften kurz, denn "Auf dieser Seite" listet sie auf.

## Mehr erfahren

- [Navigation](/de/books/blyss/verfassen/buecher/navigation/) in der Dokumentation
- [Einen Abschnitt hinzufügen](/de/books/blyss/verfassen/buecher/dokumente/#einen-abschnitt-hinzufügen), die Ordner eines Buchs
