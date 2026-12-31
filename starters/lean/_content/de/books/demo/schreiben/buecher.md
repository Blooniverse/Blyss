---
title: Bücher
description: So viele Bücher, wie Sie möchten (etwa ein Handbuch oder ein Kurs), jedes mit eigener Navigation, Startseite und eigenem Feed.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: demo-writing-books
tags: [schreiben, navigation, bücher, rss]
---

Manche Themen brauchen mehr als eine Seite: ein Handbuch, eine Anleitung, einen Kurs in Kapiteln. In Blyss werden daraus *Bücher*, Ordner voller Dokumente, die Blyss zu einem Ganzen verknüpft. Eine Website kann so viele davon haben, wie Sie möchten.

## So sieht es aus

Sie lesen gerade eines. Diese Website hat drei Bücher nebeneinander:

- Die [Dokumentation](/de/books/blyss/), für alle, die eine Website aufbauen und einstellen.
- Dieses [Demo-Buch](/de/books/demo/), ein Rundgang für Autorinnen, Autoren und Lesende.
- [Der Myst-Kompass](/de/books/myst/), über die Sprache, die Blyss mit Myst und Jupyter Book teilt.

Das Menü "Bücher" in der oberen Leiste führt alle. Jedes hat seine eigene Startseite, seine eigene Navigation und seine eigenen Links zum vorigen und zum nächsten Dokument. Diese Links schweifen nie in ein anderes Buch ab. Außerdem hat jedes Buch seinen eigenen Feed für Feedreader: Der Feed dieses Buchs ist [`/de/books/demo/feed.xml`](/de/books/demo/feed.xml).

## Der Code

Jeder Ordner in `_content/de/books/` ist ein Buch, und sein Name beginnt die Adressen seiner Dokumente:

````text
_content/de/books/
├── blyss/            → /de/books/blyss/
│   └── index.md
└── demo/             → /de/books/demo/
    ├── index.md
    └── schreiben/
        ├── index.md
        └── buecher.md  → /de/books/demo/schreiben/buecher/
````

`books` in `blyss.config.js` legt ihre Reihenfolge im Menü fest:

````js
books: ["blyss", "demo"],
````

## So geht's

1. Wählen Sie einen kurzen Namen für das Buch, etwa `handbuch`.
2. Legen Sie seine Startseite an: `npx blyss new doc --book handbuch --slug index --lang de "Handbuch"`.
3. Fügen Sie Dokumente hinzu: `npx blyss new doc --book handbuch --lang de "Erste Schritte"`.
4. Nehmen Sie `"handbuch"` in `books` in `blyss.config.js` auf, um seinen Platz im Menü festzulegen; ohne diesen Eintrag folgt das Buch den anderen nach seinem Namen.

## Mehr erfahren

- [Mehrere Bücher](/de/books/blyss/verfassen/buecher/#mehrere-bücher) in der Dokumentation
