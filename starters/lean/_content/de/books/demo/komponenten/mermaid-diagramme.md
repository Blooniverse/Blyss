---
title: Mermaid-Diagramme
description: Zeichnen Sie Flussdiagramme, Tortendiagramme und Zeitleisten mit Mermaid aus wenigen Zeilen Text, auf Wunsch mit Titel.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 6
translationKey: demo-components-mermaid
tags: [visualisierung, datenvisualisierung, komponenten, diagramme, mermaid]
---

Beschreiben Sie ein Diagramm in Worten, und die Seite zeichnet es: Mermaid macht aus wenigen Zeilen Text ein Flussdiagramm, ein Tortendiagramm oder eine Zeitleiste. Ändern Sie eine Zeile, und das Diagramm folgt, ganz ohne Zeichenprogramm.

## So sieht es aus

```mermaid
flowchart LR
  idea[Eine Idee] --> draft[Ein Entwurf]
  draft --> review{Fertig?}
  review -- ja --> publish[Veröffentlichen]
  review -- noch nicht --> draft
```

Die Direktive `{mermaid}` von Myst gibt einem Diagramm einen eigenen Titel und eigene Einstellungen, hier das Theme `forest`:

```{mermaid}
---
title: So verbringen wir einen Sonntag
theme: forest
---
pie
  "Ausschlafen" : 3
  "Ein Spaziergang am See" : 2
  "Kochen" : 2
  "Lesen" : 4
```

## Der Code

````markdown
```mermaid
flowchart LR
  idea[Eine Idee] --> draft[Ein Entwurf]
  draft --> review{Fertig?}
  review -- ja --> publish[Veröffentlichen]
  review -- noch nicht --> draft
```

```{mermaid}
---
title: So verbringen wir einen Sonntag
theme: forest
---
pie
  "Ausschlafen" : 3
  "Ein Spaziergang am See" : 2
  "Kochen" : 2
  "Lesen" : 4
```
````

## So geht's

- Schreiben Sie das Diagramm in einen Codeblock in der Sprache `mermaid`; die [Dokumentation von Mermaid](https://mermaid.js.org/) nennt alle Diagrammarten.
- Für einen eigenen Titel oder ein eigenes Theme verwenden Sie die Direktive `{mermaid}`. Setzen Sie `title` und `theme` zwischen zwei Zeilen `---` über den Code.
- Der Browser zeichnet ein Diagramm, sobald es in die Nähe des Fensters kommt; bis dahin und ohne Javascript ist der Code zu sehen.
- Mermaid kommt standardmäßig aus einem Content Delivery Network; Sie können die [Diagrammbibliotheken auch selbst hosten](/de/books/blyss/komponenten/#diagrammbibliotheken-selbst-hosten).

## Mehr erfahren

- [Diagramme in der Dokumentation](/de/books/blyss/verfassen/markdown-wuerze/#diagramme)
