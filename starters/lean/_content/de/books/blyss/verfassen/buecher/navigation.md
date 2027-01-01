---
title: Navigation
description: Wie Blyss die Dokumente und ihre Überschriften verlinkt.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 2
translationKey: blyss-navigation
tags: [navigation, bücher, vorlagen]
---

## Navigation

Die Navigation listet zuerst die Startseite der Dokumentation auf. Danach folgen ihre Dokumente und Abschnitte, geordnet nach `order` und Titel. Jeder Abschnitt listet seine eigenen Dokumente und Abschnitte ebenso auf. Die Navigation hebt das aktuelle Dokument hervor. Auf breiten Bildschirmen scrollt sie neben dem Dokument für sich. Dort hält `static/assets/js/book-navigation.js` des Starters das aktuelle Dokument im Blick: Jedes Dokument öffnet die Navigation dort, wo das Dokument davor im selben Buch sie verlassen hat. Das Skript scrollt sie dann nur so weit wie nötig. Die Links unter jedem Dokument führen zum vorherigen und zum nächsten Dokument der Navigation.

## Überschriften

Die Überschriften von Seiten, Beiträgen und Dokumenten erhalten IDs aus ihrem Text – wie auf Github. Diese hier ist `#überschriften`. Ein [Label](/de/books/blyss/verfassen/labels-nummern-referenzen/#labels) über einer Überschrift gibt ihr eine ID Ihrer Wahl. Das Inhaltsverzeichnis listet die Überschriften der zweiten Ebene auf, jede mit ihren Überschriften der dritten Ebene.

Sein Ort hängt vom Platz neben dem Text ab:

- **Breite Fenster** zeigen es rechts neben dem Text, wo es im Blick bleibt.
- **Fenster im Querformat mit weniger Platz** zeigen stattdessen oben rechts eine Schaltfläche. Sie öffnet das Inhaltsverzeichnis über dem Text. Ein Klick auf einen Eintrag oder daneben schließt es wieder, ebenso die Escape-Taste.
- **Schmale und hohe Fenster** zeigen es als Kasten über dem Text, ebenso ein gedruckter Text.

Chrome und die darauf aufbauenden Browser setzen den Abschnitt fett, den Sie gerade lesen. Die Schaltfläche stammt von `static/assets/js/page-outline.js` des Starters; ohne Javascript tritt der Kasten über dem Text an ihre Stelle. Breite Fenster brauchen kein Skript.

### Tipps

- Schreiben Sie die Überschriften des Textes ab der zweiten Ebene: Der Titel ist bereits die Überschrift der ersten Ebene.
- Halten Sie Überschriften kurz, denn das Inhaltsverzeichnis listet sie auf.

## Vorlagen

`templates/book.html` ordnet die Dokumente an: Navigation, Titel, Inhaltsverzeichnis, Text und die Links zum vorherigen und zum nächsten Dokument. Ihre Platzhalter heißen `bookNavigation`, `bookToc` und `bookPager`, jeweils in doppelten geschweiften Klammern. Ohne diese Vorlage verwenden Dokumente `templates/page.html`.
