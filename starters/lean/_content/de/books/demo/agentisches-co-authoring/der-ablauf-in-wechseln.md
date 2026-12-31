---
title: Der Ablauf in Wechseln
description: "Vom Briefing zum veröffentlichten Beitrag: Mensch und KI-Agent wechseln sich ab, mit Prüfung und Vorschau vor jedem Merge."
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-agentic-workflow
tags: [co-authoring, ki, vorschau]
---

Die Arbeit mit einem KI-Agenten bleibt entspannt, wenn jeder Schritt seinen Platz hat: Sie geben die Richtung vor, und der Agent macht seinen Vorschlag in einem eigenen Branch. Nichts erreicht Ihre Website, bevor Sie es gesehen haben.

## So sieht es aus

```{figure} /assets/img/blyss/books/demo/agentic/turns-cycle.svg
:alt: Fünf runde Symbole in einer Reihe, durch Pfeile verbunden. Es sind ein Dokument, eine Person, ein Roboter mit Häkchen, ein Browserfenster mit einem Auge und zwei Zweige, die sich vereinen. Ein gestrichelter Pfeil führt vom Fenster zurück zum Roboter.
:width: 80%
:align: center

Ein Briefing, der Wechsel des Menschen, der geprüfte Wechsel des Agenten, die Durchsicht in der Vorschau und der Merge – mit einem Weg zurück für Änderungen.
```

Derselbe Ablauf in Worten:

```mermaid
flowchart LR
  brief[Briefing] --> human[Erster Wechsel des Menschen]
  human --> agent[Wechsel des Agenten in einem Branch]
  agent --> check{"npx blyss check --json"}
  check -- ok --> review[Durchsicht in der Vorschau]
  check -- Fehler --> agent
  review -- Änderungen --> agent
  review -- fertig --> merge[Entwurf freigeben und zusammenführen]
```

## Der Code

````markdown
```{figure} /assets/img/blyss/books/demo/agentic/turns-cycle.svg
:alt: Fünf runde Symbole in einer Reihe, durch Pfeile verbunden. …
:width: 80%
:align: center

Ein Briefing, der Wechsel des Menschen, der geprüfte Wechsel des Agenten, die Durchsicht in der Vorschau und der Merge – mit einem Weg zurück für Änderungen.
```

```mermaid
flowchart LR
  brief[Briefing] --> human[Erster Wechsel des Menschen]
  human --> agent[Wechsel des Agenten in einem Branch]
  agent --> check{"npx blyss check --json"}
  check -- ok --> review[Durchsicht in der Vorschau]
  check -- Fehler --> agent
  review -- Änderungen --> agent
  review -- fertig --> merge[Entwurf freigeben und zusammenführen]
```
````

## So geht's

1. Schreiben Sie ein Briefing, oder beginnen Sie einen Beitrag mit `npx blyss new post --lang de "Ein Titel"` und schreiben Sie den ersten Wechsel mit `:by: human`. Der neue Beitrag ist ein Entwurf.
2. Lassen Sie den Agenten in einem eigenen Git-Branch seinen Wechsel mit `:by: agent` anfügen, `npx blyss check --json` ausführen und einen Pull Request öffnen.
3. Prüfen Sie die Änderungen und die Vorschau von `npm run dev`, die Entwürfe zeigt. Antworten Sie dann in einem eigenen Wechsel oder bitten Sie um Änderungen.
4. Ist der Text fertig, entfernen Sie `draft: true` und führen Sie den Pull Request zusammen. Die Seite zeigt dann bei jedem Wechsel, wer ihn verfasst hat.

## Mehr erfahren

- [Der Ablauf in Wechseln](/de/books/blyss/agentisches-co-authoring/#der-ablauf-in-wechseln) in der Dokumentation
- [Entwürfe](/de/books/blyss/verfassen/seiten-und-beitraege/#entwürfe), die nicht auf die veröffentlichte Website gelangen
