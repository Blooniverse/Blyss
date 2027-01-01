---
title: Myst in Tabellen
description: Syntax, Direktiven, Rollen und Front Matter von Myst in Tabellen, jeweils mit ihrem Stand in Blyss und einem Link zur Beschreibung.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 5
translationKey: myst-specs
tags: [myst, markdown, front matter]
---

Diese Tabellen fassen zusammen, was Myst Schreibenden bietet und was Blyss daraus macht. Sie sind ein Überblick: Die Einzelheiten stehen in der [Spezifikation](https://mystmd.org/spec) und im [Leitfaden von Myst](https://mystmd.org/guide) (beide auf Englisch), die Pläne im [Fahrplan](/de/books/myst/fahrplan/).

Stand: 31. Dezember 2026, mit `mystmd` 1.15.0 und Blyss 2.0.0 (noch nicht erschienen). Myst nennt seine Spezifikation unfertig, also kann sich auch seine Seite ändern.

## Der Stand

| Stand | Bedeutung |
| --- | --- |
| Funktioniert | Blyss liest es wie Myst; kleine Unterschiede sind genannt |
| Teilweise | Blyss liest einen Teil davon |
| Geplant | ein Issue plant es, ohne Termin |
| Erwogen | es würde zu Blyss passen, aber kein Issue plant es |
| Nicht geplant | es dient Notebooks, dem Druck oder den Werkzeugen von Myst; oder Blyss hat einen anderen Weg |

Was mit einem Text geschieht, der etwas verwendet, das Blyss nicht kennt:

- **Eine Direktive oder eine Rolle** bleibt im Text, wie sie geschrieben ist. Die Website wird erstellt, aber ohne Warnung.
- **Eine Option**, die nur Myst verwendet, ändert nichts, und der Build warnt. Jede andere unbekannte Option stoppt den Build, da sie höchstwahrscheinlich ein Tippfehler ist.
- **Ein Feld** des Front Matters ändert nichts, und der Build warnt.
- **Ein Link mit Text** kann ein Label nennen, das seiner Seite fehlt, wie in `[text](#label)`. Er wird dann ohne Warnung veröffentlicht und führt ins Leere. Ein solcher Link ohne Text stoppt den Build.

## Text und Struktur

Myst beschreibt sie in seinem [Überblick über die Syntax](https://mystmd.org/guide/syntax-overview) und unter [Typography](https://mystmd.org/guide/typography).

| Myst | Stand | Was es ist | In Blyss |
| --- | --- | --- | --- |
| [Commonmark](https://mystmd.org/guide/commonmark) | Funktioniert | Überschriften, Listen, Links, Bilder, Code und mehr | [Markdown in Kürze](/de/books/blyss/markdown-und-mehr/#markdown-in-kürze) |
| [Tabellen](https://mystmd.org/guide/tables), Aufgabenlisten und bloße URLs | Funktioniert | die Zusätze von Github | [Github Flavored Markdown](/de/books/blyss/markdown-und-mehr/#github-flavored-markdown) |
| `> [!NOTE]` | Funktioniert | die Hinweisboxen von Github | [Hinweisboxen](/de/books/blyss/verfassen/markdown-wuerze/#hinweisboxen) |
| `[^1]` | Funktioniert | Fußnoten | [Fußnoten](/de/books/blyss/verfassen/markdown-wuerze/#fußnoten) |
| `:::{name}` und ```` ```{name} ```` | Funktioniert | Direktiven zwischen Doppelpunkten oder Backticks, auch eine in der anderen | [Direktiven](/de/books/blyss/verfassen/markdown-wuerze/#direktiven) |
| `:key: value` oder Zeilen zwischen `---` | Funktioniert | die Optionen einer Direktive | [Direktiven](/de/books/blyss/verfassen/markdown-wuerze/#direktiven) |
| `{tip .dropdown #label}` | Erwogen | [Optionen in den Klammern](https://mystmd.org/guide/inline-options), die Myst selbst noch erprobt | die Direktive bleibt Text |
| `$…$` und `$$…$$ (label)` | Funktioniert | [Formeln](https://mystmd.org/guide/math) in LaTeX | [Formeln](/de/books/blyss/verfassen/labels-nummern-referenzen/#formeln) |
| `(label)=` | Funktioniert | ein [Label](https://mystmd.org/guide/cross-references) für den nächsten Block | [Labels](/de/books/blyss/verfassen/labels-nummern-referenzen/#labels) |
| `[](#label)`, mit `{number}`, `{name}` und `%s` im Text | Funktioniert | ein Verweis auf ein Label | innerhalb einer Seite; einer auf eine andere Seite wird erwogen |
| `@label` | Erwogen | die Kurzform eines Verweises | bleibt Text |
| Nummern für Überschriften | Erwogen | "Abschnitt 2.1" und Verweise darauf | Überschriften haben keine Nummern |
| `[text](./other.md)` | Erwogen | ein Link zu einer anderen Datei des Projekts | schreiben Sie die URL, wie in `/de/pages/about/` |
| Links zu einem Digital Object Identifier (DOI), zu Wikipedia oder zu einem anderen Projekt | Erwogen | [externe Verweise](https://mystmd.org/guide/external-references), die ihren Titel holen | ein gewöhnlicher Link mit Text funktioniert |
| `![text](./image.png)` | Erwogen | ein Bild neben der Datei | Bilder liegen in `static/` |
| `% remark` | Erwogen | eine Zeile, die Lesende nicht sehen | erscheint als Text; `<!-- remark -->` ist in beiden verborgen |
| `+++` | Erwogen | der Beginn eines neuen [Blocks](https://mystmd.org/guide/blocks) | erscheint als Text |
| Ein Begriff und `: ` vor seiner Bedeutung in der nächsten Zeile | Erwogen | Definitionslisten | erscheint als Text |

## Direktiven

Myst führt sie in seinem [Verzeichnis der Direktiven](https://mystmd.org/guide/directives) auf. Komponenten einer Website fügen eigene Direktiven hinzu, siehe [Komponenten](/de/books/blyss/komponenten/#vorlagen-und-daten-der-komponenten).

| Myst | Stand | Was es ist | In Blyss |
| --- | --- | --- | --- |
| `{admonition}`, `{note}`, `{tip}`, `{hint}`, `{important}`, `{attention}`, `{caution}`, `{warning}`, `{danger}`, `{error}`, `{seealso}` | Funktioniert | [Hinweisboxen](https://mystmd.org/guide/admonitions) | mit `class`, `open` und `label`; siehe [Hinweisboxen](/de/books/blyss/verfassen/markdown-wuerze/#hinweisboxen) |
| `{figure}`, `{image}` | Funktioniert | [Abbildungen und Bilder](https://mystmd.org/guide/figures) | mit `alt`, `width`, `align` und `label`; siehe [Bilder und Abbildungen](/de/books/blyss/verfassen/markdown-wuerze/#bilder-und-abbildungen) |
| `{math}` | Funktioniert | [Formeln](https://mystmd.org/guide/math) | siehe [Formeln](/de/books/blyss/verfassen/labels-nummern-referenzen/#formeln) |
| `{grid}`, `{grid-item}`, `{card}`, `{grid-item-card}` | Funktioniert | [Raster und Karten](https://mystmd.org/guide/dropdowns-cards-and-tabs) | mit `header`, `footer` und `url`; die Zeilen `^^^` und `+++` werden erwogen. Siehe [Raster und Karten](/de/books/blyss/verfassen/markdown-wuerze/#raster-und-karten) |
| `{mermaid}` | Funktioniert | [Diagramme](https://mystmd.org/guide/diagrams) | durch eine Komponente des Starters; siehe [Mermaid](/de/books/blyss/verfassen/markdown-wuerze/#mermaid) |
| `{anywidget}` | Funktioniert | [Widgets](https://mystmd.org/guide/widgets) | durch eine Komponente des Starters; siehe [Widgets](/de/books/blyss/komponenten/#widgets) und [worauf sich ein Widget verlassen kann](/de/books/blyss/komponenten/#worauf-sich-ein-widget-verlassen-kann) |
| `{tab-set}`, `{tab-item}` | Geplant | [Tabs](https://mystmd.org/guide/dropdowns-cards-and-tabs) | Issue 145 |
| `{dropdown}` | Geplant | [ein Titel, der einen Text aufklappt](https://mystmd.org/guide/dropdowns-cards-and-tabs) | Issue 145; bis dahin eine Hinweisbox mit `:class: dropdown` |
| `{aside}`, `{margin}`, `{sidebar}`, `{topic}` | Geplant | [Randnotizen](https://mystmd.org/guide/asides) | Issue 145 |
| `{table}`, `{list-table}`, `{csv-table}` | Geplant | [Tabellen mit Beschriftung](https://mystmd.org/guide/tables), aus Listen und aus CSV | Issue 145; Tabellen in Markdown funktionieren |
| `{code}`, `{code-block}` | Geplant | [Code](https://mystmd.org/guide/code) mit Beschriftung, Dateinamen und Zeilennummern | Issue 145; Codeblöcke mit einer Sprache funktionieren |
| `{blockquote}`, `{epigraph}`, `{pull-quote}` | Geplant | Zitate mit ihrer Quelle | Issue 145; Zitate in Markdown funktionieren |
| `{glossary}` | Geplant | [Begriffe und ihre Bedeutungen](https://mystmd.org/guide/glossaries-and-terms) | Issue 145 |
| `{toc}` | Geplant | ein Inhaltsverzeichnis innerhalb eines Textes | Issue 145; jede Seite, jeder Beitrag und jedes Dokument hat ein eigenes |
| `{bibliography}` | Geplant | [ein Quellenverzeichnis](https://mystmd.org/guide/citations) | Issue 188; bis dahin folgt die Liste von selbst auf den Text |
| `{include}`, `{literalinclude}` | Erwogen | der Text einer anderen Datei | |
| `{embed}` | Erwogen | [ein Teil einer anderen Seite](https://mystmd.org/guide/embed) | |
| `{iframe}` | Erwogen | eine Seite einer anderen Website innerhalb eines Textes | das HTML-Element `<iframe>` funktioniert |
| `{prf:theorem}`, `{prf:proof}`, `{prf:definition}` und Verwandte | Erwogen | [Sätze und Beweise](https://mystmd.org/guide/proofs-and-theorems) | |
| `{exercise}`, `{solution}` | Erwogen | [Übungen](https://mystmd.org/guide/exercises) | |
| `{code-cell}` | Nicht geplant | [Code, der läuft](https://mystmd.org/guide/notebooks-with-markdown) | Blyss führt keine Notebooks aus |
| `{raw}`, `{div}` | Nicht geplant | HTML, LaTeX oder Typst, wie es ist; eine Gruppe mit einer Klasse | HTML im Text funktioniert |
| `{index}`, `{show-index}` | Nicht geplant | ein Register wie am Ende eines gedruckten Buchs | |
| `{myst}`, `{mdast}` | Nicht geplant | der Live-Editor von Myst und seine innere Struktur | die Komponente `componentLiveDemo` zeigt Markdown live |

## Rollen

Myst führt sie in seinem [Verzeichnis der Rollen](https://mystmd.org/guide/roles) auf.

| Myst | Stand | Was es ist | In Blyss |
| --- | --- | --- | --- |
| `{math}` | Funktioniert | eine Formel innerhalb eines Textes | auch zwischen Dollarzeichen |
| `{ref}`, `{numref}`, `{eq}` | Funktioniert | [Verweise](https://mystmd.org/guide/cross-references) auf Labels | siehe [Verweise](/de/books/blyss/verfassen/labels-nummern-referenzen/#verweise) |
| `{abbreviation}`, `{abbr}` | Funktioniert | eine Abkürzung mit ihrer Bedeutung | [Rollen](/de/books/blyss/verfassen/markdown-wuerze/#rollen) |
| `{keyboard}`, `{kbd}` | Funktioniert | eine Taste | |
| `{subscript}`, `{sub}`, `{superscript}`, `{sup}` | Funktioniert | tief- und hochgestellter Text | |
| `{delete}`, `{del}`, `{strike}`, `{underline}`, `{u}`, `{smallcaps}`, `{sc}` | Funktioniert | gelöschter und unterstrichener Text sowie Kapitälchen | Kapitälchen brauchen die Regel des Starters für die Klasse `smallcaps` |
| `{button}` | Geplant | ein Link, der wie ein Button aussieht | Issue 145 |
| `{term}` | Geplant | ein Verweis auf ein Glossar | Issue 145 |
| `{cite}`, `{cite:p}`, `{cite:t}` | Funktioniert | [Quellenangaben](https://mystmd.org/guide/citations) | [Quellenangaben](/de/books/blyss/verfassen/markdown-wuerze/#quellenangaben), aus `.bib`-Dateien |
| `{cite:year}`, `{cite:author}`, `{cite:alp}` und Verwandte | Erwogen | Quellenangaben in anderen Formen | |
| `{doc}`, `{download}` | Erwogen | Links zu einem Dokument und zu einer Datei | ein gewöhnlicher Link funktioniert |
| `{chemicalFormula}`, `{chem}`, `{si}` | Erwogen | chemische Formeln und Einheiten | eine Formel in LaTeX funktioniert |
| `{prf:ref}` | Erwogen | ein Verweis auf einen Satz | |
| `{eval}` | Nicht geplant | das Ergebnis von Code | Blyss führt keinen Code eines Textes aus |

## Front Matter

Myst führt seine Felder unter [Frontmatter](https://mystmd.org/guide/frontmatter) auf. Die von Blyss beschreibt [Seiten und Beiträge](/de/books/blyss/verfassen/seiten-und-beitraege/#front-matter-und-urls).

| Myst | Stand | Was es ist | In Blyss |
| --- | --- | --- | --- |
| `title`, `subtitle`, `description` | Funktioniert | die Namen und die Zusammenfassung eines Textes | |
| `date` | Funktioniert | das Datum eines Textes | nur als `2026-12-26`, auch mit Uhrzeit |
| `tags` | Funktioniert | Schlagwörter für Lesende | |
| `authors`, `author` | Teilweise | die Verfassenden | Namen oder Gruppen mit `id`, `name`, `orcid`, `url`, `github` und `affiliations`; andere Felder von Myst führen zu einer Warnung |
| `affiliations` | Teilweise | die Institutionen der Verfassenden | Namen oder Gruppen mit `id`, `name` und `url` |
| `license` | Teilweise | die Lizenz eines Textes | eine URL oder eine Kennung von Creative Commons, für die strukturierten Daten |
| `thumbnail` | Teilweise | ein Bild, das für die Seite steht | für die strukturierten Daten; ohne das Feld nimmt Blyss kein Bild aus dem Text |
| `short_title`, `label`, `banner` | Erwogen | ein kurzer Name, ein Label und ein breites Bild der Seite | |
| `keywords`, `copyright`, `doi` | Erwogen | wonach Suchmaschinen und Bibliotheken fragen | |
| `abbreviations`, `parts`, `abstract` | Erwogen | Abkürzungen und Teile wie eine Kurzfassung | |
| `bibliography`, `math`, `numbering` | Erwogen | Quellen, Kurzformen in LaTeX und Nummern | jede `.bib`-Datei in `_content/` zählt, ohne ein Feld |
| `github`, `edit_url`, `source_url` | Erwogen | Links zur Quelle | |
| `exports`, `downloads` | Nicht geplant | PDF-Dateien, Word-Dokumente und andere Dateien | |
| `kernelspec`, `jupyter`, `execute`, `binder` | Nicht geplant | die Einstellungen von Notebooks | |
| `venue`, `volume`, `issue`, `funding`, `arxiv` | Nicht geplant | Angaben zu einer Veröffentlichung in einer Zeitschrift | |

Von YAML (der Sprache des Front Matters) liest Blyss Felder, Listen und Gruppen von Feldern. Ein Text aus mehreren Zeilen, der mit `|` oder `>` beginnt, stoppt den Build.

## Projekt und Ausgabe

| Myst | Stand | Was es ist | In Blyss |
| --- | --- | --- | --- |
| `myst.yml` | Nicht geplant | die Einstellungen eines Projekts | `blyss.config.js`; beide Dateien können in einem Ordner liegen |
| [`toc`](https://mystmd.org/guide/table-of-contents) | Nicht geplant | die Reihenfolge der Seiten | `order` im Front Matter |
| [Plugins](https://mystmd.org/guide/plugins), die Direktiven hinzufügen | Teilweise | ein Modul in Javascript | die Datendatei einer [Komponente](/de/books/blyss/komponenten/#vorlagen-und-daten-der-komponenten), in einer eigenen Form |
| Plugins, die Rollen hinzufügen oder den Text ändern | Nicht geplant | | |
| Dateien von Widgets | Funktioniert | Pfade von der Markdown-Datei oder vom Ordner des Projekts aus | siehe [Dateien eines Widgets](/de/books/blyss/komponenten/#dateien-eines-widgets); Blyss macht auch aus [Quellen](/de/books/blyss/komponenten/widgets-mit-paketen/) wie JSX Module |
| Eine Website | Funktioniert | Seiten für den Browser | einfaches HTML statt einer Anwendung in React |
| [PDF, Word, LaTeX und Typst](https://mystmd.org/guide/documents-exports) | Nicht geplant | Dokumente für den Druck | |
| Notebooks (`.ipynb`) | Nicht geplant | Texte mit Code, der läuft | |
| Der abstrakte Syntaxbaum (AST) jeder Seite als JSON | Nicht geplant | die Struktur für andere Programme | strukturierte Daten als [JSON-LD](/de/books/blyss/bereitstellung/) |

## Eigene Zusätze von Blyss

Für diese hat Myst keine Entsprechung. Ein solches Feld lässt es mit einer Warnung weg, eine solche Direktive zeigt es als unbekannte.

| Blyss | Was es ist |
| --- | --- |
| `{contribution}` | der Wechsel eines Menschen oder eines KI-Agenten; siehe [Agentisches Co-Authoring](/de/books/blyss/agentisches-co-authoring/) |
| `{recentPosts}` | die neuesten Beiträge |
| `{componentSlider}` und die anderen Komponenten | siehe [Komponenten](/de/books/blyss/komponenten/) |
| `dateModified`, `translationKey`, `draft`, `order`, `slug`, `type` | Felder des Front Matters |
| `by` in `authors` | besagt, ob ein Mensch, eine Organisation oder ein KI-Agent schreibt; siehe [Verfassende](/de/books/blyss/verfassen/seiten-und-beitraege/#verfassende) |
| `statements` | Aussagen für die strukturierten Daten, auch mit anderen Vokabularen; siehe [Eigene Aussagen](/de/books/blyss/verfassen/seiten-und-beitraege/#eigene-aussagen) |
