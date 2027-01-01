---
title: Fahrplan
description: Der Weg von Blyss zu Myst, von den ersten Hinweisboxen bis zu den nächsten Schritten, der Reihe nach und mit Links zu den Issues.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 3
translationKey: myst-roadmap
tags: [myst, markdown]
---

Dieser Fahrplan nennt eine Reihenfolge, keine Termine. Die Einzelheiten stehen in den Issues auf Github: [Issue 145](https://github.com/Blooniverse/Blyss/issues/145) plant die Bausteine und Rollen, [Issue 161](https://github.com/Blooniverse/Blyss/issues/161) das Front Matter, die Komponenten und die Widgets. [Issue 209](https://github.com/Blooniverse/Blyss/issues/209) plant mehr strukturierte Daten, mit weiteren Feldern im Front Matter.

Stand: 1. Januar 2027. Die [neueste Fassung](https://github.com/Blooniverse/Blyss/blob/main/starters/lean/_content/de/books/myst/fahrplan.md) steht auf Github.

## Was getan ist

### Blyss 1.0.0

<div class="timeline">

- Hinweisboxen, Abbildungen und Formeln wie in Myst ([#32](https://github.com/Blooniverse/Blyss/pull/32))
- Labels, Nummern, `{admonition}`, Hinweisboxen zum Aufklappen und Abbildungen mit mehreren Bildern ([#33](https://github.com/Blooniverse/Blyss/pull/33))
- Verweise auf Labels, auch mit den Rollen `{ref}`, `{numref}` und `{eq}` ([#34](https://github.com/Blooniverse/Blyss/pull/34))
- Optionen, die nur Myst verwendet, stoppen den Build nicht mehr: Er warnt und fährt fort ([#84](https://github.com/Blooniverse/Blyss/pull/84))

</div>

### Blyss 2.0.0

<div class="timeline">

- Raster und Karten ([#153](https://github.com/Blooniverse/Blyss/pull/153))
- Der Parser von Myst als experimentelle Option, nach einem [Versuch](https://github.com/Blooniverse/Blyss/issues/159) ([#160](https://github.com/Blooniverse/Blyss/pull/160))
- Myst zu folgen wird zur Regel für alle, die an Blyss arbeiten ([#162](https://github.com/Blooniverse/Blyss/pull/162))
- Front Matter mit den Namen von Myst: `date`, `subtitle`, `authors` und `tags` ([#163](https://github.com/Blooniverse/Blyss/pull/163))
- Komponenten sind Direktiven, etwa `{componentSlider}` ([#164](https://github.com/Blooniverse/Blyss/pull/164))
- Widgets mit `{anywidget}`, Diagramme mit `{mermaid}` und Pfade wie in Myst ([#165](https://github.com/Blooniverse/Blyss/pull/165))
- Ein Vergleich der Begriffe, in [Terminologie](/de/books/blyss/terminologie/) ([#166](https://github.com/Blooniverse/Blyss/pull/166))
- Ein [Sonnensystem](/de/books/demo/widgets/sonnensystem/), das zeigt, wie weit ein Widget gehen kann ([#168](https://github.com/Blooniverse/Blyss/pull/168))
- [Widgets in JSX und Typescript](/de/books/blyss/komponenten/widgets-mit-paketen/), mit React und anderen Paketen von npm; fertige Module, `.mjs` und `.js`, werden unverändert veröffentlicht, wie in Myst ([#170](https://github.com/Blooniverse/Blyss/pull/170))
- [Kleine Rollen](/de/books/blyss/verfassen/markdown-wuerze/#rollen): Abkürzungen, Tasten, tief- und hochgestellter, gelöschter und unterstrichener Text sowie Kapitälchen ([#179](https://github.com/Blooniverse/Blyss/pull/179))
- [Quellenangaben](/de/books/blyss/verfassen/markdown-wuerze/#quellenangaben) mit `{cite}`, `{cite:p}` und `{cite:t}`, aus `.bib`-Dateien ([#186](https://github.com/Blooniverse/Blyss/pull/186))
- [Mehr über Verfassende und Texte](/de/books/blyss/verfassen/seiten-und-beitraege/#verfassende-lizenz-und-bild) im Front Matter: Verfassende mit Feldern wie `orcid` und `affiliations`; dazu eine Lizenz und ein Bild für die strukturierten Daten ([#215](https://github.com/Blooniverse/Blyss/pull/215))
- [Ein Front Matter](/de/books/blyss/verfassen/seiten-und-beitraege/#front-matter-und-urls) für Seiten, Beiträge und Dokumente: Untertitel, Daten, Verfassende und Schlagwörter wirken bei allen gleich ([#218](https://github.com/Blooniverse/Blyss/pull/218))
- [Eigene Aussagen](/de/books/blyss/verfassen/seiten-und-beitraege/#eigene-aussagen) in den strukturierten Daten, mit dem Feld `statements`, einem Zusatz von Blyss ([#223](https://github.com/Blooniverse/Blyss/pull/223))
- [Die Herkunft](/de/books/blyss/agentisches-co-authoring/#herkunft-für-programme) der Wechsel von Menschen und KI-Agenten in den strukturierten Daten, ein Zusatz von Blyss ([#224](https://github.com/Blooniverse/Blyss/pull/224))
- [Organisationen und KI-Agenten als Verfasser](/de/books/blyss/verfassen/seiten-und-beitraege/#verfassende), mit `by`, ein Zusatz von Blyss ([#229](https://github.com/Blooniverse/Blyss/pull/229))
- [Worauf sich ein Widget verlassen kann](/de/books/blyss/komponenten/#worauf-sich-ein-widget-verlassen-kann): der unterstützte Teil der Spezifikation von anywidget, erprobt mit denselben Widgets in Blyss und in Myst ([#227](https://github.com/Blooniverse/Blyss/pull/227))
- [Ein Theme für Myst](/de/books/myst/zu-myst-und-zurueck/#mit-dem-aussehen-ihrer-website) und Jupyter Book 2 im Starter, experimentell: Es zeigt die Texte einer Website in ihrem eigenen Aussehen ([#PRNUM](https://github.com/Blooniverse/Blyss/pull/PRNUM))

</div>

## Was als Nächstes kommt

<div class="timeline">

1. **Weitere Bausteine**: Tabs, Aufklapptexte, Randnotizen und Buttons. (Issue 145)
2. **Rat zu den Bausteinen**: welcher wann hilft, für Autorinnen, Autoren und KI-Agenten, und wie eigenes HTML zu ihnen passt. (Issue 145)
3. **Weitere Direktiven**: Tabellen mit Beschriftung, Tabellen aus Listen und aus kommagetrennten Werten (CSV), Code mit Beschriftung und Dateinamen, Zitate mit ihrer Quelle, Glossare und ein Inhaltsverzeichnis. (Issue 145)

</div>

Bei Bedarf, sobald eine Website es braucht:

- **Ein Quellenverzeichnis** mit `{bibliography}`: die Liste der Quellen an einem selbst gewählten Platz oder eine Liste für ein ganzes Buch. ([Issue 188](https://github.com/Blooniverse/Blyss/issues/188))
- **Komponenten als Pakete** von npm, sobald ihre Schnittstelle stabil ist ([Issue 92](https://github.com/Blooniverse/Blyss/issues/92)). [Widgets](/de/books/blyss/komponenten/widgets-mit-paketen/) können schon heute aus Paketen stammen.
- **Ganz YAML** im Front Matter (etwa Texte aus mehreren Zeilen), durch ein weiteres Paket. (Issue 161)
- **Kleine interaktive Erklärungen** – etwa ein Rezept in einem Text, dessen Zahlen einem Schieberegler folgen. (Issue 145)

## Was erwogen wird

Diese Teile von Myst würden zu Blyss passen, aber kein Issue plant sie. Ein Platz auf dieser Liste ist kein Versprechen:

- **Links über die Datei**, wie in `[das nächste Dokument](./naechstes.md)`. Das würde die größte Lücke zwischen den beiden Werkzeugen schließen.
- **Weitere Formen von Quellenangaben**, etwa nur das Jahr mit `{cite:year}`.
- **Verborgene Bemerkungen**: Zeilen, die mit `%` beginnen und die Blyss heute zeigt.
- **Mehr Warnungen**: vor Direktiven und Rollen von Myst, die Blyss noch nicht kennt. Auch Links auf Labels, die einer Seite fehlen, könnten eine Warnung auslösen. Beides bleibt heute unbemerkt.
- **Bilder neben dem Text**, genannt mit einem relativen Pfad.
- **Definitionslisten**, Verweise mit `@`, Optionen in den Klammern wie in `{tip .dropdown}` und die Zeilen `^^^` und `+++` in Karten.
- **Widgets, die andere Widgets verwenden**, wie die Spezifikation von anywidget sie beschreibt. Myst kann ein Widget einer Seite noch nicht benennen, [erwägt dafür aber dessen Label](https://github.com/jupyter-book/mystmd/issues/2961).
- **Nummerierte Überschriften** und Verweise von einer Seite auf eine andere.
- **Andere Dateien einfügen**, Teile anderer Seiten einbetten, Sätze, Beweise und Übungen.
- **Weitere Felder** im Front Matter, etwa Stichwörter, Abkürzungen und eine Kurzfassung.
- **Die offiziellen Testfälle von Myst** als Tests von Blyss.

[Myst in Tabellen](/de/books/myst/tabellen/) zeigt den Stand jeder Direktive, jeder Rolle und jedes Feldes.

## Wie sich der Fahrplan ändert

Aus einer Idee wird ein Plan, sobald ein Issue sie beschreibt. Wer ändert, was Blyss von Myst liest, aktualisiert dieses Buch im selben Pull Request. Ein Issue, das einen Schritt plant, bekommt hier seine Zeile. Fehlt etwas? [Eröffnen Sie ein Issue](https://github.com/Blooniverse/Blyss/issues) und schreiben Sie, wofür Sie es brauchen.
