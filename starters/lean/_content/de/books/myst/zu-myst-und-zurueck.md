---
title: Zu Myst und zurück
description: Ein Buch von Blyss in Myst oder Jupyter Book öffnen, Texte von Myst zu Blyss bringen und Markdown schreiben, das zu beiden passt.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-02
order: 6
translationKey: myst-to-and-back
tags: [myst, markdown, jupyter, front matter]
---

Die Wege unten wurden mit `mystmd` 1.15.0 und Jupyter Book 2.2.0 am Starter ausprobiert, dessen Demo-Buch beide Werkzeuge erstellen.

## Ein Buch von Blyss in Myst öffnen

Ihre Website bleibt, wie sie ist: Myst braucht eine Datei und einen Link daneben.

1. Legen Sie im Ordner der Website `myst.yml` an. Die Datei nennt das Buch, hier das deutsche Demo-Buch:

   ```yaml
   version: 1
   project:
     title: Demo-Buch
     toc:
       - file: _content/de/books/demo/index.md
       - pattern: _content/de/books/demo/**/*.md
   site:
     template: book-theme
   ```

2. Lassen Sie Myst die Bilder finden, unter Linux und Macos:

   ```bash
   ln -s static/assets assets
   ```

3. Starten Sie Myst und öffnen Sie die Adresse, die es anzeigt:

   ```bash
   npx mystmd start
   ```

   Wer Jupyter Book installiert hat, verwendet stattdessen `jupyter book start`.

4. Halten Sie die Ausgabe von Myst aus Git heraus: Fügen Sie `.gitignore` die Zeile `_build/` hinzu.

Blyss beachtet weder `myst.yml` noch den Link oder `_build/`: `npx blyss build` funktioniert wie zuvor.

### Was mitkommt

