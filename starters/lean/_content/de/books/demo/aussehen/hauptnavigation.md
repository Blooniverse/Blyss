---
title: Hauptnavigation
description: Die Links der Kopfleiste in jeder Sprache, ein Menü der Bücher und Symbole für Links zu anderen Websites.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-look-navigation
tags: [navigation, konfiguration, sprachen, bücher]
---

Die Kopfleiste führt Ihre Leserinnen und Leser überallhin, wo es wichtig ist, und zwar in ihrer Sprache. Sie zählen die Links einmal auf, und Blyss findet in jeder Sprache die passende Seite. Es hebt die aktuelle hervor und lässt einen Link weg, wenn einer Sprache die Seite fehlt.

## So sieht es aus

Sehen Sie oben auf diese Seite:

```{figure} /assets/img/blyss/books/demo/look/main-navigation.svg
:alt: Skizze der Kopfleiste. Sie zeigt das Logo, Links mit hervorgehobenem aktuellem Link, einen Link als Symbol, das Suchfeld und den Sprachwechsler. Das Menü der Bücher ist unter seiner Schaltfläche geöffnet.
:width: 80%
:align: center

Die Kopfleiste mit geöffnetem Menü der Bücher.
```

- **Startseite**, **Beiträge**, **Schlagwörter** und **Über uns** verlinken je eine deutsche Seite dieser Website; wechseln Sie zu Englisch, führen sie zu den englischen.
- **Bücher** ist ein Menü, weil diese Website mehrere Bücher hat (etwa die Dokumentation und dieses Demo-Buch). Solange Sie ein Dokument in einem davon lesen, ist es fett. Ein Klick daneben oder Escape schließt es.
- **Das Github-Zeichen** ist ein Link zu einer anderen Website, als Symbol dargestellt. Screenreader lesen sein Label vor: "Blyss auf Github".

## Der Code

Die Links des Starters in `blyss.config.js`:

```js
mainNavigation: [
  { translationKey: "home", label: "home" },
  { translationKey: "blyss:posts", label: "posts" },
  { translationKey: "blyss:tags", label: "tags" },
  { translationKey: "blyss:books", label: "books" },
  { translationKey: "about", label: "about" },
  { href: "https://github.com/Blooniverse/Blyss", label: "github", icon: "/assets/img/blyss/github.svg" }
],
```

## So geht's

1. Verlinken Sie eine Seite, einen Beitrag oder ein Dokument über seinen `translationKey`; `blyss:posts` verlinkt das Archiv der Beiträge, `blyss:tags` die Schlagwörter.
2. Ergänzen Sie `blyss:books` für die Bücher: Ein Buch ergibt einen Link, mehrere ergeben ein Menü.
3. Verlinken Sie eine andere Website mit `href` und geben Sie ihr ein `label`.
4. Nennen Sie in `label` ein Label aus `site.languages` für den Text eines Links in jeder Sprache. Ohne Label zeigt ein Link zu einer Seite deren Titel.
5. Ergänzen Sie `icon` mit dem Pfad eines Bildes in `static/`, um das Bild statt des Textes zu zeigen.

## Mehr erfahren

- [Hauptnavigation](/de/books/blyss/konfiguration/#hauptnavigation)
