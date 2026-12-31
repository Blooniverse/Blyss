---
title: Terminologie
description: Die Begriffe von Blyss im Vergleich mit Plugins, Erweiterungen, Modulen, Widgets, Blöcken und Inseln anderswo.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 0
translationKey: blyss-terminology
tags: [blyss, komponenten, myst, jupyter, widgets, drupal, wordpress]
---

Viele Programme verwenden dieselben Wörter für Verschiedenes. Dieses Dokument fasst zuerst die Begriffe von Blyss zusammen. Dann vergleicht es sie mit denen von Myst, Jupyter Book, Drupal, Wordpress und Astro. Es behandelt auch Wörter, die Blyss selbst nicht verwendet.

## Die Begriffe von Blyss

| Begriff | Bedeutung | Mehr dazu |
| --- | --- | --- |
| *Seite* | eine Markdown-Datei in `pages/` | [Seiten und Beiträge](/de/books/blyss/verfassen/seiten-und-beitraege/) |
| *Beitrag* | eine datierte Markdown-Datei in `posts/` | [Seiten und Beiträge](/de/books/blyss/verfassen/seiten-und-beitraege/) |
| *Dokument* | eine Markdown-Datei in einem Buch, wie diese hier | [Dokumente](/de/books/blyss/verfassen/buecher/dokumente/) |
| *Buch* | ein Verzeichnis von Dokumenten mit eigener Navigation | [Bücher](/de/books/blyss/verfassen/buecher/) |
| *Front Matter* | die Felder am Anfang einer Markdown-Datei, etwa `title` | [Front Matter](/de/books/blyss/markdown-und-mehr/#front-matter) |
| *Fragment* | ein Text, den eine Vorlage zeigt, etwa `footer.md` auf jeder Seite | [Fragmente](/de/books/blyss/verfassen/seiten-und-beitraege/#fragmente-und-komponenten) |
| *Bereich* | der Hero oder das Overlay | [Hero und Overlay](/de/books/blyss/vorlagen/#hero-und-overlay) |
| *Direktive* | ein Teil eines Textes, der seine Art in geschweiften Klammern nennt (etwa `{note}`) | [Direktiven](/de/books/blyss/verfassen/markdown-wuerze/#direktiven) |
| *Komponente* | eine native Markdown-Komponente von Blyss, ein wiederverwendbares Element in `components/`: eine Vorlage und bei Bedarf ein Stylesheet, ein Skript und eine Datendatei | [Komponenten](/de/books/blyss/komponenten/) |
| *Block* | eine Direktive, die eine Komponente zeigt, etwa `{componentSlider}` | [Blöcke pro Verwendung](/de/books/blyss/komponenten/#blöcke-pro-verwendung) |
| *Datendatei* | das Javascript, das eine Komponente beim Erstellen der Website vorbereitet | [Vorlagen und Daten der Komponenten](/de/books/blyss/komponenten/#vorlagen-und-daten-der-komponenten) |
| *Widget* | ein kleines interaktives Programm, das `{anywidget}` zeigt | [Widgets](/de/books/blyss/komponenten/#widgets) |
| *Vorlage* | eine HTML-Datei mit Platzhaltern für die Inhalte | [Vorlagen](/de/books/blyss/vorlagen/#vorlagen) |
| *Theme* | das Aussehen einer Website: ihre Vorlagen, Stylesheets, Schriften, Bilder und Komponenten | [Eigenes Theme](/de/books/blyss/vorlagen/#eigenes-theme) |
| *Starter* | die vollständige Website, die `blyss init` kopiert | [Installation und Einstieg](/de/books/blyss/installation/) |
| *Engine* | Blyss selbst, ohne eine Website | [Blyss entwickeln](/de/books/blyss/entwicklung/) |

## Erweiterung, Plugin, Modul und Widget

Diese Wörter überschneiden sich, und jedes Programm grenzt sie anders voneinander ab:

| Begriff | Übliche Bedeutung | In Blyss |
| --- | --- | --- |
| Erweiterung | alles, was ein Programm ergänzt: das allgemeinste dieser Wörter. Sphinx (auf dem Jupyter Book 1 aufbaut) nennt so, was in Myst ein Plugin ist. | kein eigener Begriff |
| Plugin, auch Plug-in | eine Erweiterung, die ein Programm über eine feste Schnittstelle lädt; das Programm selbst bleibt dabei unverändert | eine Komponente: Sie zeigt etwas und kann Direktiven hinzufügen, aber nicht ändern, wie Blyss Markdown liest oder Seiten erstellt |
| Modul | ein Teil mit einer eigenen Aufgabe: In Javascript ist es eine Datei, die etwas exportiert; in Drupal ein Paket, das fast alles ändern kann. | nur die Bedeutung in Javascript: Jedes Widget ist ein Modul |
| Widget | ein kleines Element einer Seite, oft ein interaktives | ein interaktives Modul, das `{anywidget}` zeigt |
| Webkomponente | ein eigenes HTML-Element, das ein Skript definiert | die Bauweise der interaktiven Komponenten des Starters |
| Paket | was ein Paketmanager wie npm installiert | Blyss selbst; Komponenten und Widgets sind Dateien der Website |

Die Komponenten einer Website sind also ihre Plugins: Blyss findet sie in `components/`, und Sie können sie von einer Website in eine andere kopieren. Nur eine tiefere Änderung betrifft die Engine, die so klein bleibt. Was Sie brauchen, hängt davon ab, was Sie hinzufügen möchten:

- **Eine Box, eine Abbildung oder ein Raster in einem Text**: Verwenden Sie eine [Direktive](/de/books/blyss/verfassen/markdown-wuerze/#direktiven).
- **Ein Element mit Einstellungen, das mehrere Seiten zeigen**: Schreiben Sie eine [Komponente](/de/books/blyss/komponenten/#vorlagen-und-daten-der-komponenten).
- **Ein kleines interaktives Programm, das auch Myst zeigen kann**: Schreiben Sie ein [Widget](/de/books/blyss/komponenten/#ein-widget-schreiben).
- **Ein anderes Aussehen**: Ändern Sie das [Theme](/de/books/blyss/vorlagen/#eigenes-theme).
- **Eine andere Art, Markdown zu lesen oder Seiten zu erstellen**: Das erfordert eine [Änderung an der Engine](/de/books/blyss/entwicklung/).

## Umstieg von Myst oder Jupyter Book

Blyss folgt [Myst](https://mystmd.org/), ebenso Jupyter Book 2, das darauf aufbaut. Die meisten Begriffe bedeuten deshalb dasselbe; mehr dazu im [Myst-Kompass](/de/books/myst/):

| Myst | Blyss |
| --- | --- |
| Projekt | Website |
| `myst.yml` | `blyss.config.js` |
| Seite | Seite, Beitrag oder Dokument |
| Inhaltsverzeichnis, `toc` | die Navigation eines Buchs, die `order` im Front Matter ordnet |
| Direktive, Rolle | dasselbe, aber Blyss kennt nur [einige davon](/de/books/blyss/markdown-und-mehr/#myst) |
| Plugin, das Direktiven hinzufügt | Komponente, deren Datendatei weitere `directives` nennen kann |
| Plugin, das Rollen hinzufügt oder Texte umwandelt | keins |
| Widget, `{anywidget}` | dasselbe |
| Theme oder Template, zwei Wörter für eine Sache | zwei Dinge: Eine Vorlage ist eine Datei, ein Theme alles, was das Aussehen ausmacht |

## Umstieg von Drupal

Ein Modul von Drupal kann fast alles, deshalb hat es keine einzelne Entsprechung:

| Drupal | Blyss |
| --- | --- |
| Modul, das etwas zeigt, etwa einen Schieberegler | Komponente |
| Modul, das im Browser interaktiv ist | Widget oder eine Komponente mit Skript |
| Modul, das ändert, wie Seiten entstehen | keins: Das erfordert eine Änderung an der Engine |
| Modul des Kerns, etwa das für Menüs | eingebaut, sofern Blyss die Funktion hat |
| Plugin: ein austauschbarer Teil eines Moduls, etwa eine Art von Block | keins; eine Komponente kommt am nächsten |
| Theme | Theme |
| Region: jeder Bereich des Themes, der Blöcke enthält, etwa eine Seitenleiste | nur der Hero und das Overlay; jeder andere Bereich ist ein Platzhalter in einer Vorlage |
| Block: Inhalt, der in einer Region platziert wird | eine Komponente in einem Text; ein Text für viele Seiten ist ein Fragment |
| Node | Seite, Beitrag oder Dokument |
| Taxonomiebegriff | Schlagwort |
| Feld-Widget: die Eingabe für ein Feld in einem Bearbeitungsformular | keins: Autorinnen und Autoren bearbeiten Markdown-Dateien |

## Umstieg von Wordpress

| Wordpress | Blyss |
| --- | --- |
| Plugin | Komponente, Widget oder keins, wie bei einem Modul von Drupal |
| Theme | Theme |
| Block: jeder Teil eines Textes oder des Layouts, etwa ein Absatz oder eine Galerie | Markdown, eine Direktive oder eine Komponente |
| Shortcode, etwa `[gallery]` | Block, etwa `{componentGallery}` |
| Widget: ein Teil einer Seitenleiste oder einer Fußzeile, etwa die neuesten Kommentare | Fragment oder eine Komponente in einer Vorlage |
| Seite, Beitrag, Schlagwort | dasselbe |

## Umstieg von Astro

Astro nennt seine Architektur *Inseln*: Eine Seite ist statisches HTML, und nur einige ihrer Teile laden Javascript. Diese Teile sind die Inseln; jede lädt ihr Javascript für sich. Die Seiten von Blyss funktionieren ebenso, aber Blyss hat kein Wort dafür:

| Astro | Blyss |
| --- | --- |
| Astro-Komponente, die zu HTML wird | Komponente ohne Skript |
| Client-Insel: eine interaktive Komponente, etwa eine in React | Widget oder eine Komponente mit Skript |
| HTML einer Insel, bevor ihr Skript läuft | das der Vorlage einer Komponente; ein Widget beginnt leer, wie mit `client:only` |
| `client:visible`, das eine Insel lädt, sobald sie sichtbar ist | so lädt jedes Widget, kurz bevor es sichtbar ist |
| `client:load`, `client:idle`, `client:media` | keine |
| Server-Insel, `server:defer` | keine: Eine fertige Website besteht nur aus Dateien, ohne ein Programm auf dem Server |
| Adapter für einen Host | keiner: Blyss schreibt die [Dateien der Hosts](/de/books/blyss/bereitstellung/) selbst |
