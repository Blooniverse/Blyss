---
title: Verknüpfte Übersetzungen
description: Ein translationKey verbindet die Fassungen einer Seite, damit Lesende die Sprache wechseln und Suchmaschinen jede Fassung finden.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-languages-linked
tags: [sprachen, seo, front matter]
---

Wer in der falschen Sprache ankommt, wechselt mit einem Klick zur richtigen. Der Klick führt zu genau der Seite, die man gerade liest. Auch Suchmaschinen erfahren von jeder Fassung, sodass jede Sprache ihr eigenes Publikum findet.

## So sieht es aus

Wählen Sie im Sprachwechsler der oberen Leiste English: Sie landen dann auf der englischen Fassung genau dieses Dokuments, nicht auf der englischen Startseite. Beide Fassungen teilen einen Schlüssel, den Rest erledigt Blyss.

![Zwei Fassungen einer Seite nebeneinander, mit Pfeilen, die von jeder zur anderen führen](/assets/img/blyss/books/demo/languages/linked-pages.svg)

Suchmaschinen nennt Blyss jede Fassung als `hreflang`-Alternative, im Kopf der Seite und ebenso in `sitemap.xml`. Die Fassung in der Standardsprache steht zudem als `x-default` für alle übrigen Sprachen:

```html
<link rel="alternate" hreflang="en" href="https://example.com/en/books/demo/languages/linked-translations/">
<link rel="alternate" hreflang="de" href="https://example.com/de/books/demo/sprachen/verknuepfte-uebersetzungen/">
<link rel="alternate" hreflang="x-default" href="https://example.com/en/books/demo/languages/linked-translations/">
```

## Der Code

Das Front Matter dieses Dokuments auf Deutsch, `sprachen/verknuepfte-uebersetzungen.md`:

```yaml
---
title: Verknüpfte Übersetzungen
translationKey: demo-languages-linked
---
```

Und das seiner englischen Fassung, `languages/linked-translations.md`, mit englischem Titel und englischem Dateinamen:

```yaml
---
title: Linked translations
translationKey: demo-languages-linked
---
```

## So geht's

1. Geben Sie einer Seite, einem Beitrag oder einem Dokument einen `translationKey` im Front Matter.
2. Geben Sie der Übersetzung in jeder anderen Sprache denselben `translationKey`, mit eigenem Titel und eigenem Dateinamen.
3. Verwenden Sie jeden Schlüssel nur einmal pro Sprache: Zwei Seiten einer Sprache mit demselben Schlüssel stoppen den Build.
4. Erstellen Sie die Website: Sprachwechsler und `hreflang`-Alternativen verknüpfen die Fassungen von selbst.

## Mehr erfahren

- [Übersetzungen verknüpfen](/de/books/blyss/verfassen/uebersetzungen/#übersetzungen-verknüpfen)
