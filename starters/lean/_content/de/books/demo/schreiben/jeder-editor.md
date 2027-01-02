---
title: Jeder Editor, den Sie mögen
description: Ihre Website besteht aus einfachen Markdown-Dateien in Ordnern, darum schreiben Sie mit dem Editor, den Sie schon kennen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-02
order: 11
translationKey: demo-writing-editors
tags: [schreiben, markdown, editoren, local-first]
---

Kein Spezialprogramm zum Lernen, keine Datenbank zum Anmelden: Jede Seite, jeder Beitrag und jedes Dokument einer Blyss-Website ist eine einfache Markdown-Datei in einem Ordner. Sie schreiben also mit dem Editor, der Ihnen gefällt. Und Ihre Texte bleiben Ihre, auch in vielen Jahren noch in jedem Editor lesbar.

## So sieht es aus

```{image} /assets/img/blyss/books/demo/writing/any-editor.svg
:alt: Ein Ordner mit Textdateien, geöffnet in drei verschiedenen Editoren
:width: 60%
:align: center
```

Dieses Dokument ist die Datei `_content/de/books/demo/schreiben/jeder-editor.md`. Öffnen Sie sie in einem einfachen Texteditor, einem Code-Editor oder einer Markdown-App: Sie sehen denselben Text. Markdown-Apps wie [Marktext](https://marktext.me) und [Obsidian](https://obsidian.md) öffnen solche Dateien direkt; in Obsidian kann der Ordner `_content/` Ihr Vault sein.

Was Blyss zu Markdown hinzufügt (etwa Hinweisboxen und Komponentenblöcke), ist ebenfalls reiner Text: Ein Editor, der es nicht kennt, zeigt es als Text oder als Code; nichts geht verloren.

## Der Code

Der Inhalt einer Website ist ein Baum aus Ordnern, einer je Sprache und Art von Text:

````text
_content/
├── en/
│   ├── pages/    about.md, privacy.md …
│   ├── posts/    261219-one-apostrophe-six-shells.md …
│   └── books/    blyss/, demo/
└── de/
    ├── pages/    about.md, datenschutz.md …
    ├── posts/    261219-ein-apostroph-sechs-shells.md …
    └── books/    blyss/, demo/
````

## So geht's

1. Öffnen Sie den Ordner Ihrer Website, oder nur `_content/`, in Ihrem Editor.
2. Bearbeiten und speichern Sie; läuft die [Live-Vorschau](/de/books/demo/schreiben/live-vorschau/), zeigt Ihr Browser die Änderung.
3. Verwalten Sie Ihre Website mit Git, um jede Änderung nachzuverfolgen und an mehreren Rechnern oder mit anderen daran zu arbeiten.
4. Lieber im Browser bearbeiten? Content-Management-Systeme für Markdown-Dateien in einem Git-Repository kommen auch mit diesen Dateien zurecht. Zwei Beispiele sind [Decap CMS](https://decapcms.org/) und [Tina](https://tina.io/). Ein solches System richten Sie selbst ein, denn Blyss bringt keine Konfiguration dafür mit.
5. Schreiben Sie mit Marktext? Geben Sie seinem Fenster das Aussehen des Starters:
   - Öffnen Sie in Marktext die Einstellungen, dann "Darstellung". Schalten Sie "Systemdarstellung folgen" aus und wählen Sie das Theme "Light".
   - Kopieren Sie den Inhalt von `_authoring/desktop/marktext-theme/blyss-editor.css` in das Feld, das sich dort unter "Benutzerdefiniertes CSS" öffnet.
6. Exportieren Sie Texte mit Marktext? Sein [Export-Theme](https://marktext.me/docs/export-themes) "Blyss" gibt den HTML- und PDF-Dateien dasselbe Aussehen. Es ist eine eigene Datei, die nicht in das Feld "Benutzerdefiniertes CSS" gehört:
   - Kopieren Sie `_authoring/desktop/marktext-theme/blyss.css` Ihrer Website nach `themes/export/` in den Ordner, in dem Marktext seine Daten ablegt. Legen Sie den Ordner an, falls er fehlt. Marktext legt seine Daten unter Linux in `~/.config/marktext` ab, unter Macos in `~/Library/Application Support/marktext` und unter Windows in `%APPDATA%\marktext`.
   - Starten Sie Marktext neu und exportieren Sie einen Text. Wählen Sie "Blyss" im Export-Dialog auf dem Reiter "Design": Die Themes der Einstellungen führen es nicht auf.
   - Ändern Sie die Farben am Anfang beider Dateien, wenn Ihre Website eigene hat. Marktext zeigt die Direktiven von Blyss als Code oder Text.

## Mehr erfahren

- [Markdown und mehr](/de/books/blyss/markdown-und-mehr/) in der Dokumentation, was Blyss in einer Markdown-Datei liest
- [Aufbau](/de/books/blyss/installation/#aufbau), die Ordner einer Website
