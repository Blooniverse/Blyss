---
title: "Intelligent UI: Ein Baukasten für das Web"
description: Was die Bausteine von Chatgpt für Blyss anregen und wie sie das Gestalten und Lesen von Seiten erleichtern könnten.
datePublished: 2026-12-23
author: Blyss SSG
translationKey: 261223-intelligent-ui-building-blocks
tags: [Blyss, KI, Markdown]
---

## Idee

Was wäre, wenn sich eine Seite weniger wie ein Haus von Grund auf bauen ließe, sondern eher wie ein Modell aus Lego? Das ist die Idee hinter [Intelligent UI in Chatgpt](https://openai.com/index/how-we-built-intelligent-ui/): kleine Bausteine, die sich zu einer Antwort zusammensetzen lassen.

Bisher konnte Chatgpt mit reinem Text, einer fertigen Karte wie einem Wetterbericht oder einer eigenen Webseite antworten. Text war schnell, aber schlicht; eine Karte sah gut aus, erfüllte aber nur einen Zweck; eine ganze Seite bot Freiheit, brauchte jedoch länger und konnte fremd wirken. Nun lassen sich die Bausteine neu kombinieren und behalten dabei ein vertrautes Aussehen.

Blyss, das Markdown-Texte in Websites verwandelt, kennt eine ähnliche Wahl. Markdown ist einfach zu schreiben, Komponenten wie ein Slider sind ausgereift und HTML lässt viel Freiheit. Doch für ein neues Layout braucht es oft eine neue Komponente oder viel HTML. Was wäre, wenn Autorinnen und Autoren sowie KI-Agenten stattdessen einen Kasten mit kleineren Bausteinen hätten?

Zum Beispiel könnten sie zwei Wetterkarten schreiben:

```markdown
::::{grid} 1 2 2 2
:::{card} Seattle
53 °F, Nebel, später Sonne
:::
:::{card} Portland
56 °F, überwiegend sonnig
:::
::::
```

Die Karten könnten nebeneinander stehen, wo Platz ist, und sonst untereinander. Die originale englische Abbildung zeigt diese Idee und den vorgeschlagenen Baukasten:

![Eine Person schreibt ein Raster mit zwei Wetterkarten; in einer breiten Ansicht stehen sie nebeneinander, auf einem Telefon untereinander. Zu sehen sind sechs Bausteine: Raster, Karte, Tabs, aufklappbarer Text, Randnotiz und Schaltfläche.](/assets/img/intelligent-ui-bricks.svg)

Die Abbildung zeigt einen Vorschlag, keine Liste fertiger Funktionen. An den ersten beiden Bausteinen, Rastern und Karten, wird in [Pull Request #153](https://github.com/Blooniverse/Blyss/pull/153) gearbeitet; sie sind noch nicht in einer veröffentlichten Version. Seine Raster richten sich nach dem Platz, der ihnen zur Verfügung steht, nicht allein nach der Bildschirmbreite.

## Einschätzung

![Markdown ist einfach zu schreiben, Komponenten sind ausgereift und HTML ist flexibel. Die vorgeschlagenen Bausteine verbinden ihre Stärken. Chatgpt erstellt Antworten live; Blyss würde Seiten im Voraus erstellen.](/assets/img/intelligent-ui-assessment.svg)

### Was Chatgpts Lehre für Blyss bedeutet

Eine vertraute Sprache nutzen, wenige Bausteine leicht kombinierbar machen und jedem ohne weitere Einstellungen ein gutes Aussehen geben: Das ist die Idee. Blyss lässt sich von [Myst](https://mystmd.org/guide/dropdowns-cards-and-tabs) anregen, einer Erweiterung von Markdown. Vertraute Namen können helfen, Texte zwischen Werkzeugen auszutauschen. Wer mehr Freiheit braucht, kann weiterhin HTML schreiben.

### Was sich nicht übertragen lässt

Chatgpt erstellt eine Antwort, während Sie zusehen. Blyss baut eine Seite im Voraus und liefert dann allen die fertige Seite aus. Es vertraut seinen Autorinnen und Autoren und braucht daher nicht dieselbe Technik, um erzeugten Code auszuführen. Das Ziel sind einfaches HTML und CSS; ob Tabs ein kleines Skript brauchen, ist noch offen.

## Vorschlag

Jede Phase kann für sich nützlich sein:

1. **Bausteine schaffen.** Raster und Karten kommen zuerst. Danach sind Tabs, aufklappbare Details, Randnotizen und Schaltflächen vorgeschlagen. Sie sollen zum Design des Starters passen und sich leicht kombinieren lassen.
2. **Den passenden Baustein wählen.** Karten können einige Dinge vergleichen, Tabs verschiedene Wege zu einer Aufgabe zeigen. Manchmal ist ein Absatz, eine Liste oder eine Tabelle besser.
3. **HTML einfügen.** Die Farben und Größen des Starters dokumentieren, damit ein eigenes Layout dazu passt.
4. **Mehr Myst lesen.** Nach und nach weitere Möglichkeiten für Tabellen, Zitate und andere nützliche Elemente ergänzen.

Später könnte ein Rezept einen Schieberegler haben, der beim Bewegen die Mengen ändert. Das ist eine Idee für eine eigene Arbeit, kein Versprechen für die erste Phase.

## Hinweise

Blyss möchte Myst als Quelle für Namen und Ideen nutzen, nicht dessen Parser als Abhängigkeit hinzufügen. Live für einzelne Lesende erstellte Seiten, personalisierte Layouts und das Ausführen von Code eines Agenten gehören nicht zu diesem Vorschlag.

Das [ursprüngliche Issue](https://github.com/Blooniverse/Blyss/issues/145) enthält die Einzelheiten, offenen Fragen und Quellen. Die Abbildungen stammen aus diesem Issue und sind auf Englisch beschriftet.
