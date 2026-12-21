---
title: Navigation im Buch
description: Die Navigation am Rand, "Auf dieser Seite" und die Links zum vorigen und zum nächsten Dokument, alles aus Ihren Ordnern und Überschriften.
order: 5
translationKey: demo-writing-navigation
---

Ein langes Buch braucht gute Wegweiser. Blyss stellt sie aus dem auf, was Sie ohnehin schreiben, Ihren Ordnern und Überschriften. So wissen Ihre Leserinnen und Leser immer, wo sie sind und wohin es weitergeht.

## So sieht es aus

Sehen Sie sich in diesem Dokument um: Alles, was Ihnen hier den Weg weist, hat Blyss erstellt.

### Die Navigation am Rand

Auf einem breiten Bildschirm bleibt die Navigation beim Scrollen neben dem Text stehen, auf einem schmalen steht sie darüber. Sie führt die Startseite des Buchs, dann seine Kapitel und Dokumente, und hebt das Dokument hervor, das Sie gerade lesen. Wie lang das Buch auch ist, die Navigation behält dieses Dokument im Blick: Sie öffnet sich dort, wo Sie sie verlassen haben, und Sie müssen nie wieder nach unten scrollen, um Ihre Stelle zu finden.

### Auf dieser Seite

Der Kasten oben in diesem Dokument listet seine `##`-Überschriften auf, jede mit ihren `###`-Überschriften wie dieser. Jeder Eintrag springt direkt zu seiner Überschrift.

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
order: 5
translationKey: demo-writing-navigation
---

Ein langes Buch braucht gute Wegweiser.

## So sieht es aus

### Die Navigation am Rand
````

## So geht's

1. Fassen Sie die Dokumente eines Kapitels in einem Ordner zusammen und geben Sie dem Ordner eine `index.md` mit dem Titel des Kapitels.
2. Nummerieren Sie die Dokumente mit `order`, ab `1`: Niedrigere Zahlen kommen zuerst.
3. Gliedern Sie mit `##`- und `###`-Überschriften: Aus ihnen entsteht "Auf dieser Seite".
4. Halten Sie Überschriften kurz, denn "Auf dieser Seite" listet sie auf.

## Mehr erfahren

- [Navigation](/de/books/blyss/verfassen/buecher/navigation/) in der Dokumentation
- [Einen Abschnitt hinzufügen](/de/books/blyss/verfassen/buecher/dokumente/#einen-abschnitt-hinzufügen), die Ordner eines Buchs
