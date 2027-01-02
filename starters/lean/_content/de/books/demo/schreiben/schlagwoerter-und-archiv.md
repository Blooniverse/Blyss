---
title: Schlagwörter und Archiv
description: Jeder Beitrag im Archiv und jeder Text auf den Seiten seiner Schlagwörter, als Karten, die beim Scrollen von selbst weiterladen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 3
translationKey: demo-writing-tags
tags: [blyss, schreiben, markdown, front matter]
---

Wer einen Text mag, möchte oft mehr davon lesen. Blyss bietet Ihren Leserinnen und Lesern ein Archiv aller Beiträge. Dazu kommt eine Seite für jedes Schlagwort, mit seinen Seiten, Beiträgen und Dokumenten. Die Schlagwortseiten entstehen aus den Schlagwörtern in Ihrem Front Matter, ohne dass Sie etwas von Hand pflegen.

## So sieht es aus

Öffnen Sie die Listen dieser Website:

- [Beiträge](/de/posts/): das Archiv, die neuesten zuerst.
- [Schlagwörter](/de/tags/): eine *Schlagwortwolke*, in der ein Schlagwort umso größer erscheint, je mehr Texte es hat.
- [Schlagwort: blyss](/de/tags/blyss/): alle Texte mit dem Schlagwort "blyss", auch dieses Dokument. Seine Schlagwörter stehen oben hinter dem Button "Details".

Jede Liste zeigt ihre Texte als Karten, mit Titel, Datum, Beschreibung, Schlagwörtern und einem Link "Weiterlesen". Daneben fasst ein Index sie alle nach Jahren zusammen. Scrollen Lesende nach unten, kommen die nächsten Karten von selbst hinzu. Danach bringt ein Klick auf "Ältere Beiträge" oder "Ältere Texte" weitere:

```{image} /assets/img/blyss/books/demo/writing/post-stream.svg
:alt: Karten von Beiträgen in einer Spalte, von unten kommen weitere hinzu
:width: 60%
:align: center
```

Ohne Javascript funktionieren dieselben Listen als einfache Seiten (`/de/posts/page/2/` und so weiter).

## Der Code

Die Schlagwörter eines Textes, in seinem Front Matter:

````yaml
tags: [blyss, markdown]
````

Die Zahl der Karten pro Seite und die Reihenfolge der Schlagwörter, in `blyss.config.js`:

````js
pagination: { pageSize: 10 },
tags: { order: "alphabetical" }, // oder "author" oder "frequency"
````

## So geht's

1. Geben Sie jeder Seite, jedem Beitrag oder Dokument ein paar `tags`: Blyss legt für jedes Schlagwort eine Seite an, etwa `/de/tags/markdown/`.
2. Schreiben Sie ein Schlagwort in allen Texten gleich; der neueste Text bestimmt, wie es erscheint.
3. Verlinken Sie Archiv und Schlagwörter in der oberen Leiste: Die `mainNavigation` des Starters enthält sie schon, als `blyss:posts` und `blyss:tags`.
4. Ändern Sie `pagination.pageSize` in `blyss.config.js` für mehr oder weniger Karten pro Seite.
5. Setzen Sie `tags.order` auf `"author"`, wenn jeder Text seine Schlagwörter so zeigen soll, wie Sie sie geschrieben haben. Mit `"frequency"` stehen die häufigsten vorn. Im Starter stehen sie von A bis Z.

## Mehr erfahren

- [Beiträge und Listen](/de/books/blyss/verfassen/seiten-und-beitraege/#beiträge-und-listen) in der Dokumentation
