---
title: Bücher
description: Die Dokumente der Bücher einer Website und ihre Gliederung.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: blyss-authoring-books
tags: [schreiben, navigation, bücher]
---

Ein *Buch* ist die Dokumentation einer Website, wie diese hier. Seine *Dokumente* sind die Markdown-Dateien in seinem Verzeichnis von `_content/<Sprache>/books/`. Für dieses Buch ist das `_content/<Sprache>/books/blyss/`, veröffentlicht unterhalb von `/<Sprache>/books/blyss/`. Anders als Seiten und Beiträge sind Dokumente in Abschnitte gegliedert, und Blyss verknüpft sie miteinander. Sie teilen sich eine Navigation; jedes hat ein Inhaltsverzeichnis und Links zum vorherigen und zum nächsten Dokument. Eine Website kann [mehrere Bücher](#mehrere-bücher) haben.

- [Dokumente](/de/books/blyss/verfassen/buecher/dokumente/): ein Dokument oder einen Abschnitt hinzufügen und unter den anderen einordnen.
- [Navigation](/de/books/blyss/verfassen/buecher/navigation/): wie Blyss die Dokumente und ihre Überschriften verlinkt.

Dieser Abschnitt liegt in `_content/de/books/blyss/verfassen/buecher/`: ein Abschnitt innerhalb des Abschnitts [Verfassen](/de/books/blyss/verfassen/).

## Mehrere Bücher

Eine Website kann mehr als ein Buch haben, etwa ein Benutzerhandbuch neben ihrer Entwicklerdokumentation. Jedes Verzeichnis von `_content/<Sprache>/books/` ist ein Buch, und sein Name ist der Anfang der URLs des Buchs: Die Dokumente in `_content/de/books/guide/` erscheinen zum Beispiel unterhalb von `/de/books/guide/`. Ein Name besteht aus kleinen lateinischen Buchstaben, Ziffern und Bindestrichen. Der Starter hat drei Bücher: diese Dokumentation, das [Demo-Buch](/de/books/demo/) in `_content/<Sprache>/books/demo/` und den [Myst-Kompass](/de/books/myst/) in `_content/<Sprache>/books/myst/`. Sie können jedes davon ersetzen oder löschen.

`books` in `blyss.config.js` ordnet die Bücher im Menü der Bücher und für `blyss new doc`. Die genannten kommen zuerst, in ihrer Reihenfolge; die übrigen folgen nach ihrem Namen:

```js
books: ["blyss", "guide"],
```

Jedes Buch braucht eine eigene Startseite, `index.md`. Es hat eine eigene Navigation, und seine Links zum vorherigen und zum nächsten Dokument führen nie in ein anderes Buch. Im JSON-LD sind seine Dokumente Teil seiner Startseite, und ihre Breadcrumbs beginnen dort. Ansonsten gleichen sich alle Bücher: Ihre Dokumente verwenden `templates/book.html`, folgen `overlay.showOn.book` und erscheinen im JSON-LD als `TechArticle`.

So fügen Sie ein Buch hinzu:

1. Legen Sie seine Startseite in jeder Sprache an (etwa `_content/de/books/guide/index.md`), mit einem eigenen `translationKey` wie `guide`. `npx blyss new doc --book guide --slug index --lang de "Anleitung"` legt sie mit dem Namen des Buchs als `translationKey` an. `npx blyss new doc --book guide --slug index --lang en --key guide "Guide"` legt ihre Übersetzung an.
2. Legen Sie seine Dokumente an, etwa mit `npx blyss new doc --book guide --lang de "Ein Titel"`. Ohne `--book` legt `blyss new doc` ein Dokument im ersten Buch an. In einer Sprache ohne die Startseite des Buchs legt es kein Dokument an. Stattdessen nennt es den Befehl, der die Startseite anlegt.
3. Um das Buch unter den anderen einzuordnen, ergänzen Sie seinen Namen in `books`.
4. Der Starter hat den Link `blyss:books` in [`mainNavigation`](/de/books/blyss/konfiguration/#hauptnavigation). Dieser Link fügt die Startseite des Buchs dem Menü der Bücher in der Kopfleiste hinzu. Ohne ihn ergänzen Sie den `translationKey` seiner Startseite in `mainNavigation`. Ein Label jeder Sprache in `site.languages`, etwa `guide`, kann den Link benennen; ohne Label zeigt er den Titel der Startseite.
