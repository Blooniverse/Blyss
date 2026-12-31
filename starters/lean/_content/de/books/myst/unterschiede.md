---
title: Unterschiede und Grenzen
description: Wo Blyss bewusst von Myst abweicht und warum, was es auslässt und wann Jupyter Book die bessere Wahl ist.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 7
translationKey: myst-differences
tags: [myst, markdown, jupyter]
---

Blyss folgt Myst, wo immer es kann. Dieses Dokument nennt die Ausnahmen, damit Sie kein Unterschied überrascht.

## Bewusste Unterschiede

| Gegenstand | Myst | Blyss | Grund |
| --- | --- | --- | --- |
| Ein Verweis ohne Text auf ein fehlendes Label | warnt und fährt fort | stoppt den Build | er würde nichts zeigen |
| Ein Verweis auf eine fehlende Nummer | zeigt "??" | stoppt den Build | der Fehler fällt auf, bevor ihn Lesende finden |
| Eine Quellenangabe ohne Quelle | warnt und fährt fort | stoppt den Build | dem Text würde seine Quelle fehlen |
| Die Liste der Quellen | folgt auf die Fußnoten | steht vor den Fußnoten | so ordnet es der Stil der American Psychological Association (APA), dem die Liste folgt |
| Ein Digital Object Identifier (DOI), der in keiner `.bib`-Datei steht | wird bei doi.org nachgeschlagen | stoppt den Build | der Build holt nichts von anderen Servern |
| Eine unbekannte Option einer Direktive | warnt | stoppt den Build, außer wenn Myst die Option kennt | sie ist höchstwahrscheinlich ein Tippfehler |
| Die Verfassenden des Projekts | haben jede Seite ohne eigene Angabe verfasst | gehören nur zu den Texten, die sie nennen | für die übrigen Texte steht der Publisher der Website ein |
| Eine Person nur mit unbekannter `id` | die `id` wird zum Namen | stoppt den Build | sie ist höchstwahrscheinlich ein Tippfehler |
| Eine Open Researcher and Contributor ID (ORCID) mit Tippfehler | wird angenommen, wenn die Form stimmt | stoppt den Build | sie könnte jemand anderen bezeichnen |
| Eine unbekannte Lizenz | führt zu einer Warnung | stoppt den Build | die strukturierten Daten brauchen eine URL |
| Dollarzeichen in Preisen | `$5 und $10` wird zur Formel | es bleibt ein Text | Preise sind auf Websites häufiger als solche Formeln |
| Daten eines Widgets | JSON oder JSON5 | JSON | JSON5 bräuchte ein weiteres Paket |
| Ein Widget einer anderen Website | wird vom Build kopiert | wird vom Browser der Besuchenden geladen | der Build holt nichts von anderen Servern |
| Quellen von Widgets, etwa JSX | werden nicht gelesen | werden zu Modulen | niemand soll für ein Widget ein zweites Werkzeug brauchen |
| Was ein Widget erhält | `model` und `el` | auch `signal`, `host` und ein vollständiges `model` | die [Spezifikation von anywidget](/de/books/blyss/komponenten/#worauf-sich-ein-widget-verlassen-kann) verlangt sie |
| Pfade, die mit `/` beginnen | der Ordner des Projekts | auch `static/` | so funktioniert jeder Link einer Website von Blyss |
| Theme und Vorlage | zwei Wörter für eine Sache | zwei Dinge | ein [Theme](/de/books/blyss/vorlagen/#eigenes-theme) ist alles, was das Aussehen ausmacht, eine Vorlage eine Datei |

Manches ist gar keine Frage von Myst. Sprachen, Übersetzungen, Beiträge, Schlagwörter und Feeds gehören zu einer Website; Blyss ordnet sie auf seine eigene Weise.

## Grenzen

Diese Regeln entscheiden, was Blyss übernimmt:

- **Die Sprache, nicht die Software.** Blyss hat drei Abhängigkeiten, von denen keine eigene hat. Der Parser von Myst allein bringt rund 60 Pakete mit. Er bleibt eine [experimentelle Option](/de/books/blyss/markdown-und-mehr/#mit-myst-parser-lesen).
- **Text, nicht Rechnen.** Blyss führt keinen Code eines Textes aus: weder beim Erstellen einer Website noch im Browser der Besuchenden – außer für Komponenten und Widgets.
- **Das Web, nicht der Druck.** PDF-Dateien, Word-Dokumente und LaTeX sind die Sache von Myst.
- **Einfache Seiten.** Was Blyss veröffentlicht, ist HTML, das sich ohne Javascript lesen lässt.
- **Ein Schritt nach dem anderen.** Jeder Teil von Myst, den Blyss liest, braucht Tests und ein passendes Aussehen. Dazu kommen Dokumente in jeder Sprache des Starters.

## Wann Jupyter Book die bessere Wahl ist

Nehmen Sie Jupyter Book oder Myst selbst, wenn Ihre Arbeit eines davon braucht:

- Code, der läuft und seine Ergebnisse zeigt.
- Quellenangaben in weiteren Stilen oder allein aus einem DOI.
- Einen Artikel für eine Zeitschrift oder ein Buch für den Druck.
- Sätze, Beweise und Übungen mit eigenen Nummern.

Ihre Texte müssen sich nicht für immer entscheiden: siehe [Zu Myst und zurück](/de/books/myst/zu-myst-und-zurueck/).
