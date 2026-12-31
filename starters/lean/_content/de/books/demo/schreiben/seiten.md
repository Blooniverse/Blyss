---
title: Seiten
description: Bleibende Seiten wie "Über uns" oder "Datenschutz", jede eine Markdown-Datei mit einem kurzen Kopf und einer klaren Adresse.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: demo-writing-pages
tags: [schreiben, front matter]
---

Manche Texte sollen bleiben: wer Sie sind, wie man Sie erreicht, wie Sie mit Daten umgehen. In Blyss ist jeder davon eine *Seite*: eine Markdown-Datei mit ein paar Zeilen am Anfang. Jede erhält eine kurze, lesbare Adresse.

## So sieht es aus

Neben der Startseite hat diese Website zwei Seiten, verlinkt in der oberen Leiste oder in der Fußzeile:

- [Über uns](/de/pages/about/) unter `/de/pages/about/`
- [Datenschutz](/de/pages/datenschutz/) unter `/de/pages/datenschutz/`

Kein `.html` am Ende und keine kryptischen Nummern: Der Name der Datei wird zur Adresse. Ihre englische Übersetzung hat ihre eigene Adresse, und der Sprachwechsler verbindet beide.

## Der Code

Die ganze Seite "Über uns" beginnt so, in `_content/de/pages/about.md`:

````markdown
---
title: Über uns
description: Informationen über diese Website.
translationKey: about
---

Ersetzen Sie diesen Platzhaltertext in `_content/de/pages/about.md` durch Informationen über Ihre Website.
````

Die Zeilen zwischen den `---` sind das *Front Matter*, ein kurzer Kopf, den Blyss liest:

- `title` wird zur Überschrift der Seite und benennt den Tab im Browser.
- `description` ist der Satz, den Suchmaschinen und Linkvorschauen zeigen.
- `translationKey` verknüpft die Seite mit ihren Übersetzungen in den anderen Sprachen.

## So geht's

1. Legen Sie eine Markdown-Datei in `_content/de/pages/` an, etwa `kontakt.md`, oder lassen Sie sie von `npx blyss new page --lang de "Kontakt"` anlegen.
2. Geben Sie ihr einen `title` und eine `description` und schreiben Sie den Text unter das Front Matter.
3. Beginnen Sie den Text mit einem Absatz oder einer `##`-Überschrift: Der Titel ist schon die Überschrift der Seite.
4. Sie finden die Seite unter `/de/pages/kontakt/`. Eine andere Adresse gefällig? Setzen Sie `slug: schreiben-sie-uns` ins Front Matter.
5. Für einen Link in der oberen Leiste nehmen Sie ihren `translationKey` in `mainNavigation` in `blyss.config.js` auf.

## Mehr erfahren

- [Front Matter und URLs](/de/books/blyss/verfassen/seiten-und-beitraege/#front-matter-und-urls) in der Dokumentation
- [Hauptnavigation](/de/books/blyss/konfiguration/#hauptnavigation), die Links der oberen Leiste
