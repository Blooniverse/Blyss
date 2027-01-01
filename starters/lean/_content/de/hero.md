<!--
Der Hero der Startseiten: templates/hero.html zeigt diese Datei so, wie sie steht, in ihrer Reihenfolge. Sie enthält
Markdown wie eine Seite: Text, Direktiven wie das {grid} aus {card}s unten und Komponenten.

Ein Block, ebenfalls eine Direktive, zeigt die Komponente, die seine erste Zeile nennt:
- Ihre Einstellungen sind die Zeilen zwischen seinen beiden ---, die blyss.config.js erklärt. Fehlt eine
  Einstellung, wie die Bibliotheken der Diagramme, gilt die von components.<name> dort.
- Ihr Text gehört nur zum Hero: title unter den Einstellungen und der Text unter dem zweiten ---. Ein Block
  ohne title zeigt keinen Titel. Ein Block ohne Text zeigt den Text aus components/<name>.md neben dieser Datei.
  Der Text eines Diagramms ist sein Code.
- overlay.md neben dieser Datei enthält jede Komponente des Starters in einem solchen Block, bereit zum Kopieren.
-->

### Warum Blyss

```{anywidget} /widgets/blyss/solar-system/solar-system.mjs
:css: /widgets/blyss/solar-system/solar-system.css

{
  "locale": "de",
  "speed": 10,
  "moments": [
    { "text": "1982: alle Planeten auf einer Seite der Sonne", "date": "1982-03-10" },
    { "text": "2012: Venus zieht vor der Sonne vorbei", "date": "2012-06-06T01:30Z", "zoom": 3 },
    { "text": "2020: Jupiter und Saturn treffen sich am Himmel", "date": "2020-12-21", "true": true, "zoom": 1.5 }
  ],
  "names": {
    "all": "Alle Planeten", "mercury": "Merkur", "venus": "Venus", "earth": "Erde", "mars": "Mars",
    "jupiter": "Jupiter", "saturn": "Saturn", "uranus": "Uranus", "neptune": "Neptun"
  },
  "labels": {
    "stage": "Sonnensystem. Die Pfeiltasten drehen es, Plus und Minus zoomen. Die Tabelle darunter nennt die Positionen.",
    "play": "Zeit laufen lassen", "pause": "Zeit anhalten", "speed": "Tempo", "date": "Datum", "today": "Heute", "true": "Wahre Abstände", "closer": "Näher", "farther": "Weiter weg",
    "tilt": "Neigung", "full": "Vollbild", "table": "Positionen als Tabelle", "planet": "Planet", "angle": "Winkel um die Sonne",
    "sun": "Von der Sonne", "earth": "Von der Erde", "light": "Licht braucht", "orbit": "Ein Umlauf"
  }
}
```

::::{grid} 1 1 2 3

:::{card} Markdown++
Bereit für KI und für Wissensmanagement-Systeme.

