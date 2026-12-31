---
title: Feeds für Ihr Publikum
description: Jede Sprache erhält einen RSS-Feed ihrer Beiträge und jedes Buch einen seiner Dokumente, damit Lesende Ihrer Website im Feedreader folgen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-reach-feeds
tags: [publizieren, rss, bücher]
---

Wer Ihre Website schätzt, möchte Ihre Neuigkeiten mitbekommen, ohne täglich nachzusehen. Dafür schreibt Blyss Feeds im Format Really Simple Syndication (RSS): Ein Feedreader zeigt dann jeden neuen Beitrag und jedes neue Dokument an.

## So sieht es aus

Diese Website hat auf Deutsch diese Feeds, jeder eine einfache Datei, die jeder Feedreader abonniert:

- [Der Feed der Beiträge](/de/feed.xml), unter `/de/feed.xml`.
- [Der Feed dieses Demo-Buchs](/de/books/demo/feed.xml), unter `/de/books/demo/feed.xml`.
- [Der Feed der Dokumentation](/de/books/blyss/feed.xml), unter `/de/books/blyss/feed.xml`.

Die englischen Seiten haben eigene Feeds, etwa `/en/feed.xml`. Ein Feed nennt die neuesten Einträge zuerst, jeden mit Titel, Link, `description` und Datum. Bei Beiträgen und Dokumenten kommen die Namen in `authors` und die Schlagwörter hinzu. Der Anfang des Feeds dieses Buchs:

```xml
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>My Website – Demo-Buch</title>
    <link>https://example.com/de/books/demo/</link>
    <description>Eine zweisprachige Website, erstellt mit Blyss.</description>
    <language>de</language>
    <atom:link href="https://example.com/de/books/demo/feed.xml" rel="self" type="application/rss+xml"/>
    <!-- danach ein <item> für jedes Dokument des Buchs -->
```

Jede Seite verlinkt in ihrem Kopf den Feed der Beiträge, jedes Dokument zusätzlich den Feed seines Buchs. So findet ein Feedreader die Feeds schon über die Adresse einer beliebigen Seite.

## Der Code

Die Feeds brauchen kein Markdown. `feeds` in `blyss.config.js` legt ihre Länge fest oder schaltet sie ab:

```js
feeds: {
  enabled: true, // oder false, dann entstehen keine Feeds
  maxItems: 20 // die Zahl der Einträge jedes Feeds
},
```

## So geht's

1. Schreiben Sie Beiträge und Dokumente wie gewohnt: Jedes landet im Feed seiner Sprache oder seines Buchs.
2. Geben Sie jedem eine `description`: Feedreader zeigen sie unter dem Titel.
3. Datieren Sie Ihre Beiträge mit `date`, das die Reihenfolge des Feeds bestimmt.
4. Nennen Sie Ihren Leserinnen und Lesern `/de/feed.xml` oder einfach Ihre Website: Feedreader finden die Feeds über deren Seiten.

## Mehr erfahren

- [Veröffentlichung: Vor der Veröffentlichung](/de/books/blyss/bereitstellung/#vor-der-veröffentlichung), zu den Feeds und ihren Einträgen.
