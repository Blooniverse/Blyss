---
title: Fußnoten
description: Randbemerkungen, Quellen und Details unter dem Text, automatisch nummeriert und in beide Richtungen verlinkt.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 9
translationKey: demo-rich-texts-footnotes
tags: [markdown, quellenangaben, wissenschaftliches schreiben]
---

Eine Fußnote hält eine Quelle oder eine Randbemerkung aus dem Weg, ohne sie zu verlieren. Blyss nummeriert Ihre Fußnoten und listet sie unter dem Text auf. Jede führt per Link zurück zu der Stelle, an der sie steht.

## So sieht es aus

Der Leuchtturm von Alexandria stand mehr als ein Jahrtausend lang[^pharos]. Sein Name, Pharos, bedeutet in mehreren Sprachen noch heute Leuchtturm[^namen], und sein Licht war weit draußen auf dem Meer zu sehen[^pharos].

[^pharos]: Antike Autoren beschreiben ihn; seine genaue Höhe ist unbekannt.
[^namen]: Etwa *phare* im Französischen und *faro* im Italienischen und Spanischen.

    Eine Fußnote kann einen zweiten Absatz haben, um vier Leerzeichen eingerückt.

## Der Code

````markdown
Der Leuchtturm von Alexandria stand mehr als ein Jahrtausend lang[^pharos]. Sein Name, Pharos, bedeutet in mehreren Sprachen noch heute Leuchtturm[^namen], und sein Licht war weit draußen auf dem Meer zu sehen[^pharos].

[^pharos]: Antike Autoren beschreiben ihn; seine genaue Höhe ist unbekannt.
[^namen]: Etwa *phare* im Französischen und *faro* im Italienischen und Spanischen.

    Eine Fußnote kann einen zweiten Absatz haben, um vier Leerzeichen eingerückt.
````

## So geht's

- Markieren Sie die Stelle mit einem Zirkumflex und einem Namen in eckigen Klammern, etwa `[^pharos]`.
- Schreiben Sie die Fußnote auf eine eigene Zeile irgendwo in der Datei: denselben Namen, einen Doppelpunkt, dann den Text.
- Wählen Sie einen beliebigen Namen ohne Leerzeichen: Blyss nummeriert die Fußnoten in der Reihenfolge ihrer ersten Verweise.
- Verweisen Sie so oft auf eine Fußnote, wie Sie möchten; jeder Verweis führt zu ihr, und sie führt zu jedem zurück.

## Mehr erfahren

- [Fußnoten in "Markdown-Würze"](/de/books/blyss/verfassen/markdown-wuerze/#fußnoten)
