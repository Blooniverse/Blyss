---
title: Unterschiede und Grenzen
description: Wo Blyss bewusst von Myst abweicht und warum, was es auslässt und wann Jupyter Book die bessere Wahl ist.
order: 7
translationKey: myst-differences
---

Blyss folgt Myst, wo immer es kann. Dieses Dokument nennt die Stellen, an denen es das nicht tut, damit Sie kein Unterschied überrascht.

## Bewusste Unterschiede

| Gegenstand | Myst | Blyss | Grund |
| --- | --- | --- | --- |
| Ein Verweis ohne Text auf ein fehlendes Label | warnt und fährt fort | stoppt den Build | er würde nichts zeigen |
| Ein Verweis auf eine fehlende Nummer | zeigt "??" | stoppt den Build | der Fehler fällt auf, bevor ihn Lesende finden |
| Eine unbekannte Option einer Direktive | warnt | stoppt den Build, außer wenn Myst die Option kennt | sie ist höchstwahrscheinlich ein Tippfehler |
| Dollarzeichen in Preisen | `$5 und $10` wird zur Formel | es bleibt ein Text | Preise sind auf Websites häufiger als solche Formeln |
| Daten eines Widgets | JSON oder JSON5 | JSON | JSON5 bräuchte ein weiteres Paket |
| Ein Widget einer anderen Website | wird vom Build kopiert | wird vom Browser der Besuchenden geladen | der Build holt nichts von anderen Servern |
| Quellen von Widgets, etwa JSX | werden nicht gelesen | werden zu Modulen | niemand soll für ein Widget ein zweites Werkzeug brauchen |
| Pfade, die mit `/` beginnen | der Ordner des Projekts | auch `static/` | so funktioniert jeder Link einer Website von Blyss |
| Theme und Vorlage | zwei Wörter für eine Sache | zwei Dinge | ein [Theme](/de/books/blyss/vorlagen/#eigenes-theme) ist alles, was das Aussehen ausmacht, eine Vorlage eine Datei |

Manches ist gar keine Frage von Myst. Sprachen, Übersetzungen, Beiträge, Schlagwörter und Feeds gehören zu einer Website, und Blyss ordnet sie auf seine eigene Weise.

## Grenzen

Diese Regeln entscheiden, was Blyss übernimmt:

- **Die Sprache, nicht die Software.** Blyss hat drei Abhängigkeiten, von denen keine eigene hat. Der Parser von Myst allein bringt rund 60 Pakete mit. Er bleibt eine [experimentelle Option](/de/books/blyss/markdown-und-mehr/#mit-myst-parser-lesen).
- **Text, nicht Rechnen.** Blyss führt keinen Code eines Textes aus, weder beim Erstellen einer Website noch im Browser der Besuchenden, mit Ausnahme von Komponenten und Widgets.
- **Das Web, nicht der Druck.** PDF-Dateien, Word-Dokumente und LaTeX sind die Sache von Myst.
- **Einfache Seiten.** Was Blyss veröffentlicht, ist HTML, das sich ohne Javascript lesen lässt.
- **Ein Schritt nach dem anderen.** Jeder Teil von Myst, den Blyss liest, braucht Tests, Dokumente in jeder Sprache des Starters und ein Aussehen, das passt.

## Wann Jupyter Book die bessere Wahl ist

Nehmen Sie Jupyter Book oder Myst selbst, wenn Ihre Arbeit eines davon braucht:

- Code, der läuft und seine Ergebnisse zeigt.
- Quellenangaben und ein Literaturverzeichnis.
- Einen Artikel für eine Zeitschrift oder ein Buch für den Druck.
- Sätze, Beweise und Übungen mit eigenen Nummern.

Ihre Texte müssen sich nicht für immer entscheiden: siehe [Zu Myst und zurück](/de/books/myst/zu-myst-und-zurueck/).
