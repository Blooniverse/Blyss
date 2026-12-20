---
title: Schlank mit Absicht
description: Drei Abhängigkeiten, ein kleiner Kern und eine Website, die Sie von vorn bis hinten lesen können.
order: 1
translationKey: demo-lean-by-design
---

## Weniger zu installieren, weniger zu aktualisieren

Blyss hängt von drei Paketen ab: marked für Markdown, highlight.js für Code und Temml für Formeln. Alles andere bringt Node.js mit. Weniger Abhängigkeiten heißt: eine schnellere Installation, weniger Sicherheitsupdates und weniger Überraschungen, wenn Sie nach einem Jahr zu einer Website zurückkehren.

## Nichts verborgen

Eine Blyss-Website besteht aus einfachen Dateien: Markdown in `_content/`, HTML-Vorlagen in `templates/`, Komponenten in `components/` und eine Konfigurationsdatei, `blyss.config.js`. Der Build macht daraus statisches HTML in `public/`, das jeder Webserver ausliefern kann. Keine Datenbank, kein Servercode, nichts, was nachts gepatcht werden muss.

:::{tip}
Lesen Sie `blyss.config.js` einmal von oben bis unten: Seine Kommentare erklären jede Einstellung, in der Reihenfolge, in der sie stehen.
:::

## Schnell gelernt

Wer Markdown kennt, kennt den Großteil von Blyss. Seine Ergänzungen, etwa Hinweisboxen, Abbildungen und Formeln, folgen den Direktiven von Myst, sodass ein Text für Blyss auch anderswo gut lesbar bleibt. Den Rest erklärt die [Blyss-Dokumentation](/de/books/blyss/).
