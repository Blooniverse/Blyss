---
title: Beiträge
description: Beiträge mit Datum für Neuigkeiten und Geschichten, und eine Liste der neuesten auf jeder Seite, die Sie wählen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-writing-posts
tags: [schreiben, front matter, storytelling]
---

Neuigkeiten, Versionshinweise, eine Geschichte aus Ihrer Woche: Ein *Beitrag* ist ein Text mit Datum. Blyss sortiert Ihre Beiträge danach und listet sie in einem Archiv auf. Die neuesten zeigt es überall dort, wo Sie sie haben möchten.

## So sieht es aus

Die Liste unten hat niemand von Hand getippt. Blyss füllt sie bei jedem Build mit den drei neuesten Beiträgen dieser Website, in der Sprache dieser Seite:

```{recentPosts}
```

Veröffentlichen Sie einen neuen Beitrag: Er rückt von selbst an die Spitze dieser Liste, des Archivs und seines Feeds.

## Der Code

Ein Beitrag ist eine Markdown-Datei in `_content/de/posts/`. Er hat das Front Matter einer Seite, und sein Datum ordnet ihn in die Listen ein:

````markdown
---
title: Ein Apostroph, sechs Shells
description: Ein Tag Arbeit an Blyss mit einem KI-Agenten – und ein Apostroph, den erst sechs echte Shells klärten.
date: 2026-12-19
translationKey: 261219-one-apostrophe-six-shells
tags: [blyss, ki]
---
````

Die Liste oben ist eine Direktive, die leer bleibt:

````markdown
```{recentPosts}
```
````

## So geht's

1. Führen Sie `npx blyss new post --lang de "Mein erster Beitrag"` aus: Es legt eine Datei an, etwa `261220-mein-erster-beitrag.md`. Sie ist nach dem heutigen Datum benannt, und ihr `date` ist schon ausgefüllt.
2. Schreiben Sie eine `description`: Sie ist der Anreißer des Beitrags in jeder Liste.
3. Vergeben Sie ein paar Schlagwörter, etwa `tags: [reisen, fotografie]`.
4. Setzen Sie die Direktive `{recentPosts}` (wie oben) überall dorthin, wo die neuesten Beiträge hingehören – etwa auf Ihre Startseite.

## Mehr erfahren

- [Beiträge und Listen](/de/books/blyss/verfassen/seiten-und-beitraege/#beiträge-und-listen) in der Dokumentation
