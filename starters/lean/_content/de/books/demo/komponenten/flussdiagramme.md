---
title: Flussdiagramme
description: Zeichnen Sie Entscheidungen und Schritte als klassisches Flussdiagramm, aus einer kurzen Liste von Kästen und Pfeilen, mit flowchart.js.
order: 7
translationKey: demo-components-flowcharts
---

Machen Sie eine Entscheidung leicht nachvollziehbar: Zählen Sie die Kästen auf, dann die Pfeile dazwischen, und flowchart.js zeichnet ein klassisches Flussdiagramm mit Ja und Nein an den Abzweigungen.

## So sieht es aus

```{{componentFlowchart}}
---
title: Brauche ich einen Schirm?
lineWidth: 3
---
start=>start: Ich gehe aus dem Haus
clouds=>condition: Ist es bewölkt?
rain=>condition: Ist Regen angesagt?
umbrella=>operation: Den Schirm mitnehmen
go=>end: Los geht's

start->clouds
clouds(yes)->rain
clouds(no)->go
rain(yes)->umbrella->go
rain(no)->go
```

## Der Code

````markdown
```{{componentFlowchart}}
---
title: Brauche ich einen Schirm?
lineWidth: 3
---
start=>start: Ich gehe aus dem Haus
clouds=>condition: Ist es bewölkt?
rain=>condition: Ist Regen angesagt?
umbrella=>operation: Den Schirm mitnehmen
go=>end: Los geht's

start->clouds
clouds(yes)->rain
clouds(no)->go
rain(yes)->umbrella->go
rain(no)->go
```
````

## So geht's

- Schreiben Sie das Flussdiagramm in einen Codeblock in der Sprache `flowchart` oder `flow`.
- Benennen Sie zuerst jeden Kasten: `name=>start:`, `operation:`, `condition:` oder `end:`, gefolgt von seinem Text.
- Verbinden Sie dann die Kästen mit `->`; eine Bedingung verzweigt mit `(yes)` und `(no)`, die die Seite in ihrer Sprache beschriftet, hier mit "ja" und "nein".
- Nennen Sie den Block `{{componentFlowchart}}`, um einen eigenen `title` oder eine eigene `lineWidth` zu setzen, wie oben.
- flowchart.js kommt standardmäßig aus einem Content Delivery Network; Sie können die [Diagrammbibliotheken auch selbst hosten](/de/books/blyss/komponenten/#diagrammbibliotheken-selbst-hosten).

## Mehr erfahren

- [Flussdiagramme in der Dokumentation](/de/books/blyss/verfassen/markdown-wuerze/#flussdiagramme)
