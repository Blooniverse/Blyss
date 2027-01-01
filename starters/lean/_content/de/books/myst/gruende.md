---
title: Gute Gründe
description: Sechs Gründe, warum Blyss Myst folgt, von Texten, die ihr Werkzeug überdauern, bis zu den Ansprüchen der Wissenschaft.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: myst-reasons
tags: [myst, wissenschaft, wissenschaftliches schreiben]
---

Ein Static-Site-Generator käme gut mit einem eigenen Markdown-Dialekt aus. Viele tun das, und wer umzieht, merkt es: Was der Dialekt hinzugefügt hat, geht verloren. Blyss hat den anderen Weg gewählt, aus diesen Gründen.

## Texte, die ihr Werkzeug überdauern

Ein Text lebt oft länger als die Software, die ihn zeigt. Angenommen, mehrere Werkzeuge lesen die Sprache seiner Hinweisboxen, Abbildungen und Verweise. Dann ist ein Wechsel des Werkzeugs eine Frage der Einstellungen und kein Umschreiben. Das gilt in beide Richtungen: Ein Text aus Myst soll sich in Blyss zu Hause fühlen und einer aus Blyss in Myst.

Es heißt auch, dass niemand Blyss für immer vertrauen muss. Ein Werkzeug, das sich leicht verlassen lässt, wählt man leichter.

## Mehr als eine Website

Blyss erstellt Websites, sieht in ihnen aber nur eine von mehreren Verwendungen eines Textes. Die Markdown-Datei ist die Quelle, und sie sagt, was die Dinge *sind*: Dies ist eine Warnung, dies eine nummerierte Abbildung, und dieser Satz verweist auf jene Formel. Ein solcher *strukturierter Text* lässt sich immer wieder verwenden:

- **Eine Website**, in jeder Sprache und mit jedem Theme.
- **Ein Buch** in Jupyter Book, aus denselben Dateien.
- **KI-Agenten**, die denselben einfachen Text lesen und schreiben wie Menschen. Sie finden seine Struktur, ohne zu raten. Siehe [Agentisches Co-Authoring](/de/books/blyss/agentisches-co-authoring/).
- **Spätere Zwecke** – etwa Momentaufnahmen einer Seite, die eigenständig lesbar bleiben, oder Formate, die es noch nicht gibt.

Das geht über einen Static-Site-Generator hinaus: Blyss kümmert sich zuerst um den Text und gerade deshalb um die Website.

## Ein Standard statt eines Dialekts

Myst baut auf [Commonmark](https://commonmark.org/) auf, dem gemeinsamen Standard von Markdown. Es fügt ihm zwei Formen hinzu, Direktiven und Rollen, durch die alles Weitere hineinkommt. Dazu gibt es eine schriftliche [Spezifikation](https://mystmd.org/spec) mit Testfällen, und Änderungen daran werden öffentlich beraten. Die Spezifikation ist nach eigenen Angaben unfertig, und Teile davon können sich noch ändern. Doch eine gemeinsame Sprache, die noch wächst, dient den Schreibenden besser als eine private, die sonst niemand liest.

## Die Ansprüche der Wissenschaft

Myst stammt aus dem wissenschaftlichen und technischen Schreiben, das von einem Text mehr verlangt als die meisten Websites. Abbildungen und Formeln haben Nummern, die stimmen, auch wenn sich ihre Reihenfolge ändert. Verweise nennen ihr Ziel, sodass ein falscher auffällt. Bilder haben Alternativtexte, Verfassende haben Namen, und Formeln sind Formeln und keine Bilder.

Was einer Dissertation hilft, hilft auch einem Handbuch, einem Kurs und einem Blog. Blyss übernimmt diese Ansprüche und ist stellenweise strenger: Wo Myst für eine fehlende Nummer "??" zeigt, bleibt Blyss stehen. So fällt der Fehler auf, bevor ihn Lesende finden.

## Ideen aus der Forschung

Die Menschen hinter Myst und Jupyter Book forschen, lehren und veröffentlichen, was sie über das Veröffentlichen lernen. Ihre Arbeit begann mit einer Förderung der Sloan Foundation und gehört heute zum Project Jupyter. Neue Ideen werden dort früh erprobt. Ein Beispiel sind [Widgets](https://mystmd.org/guide/widgets), kleine interaktive Programme, die in einem Notebook ebenso laufen wie auf einer Seite. Blyss kann übernehmen, was sich bewährt hat, statt es ein zweites Mal zu erfinden.

## Weniger erfinden, weniger lernen

Jeder Name, den Blyss mit Myst teilt, muss nur einmal gelernt werden. Wer Myst kennt, kann sofort für Blyss schreiben; wer Blyss lernt, lernt Myst nebenbei. Dessen Dokumentation beantwortet auch Fragen zu Blyss, für Menschen und KI-Agenten gleichermaßen.

Das hält Blyss außerdem klein. Eine Frage wie "Wie soll die Option heißen?" ist schon beantwortet.

## Was Kompatibilität nicht heißt

- **Keine Abhängigkeit.** Blyss liest die Sprache mit seiner eigenen kleinen Engine und braucht keine Software von Myst. Der [Parser von Myst](/de/books/blyss/markdown-und-mehr/#mit-myst-parser-lesen) ist eine experimentelle Option.
- **Keine Nachahmung.** Blyss behält, was es ausmacht: gleichrangige Sprachen, Komponenten, Beiträge, Feeds sowie Seiten, die ohne Javascript funktionieren.
- **Kein blindes Folgen.** Wo eine Regel von Myst nicht zu einer Website passt, weicht Blyss ab und [sagt, warum](/de/books/myst/unterschiede/).
