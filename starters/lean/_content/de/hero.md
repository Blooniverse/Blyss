<!--
Der Hero der Startseiten: templates/hero.html zeigt diese Datei so, wie sie steht, in ihrer Reihenfolge. Sie enthält
Markdown wie eine Seite: Text, Direktiven wie das {grid} aus {card}s unten und Komponenten.

Ein Block, ebenfalls eine Direktive, zeigt die Komponente, die seine erste Zeile nennt:
- Ihre Einstellungen sind die Zeilen zwischen seinen beiden ---, die blyss.config.js erklärt. Fehlt eine
  Einstellung, wie die Bibliotheken der Diagramme, gilt die von components.<name> dort.
- Ihr Text gehört nur zum Hero: title unter den Einstellungen und der Text unter dem zweiten ---, wie beim
  Schieberegler und bei der Blume. Ein Block ohne beides, wie der der Galerie, zeigt Titel und Text aus
  components/<name>.md neben dieser Datei. Der Text eines Diagramms ist sein Code.
- Ein Kommentar wie dieser blendet aus, was er enthält, etwa die Komponenten unten: Entfernen Sie die Zeile über
  und die Zeile unter einem Block, um ihn zu zeigen.
-->

### Warum Blyss

::::{grid} 1 1 2 3

:::{card} Markdown++
- **Datenvisualisierung**: Umfangreiche Diagramme – mit [Flowchart.js](https://flowchart.js.org/), [Mermaid](https://mermaid.js.org/) und sogar [Vega-Lite](https://vega.github.io/vega-lite/).
- **Multimedia-Player**: Video, Audio, Graphiken und Texte in einer Playlist – lokale und entfernte Dateien, HLS- und DASH-Streams, Youtube und Vimeo. Auf der Seite oder in einem Overlay.
- **Formeln**: LaTeX in Markdown wird zu MathML in HTML – mit [Temml.org](https://temml.org/).
- **Syntaxhervorhebung**: Unterstützt fast 200 Sprachen – mit [Highlight.js](https://highlightjs.org/).
- **Hinweise und Abbildungen**: Hinweise, Bilder und Abbildungen als [Myst](https://mystmd.org/)-Direktiven sowie Github Alerts.
- **Aufgabenlisten**: `- [x]` und `- [ ]` als Checkboxen.
- **Labels, Nummern und Referenzen**: Nummerierte Abbildungen und Formeln sowie Referenzen, die ihren Text selbst ergänzen.
- **Fußnoten**: `[^footnote]`
- **Quellenangaben**: `` {cite}`key` ``, mit den Quellen aus `.bib`-Dateien unter dem Text.
- **Kompatibilität**: [Marktext.me](https://marktext.me), [Obsidian.md](https://obsidian.md) usw.
:::

:::{card} Inhalte
- **3 Inhaltstypen**: Dokument, Seite, Beitrag.
    - Beliebig viele Bücher, jedes mit eigener Navigation.
    - `draft: true` im Front Matter.
    - Inhalte im Browser bearbeiten mit [Decap CMS](https://decapcms.org/) oder [Tina](https://tina.io/).
- **KI-Co-Authoring**: Wechsel von Mensch und Agent als zugeschriebene, datierte `{contribution}`-Blöcke.
- **Kombinierbar**: Markdown-Komponenten und ihre Fragmente lassen sich überall verwenden.
- **Gestaltbar**: Blyss bringt einen schlanken Starter mit.
- **Konfigurierbar**: Über blyss.config.js und das Markdown der Komponenten.
- **Mehrsprachig**: EN/DE sind die Voreinstellung und lassen sich erweitern.
- **AIO & SEO**: Semantischer RDF-Graph (Resource Description Framework) als JSON-LD, dazu eine klassische sitemap.xml.
- **RSS-Feeds**: RSS-XML-Feeds der Beiträge jeder Sprache und der Dokumente jedes Buchs.
:::

:::{card} Lokale Kontrolle und Sicherheit
> [!IMPORTANT]
> - **Local-first**: Volle Kontrolle für alle, die entwickeln und schreiben. Ideal für Git-basierte Workflows.
> - **Cybersicherheit**:
>     - 0 (NULL) Abhängigkeiten im Node.js-Server!
>     - 3 (DREI) Abhängigkeiten in der Build-Engine: `highlight.js`, `marked`, `temml` (und keine weiteren Abhängigkeiten)!
- **Bibliotheks-API**: `import { build, check, createContent } from "blyss-ssg"`.
- **Server**: Live-Vorschau und Checks.
    - Änderungen werden live im Browser nachgeführt – automatisch.
    - Inhaltsprüfung (samt Entwürfen) – mit JSON-Berichten für Agenten und Skripte.
:::

::::

```{componentMediaPlayer}
---
title: Blyss in unter einer Minute
width: 39em
aspectRatio: 16/9
controls: simple
showPlaylist: false
repeat: all
shuffle: false
imageDuration: 6s
textDuration: 8s
textStyle: statement
---

- **Markdown rein. Website raus.**

  Blyss macht aus schlichtem Markdown schnelle, zweisprachige statische Websites – Diagramme, Formeln und Medien inklusive, mit nur 3 Abhängigkeiten.

- [Von Markdown zur Website](/assets/media/blyss/markdown-to-website.mp4) ![Eine Webseite mit Überschrift, Balkendiagramm, Formel und drei Karten auf dem Blyss-Verlauf](/assets/img/blyss/markdown-to-website.svg) Schlichtes Markdown fegt durch den Blyss-Verlauf und wird zur Seite

- ![Markdown++: eine Seite mit Ablaufdiagramm, Liniendiagramm, Formel, Code, Hinweisbox und Video](/assets/img/blyss/markdown-plus.svg) Alles in schlichtem Markdown

- **Zweisprachig ab der ersten Seite.**

  **Gefunden von Suchmaschinen und KI:** ein semantischer Graph in jeder Seite.

  **Mit Agenten verfasst:** jeder Wechsel zugeschrieben, jede Prüfung als JSON.

- [Schreiben, ansehen, veröffentlichen](/assets/media/blyss/write-preview-publish.mp4) ![Ein Editor und ein Browser nebeneinander, darüber ein Globus und darunter ein Häkchen](/assets/img/blyss/write-preview-publish.svg) Was Sie tippen, erscheint sofort, auf Englisch und Deutsch; geprüft geht es online

- ![Lokale Kontrolle: Markdown-Dateien und ein Git-Zweig auf einem Laptop, ein Schild mit 0 und ein Paket mit 3](/assets/img/blyss/local-control.svg) 0 Abhängigkeiten im Server, 3 in der Build-Engine

- **Small source. Big expression.**

  Ihre nächste Website beginnt mit einem Befehl: `npx blyss-ssg init meine-website`
```

<!--
```{componentSlider}
---
title: Schieberegler im Hero
start: 1
end: 10000
steps:
  - value: 1
    description: Ein Anfang
  - value: 2500
    description: Ein Viertel
  - value: 5000
    description: Die Hälfte
  - value: 7500
    description: Drei Viertel
  - value: 10000
    description: Und Voll
---

Dieser Titel und dieser Text gehören nur zum Hero: Sie stehen im Block des Schiebereglers in `_content/de/hero.md`.
```
-->

<!--
```{componentGallery}
---
heightOverall: 8rem
heightCenter: 140%
heightExpanded: 70%
animationSpeedScrolling: 400ms
animationSpeedImgEnlargement: 300ms
fontSizeText: 80%
---
```
-->

<!--
```{componentFlower}
---
title: Blume im Hero
petals: 4
colourSystem: triadic
colourBaseHue: 202
animationSpeedFalling: 3s
animationSpeedText: 3s
animationSpeedFading: 4s
opacityFallen: 20%
fontSizeText: 60%
---

### Eigens für den Hero

Diese Texte stehen im Block der Blume in `_content/de/hero.md`: Nur die Blume des Heros zeigt sie.

### Je ein Text

Jede `###`-Überschrift des Blocks beginnt den Text des nächsten Blütenblatts: vier Blütenblätter, vier Texte.

### Einstellungen darüber

`petals` und die übrigen Einstellungen dieser Blume stehen zwischen den beiden `---` des Blocks.

### Oder gar keiner

Ein Block ohne Text zeigt den Text aus `_content/de/components/componentFlower.md`.
```
-->

<!--
```{componentLiveDemo}
---
rows: 7
themeMermaid: dark
---
```
-->

<!--
```{componentMermaid}
---
theme: neutral
---
flowchart LR
  write[Markdown schreiben] --> build[blyss build]
  build --> check{Gültig?}
  check -- ja --> publish[public/ veröffentlichen]
  check -- nein --> write
```
-->

<!--
```{componentFlowchart}
---
lineWidth: 2
---
start=>start: Start
write=>operation: Markdown schreiben
check=>condition: Lässt es sich erstellen?
fix=>operation: Meldung lesen
publish=>end: Veröffentlichen

start->write->check
check(yes)->publish
check(no)->fix->write
```
-->

<!--
```{componentVegaLite}
---
renderer: svg
---
{
  "description": "Beiträge pro Monat als Balken",
  "width": "container",
  "height": 160,
  "data": {
    "values": [
      { "month": "Aug", "posts": 2 },
      { "month": "Sep", "posts": 5 },
      { "month": "Okt", "posts": 3 },
      { "month": "Nov", "posts": 7 }
    ]
  },
  "mark": "bar",
  "encoding": {
    "x": { "field": "month", "type": "nominal", "sort": null, "title": "Monat", "axis": { "labelAngle": 0 } },
    "y": { "field": "posts", "type": "quantitative", "title": "Beiträge" }
  }
}
```
-->

<!--
```{componentVideoPlayer}
---
mode: modal
width: 48rem
aspectRatio: 21/9
repeat: all
autoplayNext: true
---
```
-->

<!--
```{componentAudioPlayer}
---
mode: inline
width: 24rem
repeat: one
autoplayNext: false
---
```
-->

<!--
```{componentAnywidget}
---
module: /widgets/recipe.mjs
css: /widgets/recipe.css
---
{ "title": "Pfannkuchen", "label": "Portionen", "servings": 4, "ingredients": [{ "name": "Mehl", "amount": 250, "unit": "g" }, { "name": "Eier", "amount": 3 }] }
```
-->
