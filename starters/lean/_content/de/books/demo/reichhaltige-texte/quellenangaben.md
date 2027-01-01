---
title: Quellenangaben
description: Quellen, mit einem kurzen Schlüssel genannt und unter dem Text aufgelistet, einheitlich und in beide Richtungen verlinkt.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 8
translationKey: demo-rich-texts-citations
tags: [markdown, wissenschaft, quellenangaben, wissenschaftliches schreiben]
---

Sagen Sie, woher ein Gedanke stammt, und überlassen Sie Blyss den Rest. Eine *Quellenangabe* nennt eine Quelle mit einem kurzen Schlüssel. Blyss schreibt an diese Stelle die Verfassenden und das Jahr und listet jede Quelle unter dem Text auf.

## So sieht es aus

{cite}`knuth1984` bat darum, ein Programm den Menschen zu erklären, statt nur den Computer anzuweisen. Wenige Zeilen können genügen, um eine ganze Sprache zu erschließen {cite:p}`{siehe}kernighan1988{Kap. 1}`. Heute erklären Widgets mit Dingen zum Anfassen {cite:p}`manz2024anywidget; knuth1984`.

## Der Code

````markdown
{cite}`knuth1984` bat darum, ein Programm den Menschen zu erklären, statt nur den Computer anzuweisen. Wenige Zeilen können genügen, um eine ganze Sprache zu erschließen {cite:p}`{siehe}kernighan1988{Kap. 1}`. Heute erklären Widgets mit Dingen zum Anfassen {cite:p}`manz2024anywidget; knuth1984`.
````

Die Quellen stehen in einer Datei mit der Endung `.bib` in `_content/bib/`, hier in `sources.bib`:

````bibtex
@article{knuth1984,
  author  = {Knuth, Donald E.},
  title   = {Literate Programming},
  journal = {The Computer Journal},
  volume  = {27},
  number  = {2},
  pages   = {97--111},
  year    = {1984},
  doi     = {10.1093/comjnl/27.2.97}
}
````

## So geht's

- Speichern Sie Ihre Quellen in einer `.bib`-Datei. Literaturverwaltungen wie Zotero schreiben eine, und viele Zeitschriften bieten neben jedem Artikel einen Eintrag an.
- Schreiben Sie `{cite}`, wo die Verfassenden zum Satz gehören, und `{cite:p}` für eine Quellenangabe in Klammern.
- Trennen Sie mehrere Quellen mit einem Semikolon. Setzen Sie Wörter vor und nach einem Schlüssel in geschweifte Klammern.
- Folgen Sie einer Quellenangabe zu ihrer Quelle und dem Pfeil dort zurück zum Text.

## Mehr erfahren

- [Quellenangaben in "Markdown-Würze"](/de/books/blyss/verfassen/markdown-wuerze/#quellenangaben)