- **Wie es ist**: Markdown, Hinweisboxen, Abbildungen, Formeln, Raster, Karten, Fußnoten, Labels, Verweise, Quellenangaben und Diagramme mit `{mermaid}`. Auch Widgets kommen mit, wenn sie fertige Module (`.mjs` oder `.js`) aus einer einzigen Datei sind.
- **Nach einem Schritt**: Aus den Quellen von Widgets, etwa `widgets/counter.jsx`, macht Myst keine Module. Machen Sie selbst ein fertiges, wie in [Ein Widget für Blyss und Myst](/de/books/blyss/komponenten/widgets-mit-paketen/#ein-widget-für-blyss-und-myst).
- **Mit einer Meldung**: Myst lässt die Felder weg, die nur Blyss hat, etwa `translationKey`.
- **Gar nicht**: Komponenten wie `{componentGallery}`, `{contribution}` und `{recentPosts}`. Myst meldet eine unbekannte Direktive und zeigt ihren Quelltext. Ein [Plugin](https://mystmd.org/guide/javascript-plugins) mit Direktiven desselben Namens kann sie zeigen, etwa das des Themes weiter unten.
- **Links zwischen Dokumenten**: Blyss schreibt `/de/books/demo/schreiben/`, aber Myst gibt seinen Seiten eigene Adressen. Ein solcher Link führt deshalb in Myst ins Leere. Wenn der Text für immer umzieht, verlinken Sie stattdessen die Dateien – wie in `[Schreiben](./schreiben/index.md)`.
- **Die Reihenfolge der Dokumente**: Myst sortiert sie nach Dateinamen. Für Ihre eigene Reihenfolge zählen Sie die Dateien in `toc` auf, jede mit einem eigenen `file`.

### Mit dem Aussehen Ihrer Website

Der Starter bringt ein Theme für Myst und Jupyter Book 2 mit, in `_authoring/desktop/myst-theme/`. Blyss selbst verwendet es nicht: Myst und Jupyter Book laden es von dort, weil `myst.yml` es ihnen sagt. Es ist experimentell. Mit ihm zeigen beide Werkzeuge Ihre Texte im Aussehen des Starters: mit allen Sprachen, Beiträgen, einer Schlagwortwolke, Feeds, strukturierten Daten, der Suche und den Playern. Die Adressen beginnen wie in Blyss mit der Sprache. Deshalb funktionieren auch Links wie `/de/books/demo/schreiben/`.

Nennen Sie das Theme und sein Plugin in `myst.yml`:

```yaml
project:
  plugins:
    - _authoring/desktop/myst-theme/plugin/blyss.mjs
site:
  template: _authoring/desktop/myst-theme
  options:
    url: https://example.com
    folders: true
    languages: [en, de]
```

Das Plugin hält außerdem Entwürfe aus `build --html` heraus; ohne das Plugin veröffentlicht Myst sie. Die `README.md` des Themes (auf Englisch) zeigt eine vollständige `myst.yml` und nennt die Grenzen. Eine davon: Die Ausgaben von Notebooks erscheinen nicht.

### Dasselbe Aussehen ohne Blyss

Auch ohne Blyss kann eine Website aus Myst oder Jupyter Book so aussehen. Jedes Release ab 2.0.0 bringt zwei Dateien mit, die beide Werkzeuge selbst herunterladen. Nennen Sie sie in `myst.yml`, mit der gewünschten Version:

```yaml
version: 1
project:
  title: Mein Buch
  plugins:
    - https://github.com/Blooniverse/Blyss/releases/download/v2.0.0/blyss-myst-plugin.mjs
site:
  template: https://github.com/Blooniverse/Blyss/releases/download/v2.0.0/blyss-myst-theme.zip
  options:
    url: https://example.com
    folders: true
```

Möchten Sie die Dateien zuerst ansehen? Laden Sie das neueste [Theme](https://github.com/Blooniverse/Blyss/releases/latest/download/blyss-myst-theme.zip) und sein [Plugin](https://github.com/Blooniverse/Blyss/releases/latest/download/blyss-myst-plugin.mjs) herunter.

## Einen Text von Myst zu Blyss bringen

1. Kopieren Sie die Datei in die Website, etwa in `_content/de/pages/` oder in ein [Buch](/de/books/blyss/verfassen/buecher/).
2. Kopieren Sie ihre Bilder nach `static/assets/img/` und nennen Sie sie mit ihrem Pfad von dort, etwa `/assets/img/hafen.jpg`.
3. Kopieren Sie die `.bib`-Dateien seiner Quellenangaben nach `_content/bib/`.
4. Passen Sie an, was Blyss anders liest:

   | In Myst | In Blyss |
   | --- | --- |
   | die Verfassenden, Institutionen und Lizenz in `myst.yml` | [`site`](/de/books/blyss/verfassen/seiten-und-beitraege/#verfassende-lizenz-und-bild) in `blyss.config.js`; jeder Text nennt seine Verfassenden |
   | `license: MIT` und andere Kennungen als die von Creative Commons | die URL der Lizenz |
   | `abstract: \|` und andere Texte aus mehreren Zeilen im Front Matter | ein Text in einer Zeile, oder lassen Sie das Feld weg |
   | eine Zeile `% Bemerkung` | `<!-- Bemerkung -->` |
   | eine Zeile `+++` | lassen Sie sie weg |
   | `[](./anderes.md)` und `[Text](./anderes.md)` | `[Text](/de/pages/anderes/)`, mit der URL der Seite |
   | `[Text](#label)`, auf ein Label einer anderen Seite | `[Text](/de/pages/anderes/#label)` |
   | `[](https://doi.org/…)` | dasselbe mit einem Text |
   | `` {cite}`10.1093/comjnl/27.2.97` ``, nur mit einem Digital Object Identifier (DOI) | dasselbe, mit einem Eintrag dieses DOI in einer `.bib`-Datei |
   | `[Abschnitt %s](#label)` | ein Text ohne die Nummer |

5. Führen Sie die Prüfung aus:

   ```bash
   npx blyss check
   ```

   Sie nennt jede Datei, die den Build stoppen würde. Außerdem nennt sie jede Option und jedes Feld, das Blyss nicht kennt.

6. Sehen Sie die Seite durch, denn dies bleibt ohne Warnung:

   - Eine Direktive oder eine Rolle, die Blyss noch nicht kennt, bleibt im Text, wie sie geschrieben ist. Welche das sind und was Sie stattdessen verwenden können, zeigt [Myst in Tabellen](/de/books/myst/tabellen/).
   - Ein Link mit Text auf ein Label, das der Seite fehlt, führt ins Leere.

## Für beide schreiben

Mit wenigen Gewohnheiten bleibt ein Text in beiden Werkzeugen zu Hause:

| Statt | Schreiben Sie | Weil |
| --- | --- | --- |
| `Kostet $5 und $10.` | `Kostet \$5 und \$10.` | Myst hält den Text zwischen den Dollarzeichen für eine Formel |
| `~~alt~~` | `` {del}`alt` `` | Myst streicht Text zwischen Tilden nicht durch |
| ein Link zu der `id`, die eine Überschrift von selbst bekommt | ein Label über der Überschrift, wie in `(mein-label)=` | die beiden Werkzeuge bilden verschiedene IDs, vor allem aus Buchstaben wie ä und é |
| ein Label wie `(größe)=` | `(groesse)=`, mit einfachen Buchstaben | Myst liest das Label nicht |
| `% Bemerkung` | `<!-- Bemerkung -->` | Blyss zeigt die erste Form |
| `save_changes` in einem Widget | nichts, oder `useState` in React | das Theme von Myst kennt es noch nicht, und das Widget verschwindet |
| `off` oder `send` in einem Widget | nichts, wie in [den Regeln für beide](/de/books/blyss/komponenten/#worauf-sich-ein-widget-verlassen-kann) | im Theme von Myst werfen sie einen Fehler |
| `export default () => ({ render })` | `export default { render }` | in Myst bleibt das Widget leer |
| `> **Hinweis**` und andere eigene Formen | `:::{note}` | beide machen daraus eine Hinweisbox |

Offen bleibt der Link von einem Dokument zum anderen. Der [Fahrplan](/de/books/myst/fahrplan/#was-erwogen-wird) nennt ihn unter den Ideen an erster Stelle.
