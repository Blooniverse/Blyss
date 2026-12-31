---
title: Dokumente
description: Wie Sie der Dokumentation ein Dokument und einen Abschnitt hinzufügen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: blyss-docs
tags: [schreiben, navigation, bücher, front matter, sprachen]
---

## Ein Dokument hinzufügen

Legen Sie eine Markdown-Datei in `_content/de/books/blyss/` an, etwa `mein-thema.md`. Blyss veröffentlicht sie unter `/de/books/blyss/mein-thema/` oder unter der URL ihres `slug` und nimmt sie in die Navigation auf. Ein Dokument eines [anderen Buchs](/de/books/blyss/verfassen/buecher/#mehrere-bücher), etwa `guide`, liegt in dessen Verzeichnis, `_content/de/books/guide/`.

### Front Matter

Dokumente haben das [Front Matter der Seiten](/de/books/blyss/verfassen/seiten-und-beitraege/#front-matter-und-urls) und dazu `order`:

- `title` nennt das Dokument in seiner Überschrift, in der Navigation und in den Links zum vorherigen und zum nächsten Dokument.
- `order` ordnet es unter den Dokumenten neben ihm ein: niedrigere Zahlen zuerst, Dokumente ohne `order` zuletzt; Dokumente mit derselben Zahl ordnet Blyss nach ihrem Titel.
- `translationKey` verknüpft seine Übersetzungen, wie auf jeder Seite.
- `draft: true` lässt das Dokument beim Build aus, wie eine Seite oder einen Beitrag; siehe [Entwürfe](/de/books/blyss/verfassen/seiten-und-beitraege/#entwürfe).

Der Button **Markdown kopieren** des Starters kopiert den geschriebenen Text eines Dokuments, einer Seite oder eines Beitrags und stellt dessen `title`, falls vorhanden, als Markdown-Überschrift voran. Unter dem Titel und dem Untertitel steht die vollständige URL – nach den Verfassenden und den Daten, falls der Text sie nennt. Front Matter, Navigation und HTML-Kommentare auf eigenen Zeilen lässt der Button aus. Platzhalter für Komponenten bleiben wie geschrieben erhalten und werden nicht durch ihren dargestellten Inhalt ersetzt. Der Button holt den Text aus der [`index.md` neben der Seite](/de/books/blyss/bereitstellung/#für-ki-agenten-und-andere-programme), die alle öffnen können. Das Kopieren benötigt HTTPS oder localhost und die Erlaubnis für die Zwischenablage.

## Einen Abschnitt hinzufügen

Ein Verzeichnis wie `_content/de/books/blyss/verfassen/` ist ein *Abschnitt* der Dokumentation. Seine `index.md` ist die Startseite des Abschnitts, und ihr Titel benennt den Abschnitt in der Navigation; das Feld `order` dieser Datei ordnet den Abschnitt ein. Ein Abschnitt kann weitere Abschnitte enthalten: Dieses Dokument liegt in `_content/de/books/blyss/verfassen/buecher/`. Blyss bricht mit einer Fehlermeldung ab, wenn einem Verzeichnis mit Dokumenten seine `index.md` fehlt. Dasselbe geschieht, wenn diese Startseite ein Entwurf ist und ein Dokument ihres Abschnitts nicht.

## Dokumente übersetzen

Jede Sprache hat ihre eigenen Dokumente im Verzeichnis jedes Buchs, etwa in `_content/<Sprache>/books/blyss/`. Wie überall teilen [Übersetzungen](/de/books/blyss/verfassen/uebersetzungen/) ihren `translationKey`, während sich die Namen ihrer Dateien und Verzeichnisse unterscheiden dürfen: Dieses Dokument ist auf Englisch `/en/books/blyss/authoring/books/docs/`.
