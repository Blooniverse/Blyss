---
title: Ein neuer Text mit einem Befehl
description: Ein Befehl legt eine Seite, einen Beitrag oder ein Dokument als Entwurf an – mit einem Front Matter, das bereit zum Ausfüllen ist.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 9
translationKey: demo-writing-new
tags: [schreiben, cli, front matter]
---

Keine alten Dateien kopieren, keine vergessenen Felder: `npx blyss new` legt eine Seite, einen Beitrag oder ein Dokument für Sie an. Die Datei landet mit dem richtigen Namen im richtigen Ordner, samt einem Front Matter, das Blyss annimmt. Sie brauchen nur einen Titel.

## So sieht es aus

Eine Zeile im Terminal:

````text
$ npx blyss new post --lang de "Mein erster Beitrag"
Created _content/de/posts/261220-mein-erster-beitrag.md as a draft: remove its line draft: true to publish it.
````

Und die Datei, die dabei entsteht, bereit für Ihren Text:

````markdown
---
title: Mein erster Beitrag
description: ""
date: 2026-12-20
translationKey: 261220-mein-erster-beitrag
draft: true
---
````

Ein Beitrag trägt das heutige Datum im Namen. Ein neuer Text ist immer ein [Entwurf](/de/books/demo/schreiben/entwuerfe/). Eine Datei, die es schon gibt, ersetzt Blyss nie.

## Der Code

Der Befehl nimmt die Art des Texts (`page`, `post` oder `doc`), seinen Titel und ein paar Optionen entgegen:

````text
npx blyss new page --lang de "Kontakt"
npx blyss new post --lang de "Mein erster Beitrag" --slug erster-beitrag
npx blyss new doc --book handbuch --lang de "Erste Schritte"
npx blyss new post --lang de --key 261220-my-first-post "Mein erster Beitrag"
````

- `--lang` wählt eine andere Sprache als die Standardsprache; auf dieser Website ist das Englisch, darum steht hier überall `--lang de`.
- `--slug` legt den Namen der Datei und das Ende der Adresse fest.
- `--key` macht den neuen Text zur Übersetzung eines Texts in einer anderen Sprache, über dessen `translationKey`.
- `--book` legt ein Dokument in einem anderen Buch als dem ersten an; mit `--slug index` beginnt es ein neues Buch.

## So geht's

1. Öffnen Sie ein Terminal im Ordner Ihrer Website.
2. Führen Sie `npx blyss new` mit der Art und dem Titel aus.
3. Öffnen Sie die genannte Datei und schreiben Sie eine `description` und den Text.
4. Entfernen Sie `draft: true`, sobald der Text fertig ist.

## Mehr erfahren

- [Befehle](/de/books/blyss/installation/#befehle) in der Dokumentation, mit jeder Option von `blyss new`
