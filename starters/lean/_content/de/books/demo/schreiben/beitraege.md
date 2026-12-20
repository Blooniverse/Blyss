---
title: Beiträge
description: Beiträge mit Datum für Neuigkeiten und Geschichten, und eine Liste der neuesten auf jeder Seite, die Sie wählen.
order: 2
translationKey: demo-writing-posts
---

Neuigkeiten, Versionshinweise, eine Geschichte aus Ihrer Woche: Ein *Beitrag* ist ein Text mit Datum. Blyss sortiert Ihre Beiträge danach, listet sie in einem Archiv und zeigt die neuesten überall dort, wo Sie sie haben möchten.

## So sieht es aus

Die Liste unten hat niemand von Hand getippt. Blyss füllt sie bei jedem Build mit den drei neuesten Beiträgen dieser Website, in der Sprache dieser Seite:

{{recentPosts}}

Veröffentlichen Sie einen neuen Beitrag, und er rückt von selbst an die Spitze dieser Liste, des Archivs und seines Feeds.

## Der Code

Ein Beitrag ist eine Markdown-Datei in `_content/de/posts/`. Sein Front Matter ergänzt das einer Seite um ein Datum und Schlagwörter:

````markdown
---
title: Ein Apostroph, sechs Shells
description: Ein Tag Arbeit an Blyss mit einem KI-Agenten – und ein Apostroph, den erst sechs echte Shells klärten.
datePublished: 2026-12-19
translationKey: 261219-one-apostrophe-six-shells
tags: [Blyss, KI]
---
````

Die Liste oben ist eine einzige Zeile, ein Absatz für sich:

````markdown
{{recentPosts}}
````

## So geht's

1. Führen Sie `npx blyss new post --lang de "Mein erster Beitrag"` aus: Es legt eine Datei an, die nach dem heutigen Datum benannt ist, etwa `261220-mein-erster-beitrag.md`, mit ausgefülltem `datePublished`.
2. Schreiben Sie eine `description`: Sie ist der Anreißer des Beitrags in jeder Liste.
3. Vergeben Sie ein paar Schlagwörter, etwa `tags: [Reisen, Fotografie]`.
4. Setzen Sie `{{recentPosts}}` in eine eigene Zeile, wo immer die neuesten Beiträge hingehören, etwa auf Ihre Startseite.

## Mehr erfahren

- [Beiträge und Listen](/de/books/blyss/verfassen/seiten-und-beitraege/#beiträge-und-listen) in der Dokumentation
