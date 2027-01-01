---
title: "Intelligent UI: Ein Baukasten für das Web"
description: Was die Bausteine von Chatgpt für Blyss anregen, welche Sie schon heute nutzen können und warum alles mit Myst begann.
date: 2026-12-23
dateModified: 2026-12-27
authors:
  - name: Blooniverse
    by: organization
translationKey: 261223-intelligent-ui-building-blocks
tags: [blyss, ki, markdown]
---

Was wäre, wenn eine Seite weniger wie ein Haus von Grund auf entstünde und mehr wie ein Modell aus Lego? Das ist die Idee hinter [Intelligent UI in Chatgpt](https://openai.com/index/how-we-built-intelligent-ui/): kleine Bausteine, die sich zu einer Antwort zusammensetzen lassen.

Dieser Beitrag beschrieb zunächst einen Plan. Inzwischen gehören das Fundament und die ersten Bausteine zu Blyss 2.0.0, und Sie können sie weiter unten in Aktion sehen.

## Idee

Bisher konnte Chatgpt mit reinem Text, einer fertigen Karte wie einem Wetterbericht oder einer eigenen Webseite antworten. Text war schnell, aber schlicht; eine Karte sah gut aus, erfüllte aber nur einen Zweck. Eine ganze Seite bot Freiheit, brauchte jedoch länger und konnte fremd wirken. Nun lassen sich die Bausteine neu kombinieren und behalten dabei ein vertrautes Aussehen.

Blyss verwandelt Markdown-Texte in Websites und kennt eine ähnliche Wahl. Markdown ist einfach zu schreiben, Komponenten wie ein Slider sind ausgereift und HTML lässt viel Freiheit. Doch für ein neues Layout braucht es oft eine neue Komponente oder viel HTML. Ein Kasten mit kleineren Bausteinen schließt diese Lücke, für Autorinnen und Autoren ebenso wie für KI-Agenten.

![Eine Person schreibt ein Raster mit zwei Wetterkarten; in einer breiten Ansicht stehen sie nebeneinander, auf einem Telefon untereinander. Zu sehen sind sechs Bausteine: Raster, Karte, Tabs, Aufklapptext, Randnotiz und Schaltfläche.](/assets/img/blyss/posts/2026/intelligent-ui-bricks.svg)

Die englisch beschriftete Abbildung zeigt den ganzen Baukasten. Raster und Karten sind fertig; Tabs, Aufklapptexte, Randnotizen und Schaltflächen sind noch geplant.

## Zuerst eine gemeinsame Sprache

Bausteine nützen nur, wenn Menschen und KI-Agenten wissen, wie man sie schreibt. Blyss erfindet deshalb so wenig Eigenes wie möglich: Es folgt [Myst](https://mystmd.org/), einer Erweiterung von Markdown für wissenschaftliche und technische Texte. Auch Jupyter Book 2 baut darauf auf.

Das brauchte einige Vorbereitung, und alles Weitere beruht darauf:

- **Die wichtigsten Angaben am Anfang eines Textes**, etwa Datum und Verfassende, heißen wie in Myst.
- **Komponenten** werden wie die Bausteine von Myst geschrieben und funktionieren auch in Listen, Rastern und Karten.
- **Widgets**, kleine interaktive Programme, nutzen denselben Baustein wie in Myst: `{anywidget}`.

So lassen sich Texte leichter zwischen Blyss, Myst und Jupyter Book austauschen. [Der Myst-Kompass](/de/books/myst/) zeigt, wie weit das heute reicht und wo es endet.

## Was Sie heute schon nutzen können

### Raster und Karten

Zwei Karten, die zwei Städte vergleichen, brauchen nur wenige Zeilen:

```markdown
::::{grid} 1 2 2 2
:::{card} Seattle
12 °C, Nebel, später Sonne
:::
:::{card} Portland
13 °C, überwiegend sonnig
:::
::::
```

So sehen sie aus, ganz ohne weitere Einstellungen:

::::{grid} 1 2 2 2
:::{card} Seattle
12 °C, Nebel, später Sonne
:::
:::{card} Portland
13 °C, überwiegend sonnig
:::
::::

Die Karten stehen nebeneinander, wo Platz ist, und sonst untereinander. [Raster und Karten](/de/books/blyss/verfassen/markdown-wuerze/#raster-und-karten) erklärt die Zahlen und Optionen.

### Widgets: Bausteine, die reagieren

Raster und Karten ordnen einen Text an. Mit `{anywidget}` kann eine Seite auch auf ihre Leserinnen und Leser reagieren. Ein Beispiel aus dem Artikel über Chatgpt ist ein Rezept, das sich der Zahl der Bagels anpasst. Probieren Sie es mit Pfannkuchen aus und ändern Sie die Zahl der Portionen:

```{anywidget} /widgets/blyss/recipe/recipe.mjs
:css: /widgets/blyss/recipe/recipe.css

{
  "title": "Pfannkuchen",
  "label": "Portionen",
  "servings": 4,
  "ingredients": [
    { "name": "Mehl", "amount": 250, "unit": "g" },
    { "name": "Milch", "amount": 0.5, "unit": "l" },
    { "name": "Eier", "amount": 3 },
    { "name": "eine Prise Salz" }
  ]
}
```

Der Text nennt das Programm und enthält das Rezept; [Widgets](/de/books/demo/widgets/) zeigt den Code. Ein Widget kann so klein sein wie dieses oder so groß wie ein [Sonnensystem](/de/books/demo/widgets/sonnensystem/). Wer entwickelt, kann Widgets [mit Paketen wie React](/de/books/blyss/komponenten/widgets-mit-paketen/) bauen.

## Was Blyss anders macht

![Markdown ist einfach zu schreiben, Komponenten sind ausgereift und HTML ist flexibel. Die vorgeschlagenen Bausteine verbinden ihre Stärken. Chatgpt erstellt Antworten live; Blyss würde Seiten im Voraus erstellen.](/assets/img/blyss/posts/2026/intelligent-ui-assessment.svg)

Chatgpt erstellt eine Antwort, während Sie zusehen. Blyss baut eine Seite im Voraus und liefert dann allen die fertige Seite aus. Raster und Karten sind deshalb einfaches HTML und CSS, ohne Skript. Ein Widget braucht sein Programm. Dieses lädt nur auf Seiten, die das Widget zeigen.

Live für einzelne Lesende erstellte Seiten und personalisierte Layouts gehören nicht zum Plan. Das gilt auch für das Ausführen von Code, den ein Agent für einen einzelnen Besuch schreibt.

## Was als Nächstes kommt

1. **Mehr Bausteine**: Tabs, Aufklapptexte, Randnotizen und Schaltflächen. Ob Tabs ein kleines Skript brauchen, ist noch offen.
2. **Rat bei der Auswahl**: Karten können einige Dinge vergleichen, Tabs verschiedene Wege zu einer Aufgabe zeigen. Manchmal ist ein Absatz, eine Liste oder eine Tabelle besser.
3. **HTML, das dazu passt**: eine Beschreibung der Farben und Größen des Starters, damit ein eigenes Layout sich einfügt.
4. **Mehr von Myst**: nach und nach weitere Möglichkeiten für Tabellen, Zitate und andere nützliche Elemente.

Eine Idee bleibt für später: Zahlen innerhalb eines Satzes, die einem Schieberegler folgen, ohne Programm der Autorin oder des Autors.

Der [Fahrplan](/de/books/myst/fahrplan/) zeigt den aktuellen Stand; das [Issue auf Github](https://github.com/Blooniverse/Blyss/issues/145) enthält die Einzelheiten, offenen Fragen und Quellen. Die Abbildungen stammen aus diesem Issue.
