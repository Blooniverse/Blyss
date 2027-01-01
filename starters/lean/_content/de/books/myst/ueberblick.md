---
title: Myst im Überblick
description: Was Myst und Jupyter Book 2 sind, woher sie kommen, welche Werkzeuge Myst lesen und wie sie sich zu Blyss verhalten.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: myst-overview
tags: [myst, jupyter, wissenschaftliches schreiben]
---

## Was Myst ist

Myst (gesprochen wie das englische "mist" für Nebel) steht für Markedly Structured Text. Der Name meint drei Dinge:

- **Eine Sprache**: eine Obermenge von Commonmark. Sie fügt *Direktiven* hinzu (Blöcke wie eine Hinweisbox oder eine Abbildung) und *Rollen*, die dasselbe innerhalb einer Zeile tun. Siehe [Direktiven](/de/books/blyss/verfassen/markdown-wuerze/#direktiven).
- **Eine [Spezifikation](https://mystmd.org/spec)**: Sie beschreibt die Sprache und den *abstrakten Syntaxbaum* (AST), also die Struktur, die Programme aus einem Text lesen. Außerdem enthält sie Testfälle, an denen sich ein Programm prüfen lässt.
- **Eine Reihe von Werkzeugen**: Die *Myst Document Engine* (`mystmd`) liest solche Texte. Sie macht daraus Websites, PDF-Dateien, Word-Dokumente und mehr.

Ein kurzes Beispiel, das Blyss und Myst gleich lesen:

````markdown
:::{tip} Bevor Sie anfangen
:class: dropdown
Lesen Sie zuerst [](#abb-ringe).
:::

```{figure} /assets/img/blyss/gallery/rings.svg
:label: abb-ringe
:alt: Ringe in Orange und Blau

Die Ringe der Galerie.
```
````

## Was Jupyter Book 2 ist

[Jupyter Book](https://jupyterbook.org/) macht Bücher und Websites aus Texten und *Notebooks*. Notebooks sind Dokumente, die Text, Code und die Ergebnisse dieses Codes enthalten. Version 2 ist ein Neuanfang: Sie baut auf der Myst Document Engine auf und ist deren fertige Zusammenstellung für Bücher. Nach eigenen Angaben tun beide dasselbe, und nur der Name des Befehls ist ein anderer.

Drei Namen werden leicht verwechselt:

| Name | Was es ist |
| --- | --- |
| Jupyter Notebook | ein Programm, um Notebooks zu schreiben und auszuführen |
| Jupyter Book 1 | die ältere Version, aufgebaut auf Sphinx, dem Dokumentationswerkzeug der Python-Welt |
| Jupyter Book 2 | die aktuelle Version, aufgebaut auf Myst |

## Woher sie kommen

| Jahr | Was geschah |
| --- | --- |
| 2018 | Jupyter Book beginnt als Sammlung von Skripten für Lehrbücher. |
| 2020 | Jupyter Book wird auf Sphinx neu aufgebaut, und Myst entsteht, um Markdown die Fähigkeiten von Sphinx zu geben. Eine Förderung der Sloan Foundation bezahlt die Arbeit. |
| 2022 | Die Spezifikation von Myst beginnt, ebenso die Document Engine, eine gemeinsame Arbeit des Teams Executable Books mit Curvenote und 2i2c. |
| 2024 | Jupyter Book wird mit der Myst Document Engine ein Teil des Project Jupyter. |
| 2025 | Jupyter Book 2.0.0 erscheint im November. |

Die Quellen sind die [Geschichte von Myst](https://mystmd.org/guide/background), die [Geschichte von Jupyter Book](https://jupyterbook.org/community/history) und seine [Versionen](https://pypi.org/project/jupyter-book/#history).

## Was Myst leitet

Die Gemeinschaft hat ihre [Grundsätze](https://mystmd.org/guide/guiding-principles) aufgeschrieben. Einige davon könnten die von Blyss sein:

- Eine wiederverwendbare Quelle, aus der jedes Format entsteht.
- Links und Angaben zu einem Text haben einen eigenen Wert.
- Erweiterungspunkte statt Speziallösungen.
- Eine Gemeinschaft leitet das Projekt, kein einzelnes Unternehmen.

Einer gehört nicht dazu: Für Myst ist das Rechnen gleichrangig mit dem Text, mit Code, der im Dokument läuft. Das überlässt Blyss Jupyter Book.

## Wer Myst noch liest

- **[Sphinx](https://myst-parser.readthedocs.io/en/latest/)**, durch eine Erweiterung: der älteste Weg, verbreitet in der Dokumentation von Python-Projekten.
- **[Jupyterlab](https://github.com/jupyter-book/jupyterlab-myst)**, die Werkbank für Notebooks, durch eine Erweiterung.
- **[Die Sandbox](https://mystmd.org/sandbox)** von Myst, um die Sprache im Browser auszuprobieren.
- **Blyss**, für den Teil, den [Myst in Tabellen](/de/books/myst/tabellen/) aufführt.

## Welches Werkzeug wofür

| Sie möchten | Blyss | Jupyter Book 2 |
| --- | --- | --- |
| eine Website mit Seiten, Beiträgen und Büchern veröffentlichen | ja | Bücher und Artikel |
| in mehreren Sprachen schreiben, mit verlinkten Übersetzungen | ja, sein Kern | nicht eingebaut |
| Code ausführen und seine Ergebnisse zeigen | nein | ja, sein Kern |
| Quellen zitieren und auflisten | ja, in einem Stil | ja, auch allein mit einem Digital Object Identifier (DOI) |
| PDF-Dateien und Word-Dokumente erzeugen | nein | ja |
| Lesenden interaktive Widgets bieten | ja | ja, auch mit Code, der läuft |
| einfache Dateien veröffentlichen, die im Browser kein Framework brauchen | ja | die Seiten sind eine Anwendung in React |
| jede Vorlage selbst ändern | ja, in einfachem HTML | Themes in React |

Die beiden schließen einander nicht aus: Dasselbe Markdown kann heute eine Website mit Blyss sein und morgen ein Buch mit Jupyter Book. Wie das geht, zeigt [Zu Myst und zurück](/de/books/myst/zu-myst-und-zurueck/).
