---
title: Fehlende Übersetzungen finden
description: Ein Befehl nennt jede Seite, der noch eine Übersetzung fehlt, und den Befehl, der sie anlegt.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-languages-missing
tags: [sprachen, cli]
---

In einer mehrsprachigen Website verliert man leicht den Überblick, welche Seite noch auf ihre Übersetzung wartet. Blyss behält ihn für Sie: Eine einzige Prüfung nennt jede Lücke und sagt Ihnen, wie Sie sie schließen.

## So sieht es aus

Angenommen, Sie haben einen neuen Beitrag auf Deutsch geschrieben und noch nicht auf Englisch. `npx blyss check` erstellt die ganze Website im Speicher, schreibt nichts und meldet:

```text
Warning: _content/de/posts/261220-oeffnungszeiten-im-winter.md: Its translationKey "261220-winter-opening-hours" has no page in en: create the translation with the same translationKey, as in blyss new post --lang en --key 261220-winter-opening-hours "<title>".
Blyss checked 98 localized page(s): no problems, 1 warning(s).
```

Die Warnung nennt die Datei und die fehlende Sprache, dazu den Befehl zum Anlegen der Übersetzung. Dieser Befehl enthält schon den passenden `translationKey`; nur den Titel schreiben Sie selbst. Eine fehlende Übersetzung stoppt den Build nie. Bis sie da ist, zeigt die Seite im Sprachwechsler einfach nur ihre eigene Sprache.

## Der Code

Die Prüfung und der vorgeschlagene Befehl, mit englischem Titel:

```text
npx blyss check
npx blyss new post --lang en --key 261220-winter-opening-hours "Winter opening hours"
```

`blyss new` legt den englischen Beitrag als Entwurf mit gültigem Front Matter an. Schreiben Sie ihn und entfernen Sie dann die Zeile `draft: true`, um ihn zu veröffentlichen.

## So geht's

1. Führen Sie `npx blyss check` in Ihrer Website aus.
2. Kopieren Sie den Befehl einer Warnung und ersetzen Sie `<title>` durch den Titel in der anderen Sprache.
3. Schreiben Sie die neue Seite und entfernen Sie dann `draft: true`.
4. Prüfen Sie erneut, bis keine Übersetzung mehr fehlt. `npx blyss check --json` liefert denselben Bericht für ein Skript oder einen KI-Agenten. Der Bericht nennt auch alle `translationKey`-Werte und die Sprachen, die ihnen fehlen.

## Mehr erfahren

- [Befehle von Blyss](/de/books/blyss/installation/#befehle)
- [Übersetzungen](/de/books/blyss/verfassen/uebersetzungen/)