- **Datenvisualisierung**: Umfangreiche Diagramme – mit [Flowchart.js](https://flowchart.js.org/), [Mermaid](https://mermaid.js.org/) und sogar [Vega-Lite](https://vega.github.io/vega-lite/).
- **Formeln**: LaTeX in Markdown wird zu MathML in HTML – mit [Temml.org](https://temml.org/).
- **Syntaxhervorhebung**: Unterstützt fast 200 Sprachen – mit [Highlight.js](https://highlightjs.org/).
- **Hinweise, Abbildungen**: Hinweisboxen, Bilder, Abbildungen (als [Myst](https://mystmd.org/guide)-Direktiven) sowie Github Alerts.
- **Raster und Karten**: Layout-Raster und Karten – als [Myst](https://mystmd.org/guide)-Direktiven.
- **Textrollen**: `{abbr}`, `{kbd}`, `{sub}`, `{sup}`, `{del}`, `{strike}`, `{u}` und `{sc}` – wie in [Myst](https://mystmd.org/guide).
- **Quellenangaben**: `` {cite}`key` `` – wie in [Myst](https://mystmd.org/guide), mit den Quellen aus `.bib`-Dateien unter dem Text.
- **Labels, Nummern und Verweise**: Nummerierte Abbildungen und Formeln sowie Verweise, die ihren Text selbst ergänzen.
- **Aufgabenlisten**: `- [x]` und `- [ ]` als Checkboxen.
- **Fußnoten**: `[^footnote]`
- ...
- **Front Matter**: Titel, Beschreibung, Datum, Schlagwörter – mit Feldnamen wie in [Myst](https://mystmd.org/guide).
- **Tabellen**: Zellen zwischen senkrechten Strichen – wie in Github Flavored Markdown.
- **Zeitleisten**: Listen entlang einer Linie, etwa die Schritte eines Projekts.
- **Markdown kopieren**: Ein Klick kopiert das Markdown eines Dokuments, einer Seite oder eines Beitrags – für Notizen, E-Mails oder KI-Assistenten.
:::

:::{card} Inhalte, Komponenten und Widgets
- **3 Inhaltstypen**: Dokument, Seite, Beitrag.
    - `draft: true` im Front Matter.
- **Bücher**: Beliebig viele Bücher in `_content/<language>/books/`, jedes mit eigener Navigation.
- **KI-Co-Authoring**: Wechsel von Mensch und Agent als zugeschriebene, datierte `{contribution}`-Blöcke.
    - `AGENTS.md` und `_authoring/` im Starter.
- **Gestaltbar**: Eigene Vorlagen, Stile und Komponenten; ein schlanker Starter inklusive – siehe [Eigenes Theme](/de/books/blyss/vorlagen/#eigenes-theme).
- **Mehrsprachig**: EN/DE sind die Voreinstellung und lassen sich erweitern.
- **AIO & SEO**: Semantischer RDF-Graph als JSON-LD, dazu eine klassische sitemap.xml.
- **RSS-Feeds**: RSS-XML-Feeds der Beiträge jeder Sprache und der Dokumente jedes Buchs.
- **KI-Agenten**: Das Markdown jeder Seite unter eigener URL, aufgeführt in `/llms.txt`, und ein RDF-Graph je Sprache.
- [ Inhalte im Browser bearbeiten mit [Decap CMS](https://decapcms.org/) oder [Tina](https://tina.io/). ]
- ...
- **Komponenten**: Native Markdown-Komponenten als Plug-ins – von der Engine entkoppelt und zwischen Websites übertragbar.
    - **Multimedia-Player**: Video, Audio, Graphiken und Texte in einer Playlist – lokale und entfernte Dateien, Streams, Youtube.
- **Widgets**: Interaktive Javascript-Module, wie in [Myst](https://mystmd.org/guide/widgets) und Jupyter Book 2 – mit [anywidget](https://anywidget.dev/); optional in JSX und Typescript, mit React, Preact und anderen npm-Paketen.
:::

:::{card} Lokale Kontrolle und Sicherheit
> [!IMPORTANT]
> - **Local-first**: Volle Kontrolle für alle, die entwickeln und schreiben. Ideal für Git-basierte Workflows.
> - **Cybersicherheit**:
>     - 0 (NULL) Abhängigkeiten im Node.js-Server!
>     - 3 (DREI) Abhängigkeiten in der Build-Engine: `highlight.js`, `marked`, `temml` (und keine weiteren Abhängigkeiten)!
>     - Optional und experimentell: `myst-parser` (mit eigenen Abhängigkeiten) liest das Markdown anstelle von `marked` – siehe [Mit myst-parser lesen](/de/books/blyss/markdown-und-mehr/#mit-myst-parser-lesen).
>     - Optional: `esbuild` erstellt Widgets aus JSX, Typescript und npm-Paketen, nur falls installiert – siehe [Widgets mit Paketen und React](/de/books/blyss/komponenten/widgets-mit-paketen/).
> - **Privat und portabel**: Kein Tracking, keine Cookies; einfache statische Dateien für jeden Webserver.
- **Konfigurierbar**: Über blyss.config.js und das Markdown der Komponenten.
- **Bibliotheks-API**: `import { build, check, createContent } from "blyss-ssg"`.
- **Server**: Live-Vorschau und Checks.
    - Änderungen werden live im Browser nachgeführt – automatisch.
    - Inhaltsprüfung (samt Entwürfen) – mit JSON-Berichten für Agenten und Skripte.
:::

::::
