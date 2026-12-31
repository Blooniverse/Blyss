---
title: Github-Alerts
description: Hinweisboxen in der Schreibweise von Github, damit dasselbe Markdown auf Ihrer Website und in einem Repository gut aussieht.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-rich-texts-alerts
tags: [markdown, hinweisboxen, github]
---

Sie schreiben Hinweise schon für Github? Ein *Alert* von Github ist ein Zitat, das mit seiner Art in eckigen Klammern beginnt. Blyss zeigt es als Hinweisbox, sodass eine README-Datei und Ihre Website denselben Text teilen können.

## So sieht es aus

> [!NOTE]
> Die Bibliothek verleiht E-Books ebenso wie gedruckte Bücher.

> [!TIP]
> Reservieren Sie einen Titel online und holen Sie ihn innerhalb einer Woche ab.

> [!IMPORTANT]
> Bringen Sie zu jedem Besuch Ihren Bibliotheksausweis mit.

> [!WARNING]
> Eine verspätete Rückgabe kostet 20 Cent am Tag.

> [!CAUTION]
> Im Regen vergessene Bücher können nicht zurückgegeben werden.

## Der Code

````markdown
> [!NOTE]
> Die Bibliothek verleiht E-Books ebenso wie gedruckte Bücher.

> [!TIP]
> Reservieren Sie einen Titel online und holen Sie ihn innerhalb einer Woche ab.

> [!IMPORTANT]
> Bringen Sie zu jedem Besuch Ihren Bibliotheksausweis mit.

> [!WARNING]
> Eine verspätete Rückgabe kostet 20 Cent am Tag.

> [!CAUTION]
> Im Regen vergessene Bücher können nicht zurückgegeben werden.
````

## So geht's

- Beginnen Sie ein Zitat mit `>` und schreiben Sie in seine erste Zeile `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` oder `[!CAUTION]`.
- Beginnen Sie auch jede weitere Zeile mit `>`.
- Den Titel liefert die Art: Blyss schreibt ihn in der Sprache der Seite.
- Brauchen Sie einen eigenen Titel oder eine andere Art? Schreiben Sie stattdessen eine [Hinweisbox](/de/books/demo/reichhaltige-texte/hinweisboxen/).

## Mehr erfahren

- [Hinweisboxen in "Markdown-Würze"](/de/books/blyss/verfassen/markdown-wuerze/#hinweisboxen), mit den Alerts unter ihren Formen
