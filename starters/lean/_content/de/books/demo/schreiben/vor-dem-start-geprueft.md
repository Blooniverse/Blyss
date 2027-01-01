---
title: Geprüft, bevor es online geht
description: Ein Befehl prüft die ganze Website samt Entwürfen und nennt alle Probleme auf einmal, mit dem Weg zur Lösung.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 10
translationKey: demo-writing-check
tags: [schreiben, cli, local-first]
---

Bevor Sie veröffentlichen, lassen Sie Blyss noch einmal alles lesen. `npx blyss check` geht jede Seite, jeden Beitrag und jedes Dokument durch, auch die Entwürfe. Der Befehl schreibt nichts und sagt Ihnen klar, was wo zu beheben ist.

## So sieht es aus

Alles in Ordnung:

````text
$ npx blyss check
Blyss checked 63 localized page(s), including 1 draft(s): no problems.
````

Ein Beitrag, dessen Datum noch keines ist:

````text
$ npx blyss check
Cannot build _content/de/posts/261220-mein-erster-beitrag.md: its date "nächsten Freitag" is not a date.
Write a date as 2026-11-10, or with its time as 2026-11-10T09:30:00+01:00.

Blyss found 1 problem(s).
````

Es meldet alle fehlerhaften Dateien auf einmal, nicht nur die erste. Über Fehler hinaus warnt es vor dem, was dem Inhalt noch fehlt (etwa einer Übersetzung):

````text
Warning: _content/de/posts/261220-mein-erster-beitrag.md: Its translationKey "261220-mein-erster-beitrag" has no page in en: create the translation with the same translationKey, as in blyss new post --lang en --key 261220-mein-erster-beitrag "<title>".
````

Die Meldungen von Blyss sind englisch, aber eindeutig: Jede nennt die Datei und (wo es hilft) den Befehl, der das Problem löst.

## Der Code

`--json` gibt denselben Bericht für ein Skript oder einen KI-Agenten aus. Ein Auszug:

````json
{
  "ok": true,
  "errors": [],
  "warnings": [
    {
      "file": "_content/de/posts/261220-mein-erster-beitrag.md",
      "message": "Its translationKey \"261220-mein-erster-beitrag\" has no page in en: …"
    }
  ],
  "pages": 63,
  "drafts": ["_content/de/posts/261220-mein-erster-beitrag.md"]
}
````

`ok` ist `false`, sobald ein Problem den Build stoppen würde. Der Befehl endet dann mit dem Exit-Code 1, der auch ein Skript oder eine automatische Veröffentlichung anhält.

## So geht's

1. Führen Sie `npx blyss check` oder `npm run check` im Ordner Ihrer Website aus.
2. Beheben Sie jedes genannte Problem in der genannten Datei.
3. Lesen Sie die Warnungen, etwa zu einer fehlenden Übersetzung oder einer überzähligen `#`-Überschrift unter dem Titel. Die letzte Zeile zählt die Entwürfe, die noch nicht veröffentlicht sind.
4. Wiederholen Sie die Prüfung, bis sie keine Probleme mehr meldet; dann folgt `npm run build`.

## Mehr erfahren

- [Befehle](/de/books/blyss/installation/#befehle) in der Dokumentation, mit allem, was `blyss check` meldet
- [Vor der Veröffentlichung](/de/books/blyss/bereitstellung/#vor-der-veröffentlichung), die letzten Schritte vor dem Start
