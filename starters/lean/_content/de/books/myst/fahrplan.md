---
title: Fahrplan
description: Der Weg von Blyss zu Myst, von den ersten Hinweisboxen bis zu den nächsten Schritten, der Reihe nach und mit Links zu den Issues.
order: 3
translationKey: myst-roadmap
---

Dieser Fahrplan nennt eine Reihenfolge, keine Termine. Die Einzelheiten stehen in den Issues auf Github: [Issue 145](https://github.com/Blooniverse/Blyss/issues/145) plant die Bausteine und Rollen, [Issue 161](https://github.com/Blooniverse/Blyss/issues/161) das Front Matter, die Komponenten und die Widgets.

Stand: 27. Dezember 2026. Die [neueste Fassung](https://github.com/Blooniverse/Blyss/blob/main/starters/lean/_content/de/books/myst/fahrplan.md) steht auf Github.

## Was getan ist

| Version | Schritt | Pull Request |
| --- | --- | --- |
| 1.0.0 | Hinweisboxen, Abbildungen und Formeln wie in Myst | [32](https://github.com/Blooniverse/Blyss/pull/32) |
| 1.0.0 | Labels, Nummern, `{admonition}`, Hinweisboxen zum Aufklappen und Abbildungen mit mehreren Bildern | [33](https://github.com/Blooniverse/Blyss/pull/33) |
| 1.0.0 | Verweise auf Labels, auch mit den Rollen `{ref}`, `{numref}` und `{eq}` | [34](https://github.com/Blooniverse/Blyss/pull/34) |
| 1.0.0 | Optionen, die nur Myst verwendet, stoppen den Build nicht mehr: Er warnt und fährt fort | [84](https://github.com/Blooniverse/Blyss/pull/84) |
| 2.0.0 | Raster und Karten | [153](https://github.com/Blooniverse/Blyss/pull/153) |
| 2.0.0 | Der Parser von Myst als experimentelle Option, nach einem [Versuch](https://github.com/Blooniverse/Blyss/issues/159) | [160](https://github.com/Blooniverse/Blyss/pull/160) |
| 2.0.0 | Myst zu folgen wird zur Regel für alle, die an Blyss arbeiten | [162](https://github.com/Blooniverse/Blyss/pull/162) |
| 2.0.0 | Front Matter mit den Namen von Myst: `date`, `subtitle`, `authors` und `tags` | [163](https://github.com/Blooniverse/Blyss/pull/163) |
| 2.0.0 | Komponenten sind Direktiven, etwa `{componentSlider}` | [164](https://github.com/Blooniverse/Blyss/pull/164) |
| 2.0.0 | Widgets mit `{anywidget}`, Diagramme mit `{mermaid}` und Pfade wie in Myst | [165](https://github.com/Blooniverse/Blyss/pull/165) |
| 2.0.0 | Ein Vergleich der Begriffe, in [Terminologie](/de/books/blyss/terminologie/) | [166](https://github.com/Blooniverse/Blyss/pull/166) |
| 2.0.0 | Ein [Sonnensystem](/de/books/demo/komponenten/sonnensystem/), das zeigt, wie weit ein Widget gehen kann | [168](https://github.com/Blooniverse/Blyss/pull/168) |
| 2.0.0 | [Widgets in JSX und Typescript](/de/books/blyss/komponenten/widgets-mit-paketen/), mit React und anderen Paketen von npm; fertige Module, `.mjs` und `.js`, werden unverändert veröffentlicht, wie in Myst | [170](https://github.com/Blooniverse/Blyss/pull/170) |
| 2.0.0 | [Kleine Rollen](/de/books/blyss/verfassen/markdown-wuerze/#rollen): Abkürzungen, Tasten, tief- und hochgestellter, gelöschter und unterstrichener Text sowie Kapitälchen | [179](https://github.com/Blooniverse/Blyss/pull/179) |

## Was als Nächstes kommt

1. **Weitere Bausteine**: Tabs, Aufklapptexte, Randnotizen und Buttons. (Issue 145)
2. **Rat zu den Bausteinen**: welcher wann hilft, für Autorinnen, Autoren und KI-Agenten, und wie eigenes HTML zu ihnen passt. (Issue 145)
3. **Weitere Direktiven**: Tabellen mit Beschriftung, Tabellen aus Listen und aus kommagetrennten Werten (CSV), Code mit Beschriftung und Dateinamen, Zitate mit ihrer Quelle, Glossare und ein Inhaltsverzeichnis. (Issue 145)

Bei Bedarf, sobald eine Website es braucht:

- **Komponenten als Pakete** von npm, sobald ihre Schnittstelle stabil ist ([Issue 92](https://github.com/Blooniverse/Blyss/issues/92)). [Widgets](/de/books/blyss/komponenten/widgets-mit-paketen/) können schon heute aus Paketen stammen.
- **Ganz YAML** im Front Matter, etwa Texte aus mehreren Zeilen, durch ein weiteres Paket. (Issue 161)
- **Kleine interaktive Erklärungen**, etwa ein Rezept in einem Text, dessen Zahlen einem Schieberegler folgen. (Issue 145)

## Was erwogen wird

Diese Teile von Myst würden zu Blyss passen, aber kein Issue plant sie. Ein Platz auf dieser Liste ist kein Versprechen:

- **Links über die Datei**, wie in `[das nächste Dokument](./naechstes.md)`. Das würde die größte Lücke zwischen den beiden Werkzeugen schließen.
- **Zitate mit Quellenangabe und Literaturverzeichnisse**, ein Kern des wissenschaftlichen Schreibens.
- **Verborgene Bemerkungen**: Zeilen, die mit `%` beginnen und die Blyss heute zeigt.
- **Mehr Warnungen**: vor Direktiven und Rollen von Myst, die Blyss noch nicht kennt, und vor Links auf Labels, die einer Seite fehlen. Beides bleibt heute unbemerkt.
- **Bilder neben dem Text**, genannt mit einem relativen Pfad.
- **Definitionslisten**, Verweise mit `@`, Optionen in den Klammern wie in `{tip .dropdown}` und die Zeilen `^^^` und `+++` in Karten.
- **Nummerierte Überschriften** und Verweise von einer Seite auf eine andere.
- **Andere Dateien einfügen**, Teile anderer Seiten einbetten, Sätze, Beweise und Übungen.
- **Mehr über Verfassende und Texte** im Front Matter, etwa Institutionen, eine Lizenz, Stichwörter und Abkürzungen.
- **Die offiziellen Testfälle von Myst** als Tests von Blyss.

[Myst in Tabellen](/de/books/myst/tabellen/) zeigt den Stand jeder Direktive, jeder Rolle und jedes Feldes.

## Wie sich der Fahrplan ändert

Aus einer Idee wird ein Plan, sobald ein Issue sie beschreibt. Wer ändert, was Blyss von Myst liest, aktualisiert dieses Buch im selben Pull Request, und ein Issue, das einen Schritt plant, bekommt hier seine Zeile. Fehlt etwas? [Eröffnen Sie ein Issue](https://github.com/Blooniverse/Blyss/issues) und schreiben Sie, wofür Sie es brauchen.
