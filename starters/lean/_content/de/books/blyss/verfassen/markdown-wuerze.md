---
title: Markdown-Würze
description: Wie Sie Aufgabenlisten, Hinweisboxen und hervorgehobenen Code sowie Formeln, Abbildungen, Karten, Diagramme, kleine Rollen, Quellenangaben und Fußnoten in Markdown schreiben.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 4
translationKey: blyss-markdown-spice
tags: [visualisierung, datenvisualisierung, markdown, myst, hinweisboxen, karten, quellenangaben, diagramme, abbildungen, formeln, latex, mermaid, wissenschaftliches schreiben]
---

Blyss rendert mehr als reines Markdown: Aufgabenlisten, Hinweisboxen, hervorgehobenen Code, Formeln, Abbildungen, Karten, Diagramme, kleine Rollen, Quellenangaben und Fußnoten.



## Aufgabenlisten

Ein Listenpunkt mit `[ ]` oder `[x]` am Anfang zeigt ein Kontrollkästchen, wie auf Github und in Editoren wie Marktext:

```markdown
- [x] Text schreiben
- [ ] Abbildung ergänzen
- [ ] Veröffentlichen
```

- [x] Text schreiben
- [ ] Abbildung ergänzen
- [ ] Veröffentlichen

Ein Kontrollkästchen zeigt, was im Markdown steht; Lesende können es nicht ankreuzen.



## Hinweisboxen

Eine *Hinweisbox* hebt eine Anmerkung oder eine Warnung vom umgebenden Text ab. Wie in [Myst](https://mystmd.org/guide/admonitions) ist sie eine [Direktive](#direktiven) mit dem Namen ihrer Art:

````markdown
```{note}
Erstellen Sie die Website, bevor Sie sie ausliefern.
```
````

```{note}
Erstellen Sie die Website, bevor Sie sie ausliefern.
```

Die zehn Arten teilen sich vier Farben:

- `note` und `important` informieren.
- `hint`, `seealso` und `tip` raten.
- `attention`, `caution` und `warning` mahnen zur Vorsicht.
- `danger` und `error` warnen vor Schaden.

Ihren Titel nimmt eine Hinweisbox aus dem ersten davon, das sie hat:

1. Der Text hinter ihrer Art, der Markdown enthalten kann.
2. Ihr erster Block, falls er eine Überschrift oder ein vollständig fett gesetzter Absatz ist.
3. Das Label ihrer Art in der Sprache der Seite, etwa `note: "Anmerkung"` in `blyss.config.js`.

Eine Hinweisbox ohne eigene Zeilen zeigt den Text hinter ihrer Art als ihren Text. Zwischen Doppelpunkten enthält eine Hinweisbox einen Codeblock ohne längere Begrenzung:

````markdown
:::{warning} `public/` wird neu erstellt
Jeder Build löscht dieses Verzeichnis und legt es neu an:

```bash
npm run build
```
:::
````

:::{warning} `public/` wird neu erstellt
Jeder Build löscht dieses Verzeichnis und legt es neu an:

```bash
npm run build
```
:::

Eine Hinweisbox hat drei weitere Formen:

- **Aufklappbar**: Die Klasse `dropdown` macht eine Hinweisbox aufklappbar; ein Klick auf ihren Titel öffnet sie. Die Option `open` zeigt sie von Anfang an geöffnet.
- **`{admonition}`**: eine Hinweisbox ohne eigene Art. Sie hat den Titel, den sie erhält, oder keinen. Ihre Farbe ist die der Art, die eine ihrer Klassen nennt.
- **Alerts**: Wie auf Github ist ein Zitat mit einer Art am Anfang eine Hinweisbox dieser Art: `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` oder `[!CAUTION]`. Jede seiner Zeilen beginnt mit `>`.

````markdown
:::{admonition} Warum liegt `public/` nicht in Git?
:class: dropdown tip
Es ist generierte Ausgabe: Jeder Build legt es neu an.
:::

> [!IMPORTANT]
> Ersetzen Sie die Platzhalterwerte, bevor Sie veröffentlichen.
````

:::{admonition} Warum liegt `public/` nicht in Git?
:class: dropdown tip
Es ist generierte Ausgabe: Jeder Build legt es neu an.
:::

> [!IMPORTANT]
> Ersetzen Sie die Platzhalterwerte, bevor Sie veröffentlichen.

Eine Hinweisbox ist ein `div` mit den Klassen `admonition` und ihrer Art. Ihr Titel ist ein Absatz mit der Klasse `admonition-title`; eine aufklappbare Hinweisbox ist ein `details` mit ihrem Titel als `summary`. `static/assets/css/main.css` gestaltet im Starter beide Formen, und jede weitere Klasse der Option `class` können Sie selbst gestalten. Eine solche Klasse gestaltet der Starter selbst: `commands` macht eine aufklappbare Hinweisbox zu einem Codeblock aus Befehlen, wie auf der Startseite. Der Titel einer solchen Hinweisbox ist ein Befehl als Code, etwa `` `npx …` ``. Er steht allein, bis ein Klick den Codeblock mit den übrigen Befehlen darunter zeigt. Die Option `label` benennt eine Hinweisbox; siehe [Labels und Nummern](/de/books/blyss/verfassen/labels-nummern-referenzen/#labels).



## Code

Ein mit drei Backticks eingefasster Codeblock, der seine Sprache nennt, wird beim Erstellen hervorgehoben:

```js
// Grüßt mit Namen.
const greet = name => `Hallo, ${name}!`;
console.log(greet("Blyss"));
```

Ein Block bleibt schlicht, wenn er keine Sprache nennt oder eine, die der Hervorheber nicht kennt.

`static/assets/css/main.css` färbt im Starter die `hljs-…`-Klassen. Erhalten Sie beim Ändern der Farben einen Kontrast von mindestens 4,5:1 zum Codehintergrund.



## Formeln

Eine *Formel* ist LaTeX zwischen Dollarzeichen. Im Text steht auf jeder Seite ein Dollarzeichen, wie in $e^{i\pi} + 1 = 0$. Eine Formel auf eigenen Zeilen steht zwischen je zwei Dollarzeichen:

$$
x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a}
$$

Blyss wandelt jede Formel beim Erstellen der Website in MathML um, das Browser ohne Skript anzeigen. Ist eine Formel kein gültiges LaTeX, bricht Blyss ab und nennt sie.

Auf das erste Dollarzeichen einer Formel folgt kein Leerzeichen, und vor dem zweiten steht keines. Auf das zweite folgt auch keine Ziffer; Preise wie 5 $ und 10 $ oder `$5 and $10` bleiben deshalb Text. Schreiben Sie `\$` für jedes andere Dollarzeichen, das keine Formel beginnt. Dollarzeichen in Code bleiben Text; eine Formel endet vor einem Codeabschnitt und wird in einer Bildbeschreibung nicht gerendert. Auch `$$…$$` innerhalb eines Textes wird unterstützt. [Temml](https://temml.org/docs/en/supported.html) listet das unterstützte LaTeX auf.

Wie in [Myst](https://mystmd.org/guide/math) kommt eine Formel auch ohne Dollarzeichen aus. Diese Form eignet sich für Texte über Preise:

- Im Text steht `{math}` vor dem LaTeX in Backticks: `` {math}`a^2 + b^2 = c^2` `` ergibt {math}`a^2 + b^2 = c^2`.
- Auf eigenen Zeilen ist eine Formel der Inhalt einer `{math}`-[Direktive](#direktiven):

````markdown
```{math}
\int_0^1 x^2 \, dx = \frac{1}{3}
```
````

```{math}
\int_0^1 x^2 \, dx = \frac{1}{3}
```

Eine Formel auf eigenen Zeilen kann ein Label und eine Nummer haben; siehe [Labels und Nummern](/de/books/blyss/verfassen/labels-nummern-referenzen/#formeln).

Formeln funktionieren auch in Komponententexten, Fragmenten und den Karten der Bereiche. Die lokalen Temml-Dateien des Starters müssen zur installierten Version passen; siehe [Gestaltung und Schriften](/de/books/blyss/vorlagen/#gestaltung-und-schriften).



## Bilder und Abbildungen

`![Beschreibung](URL)` zeigt ein Bild im Text. Wie in [Myst](https://mystmd.org/guide/figures) zeigen zwei [Direktiven](#direktiven) ein Bild auf eigenen Zeilen. Bei beiden steht die URL des Bildes hinter dem Namen:

- `{image}` zeigt das Bild allein.
- `{figure}` zeigt es mit einer Bildunterschrift, dem Inhalt der Direktive.

````markdown
```{figure} /assets/img/blyss/gallery/lighthouse.svg
:alt: Ein Leuchtturm vor einem orangefarbenen Himmel
:width: 30%
:align: center

Ein Leuchtturm aus der **Galerie** des Starters.
```
````

```{figure} /assets/img/blyss/gallery/lighthouse.svg
:alt: Ein Leuchtturm vor einem orangefarbenen Himmel
:width: 30%
:align: center

Ein Leuchtturm aus der **Galerie** des Starters.
```

Beide haben diese Optionen:

- `alt`: die Beschreibung des Bildes für alle, die es nicht sehen können.
- `width`: eine Zahl mit einer CSS-Einheit, etwa `30%` der Textbreite oder `300px`; eine Zahl allein zählt in Pixeln. Das Stylesheet des Starters hält ein Bild innerhalb der Textbreite.
- `align`: `left`, `center` oder `right`. Ohne diese Option steht das Bild wie der Text um es herum.
- `label` und, für eine Abbildung, `enumerated`: Sie benennen und nummerieren sie; siehe [Labels und Nummern](/de/books/blyss/verfassen/labels-nummern-referenzen/#abbildungen).

Das Stylesheet platziert ein ausgerichtetes Bild nach seiner Klasse: `align-left`, `align-center` oder `align-right`. Die Klasse steht am Absatz des Bildes oder an seinem `figure`.

Eine Abbildung ohne URL zeigt die Bilder ihres Inhalts nebeneinander. Jedes hat darunter einen Buchstaben und seine Beschreibung. Der Rest des Inhalts ist die gemeinsame Bildunterschrift:

````markdown
:::{figure}
![Eine Sonne geht über blauen Hügeln auf](/assets/img/blyss/gallery/sunrise.svg)
![Wellen in drei Blautönen](/assets/img/blyss/gallery/waves.svg)

Zwei Bilder der Galerie.
:::
````

:::{figure}
![Eine Sonne geht über blauen Hügeln auf](/assets/img/blyss/gallery/sunrise.svg)
![Wellen in drei Blautönen](/assets/img/blyss/gallery/waves.svg)

Zwei Bilder der Galerie.
:::



## Raster und Karten

Wie in [Myst](https://mystmd.org/guide/dropdowns-cards-and-tabs#grids) ordnen zwei [Direktiven](#direktiven) einen Text in Kästen und Spalten an:

- `{grid}` setzt die Blöcke in seinem Inhalt in Spalten. Sein Argument gibt die Zahl der Spalten mit bis zu vier ganzen Zahlen von 1 bis 12 an, etwa `1 1 2 3`. Sie gelten der Reihe nach vom schmalsten Raster bis zum breitesten. Eine fehlende Zahl wiederholt die vorige. Ganz ohne Zahlen hat ein Raster eine Spalte – und zwei, sobald es breit genug ist. Die Spalten folgen der Breite des Rasters, nicht der des Fensters. Ein Raster passt deshalb in den Text einer Seite ebenso wie in die volle Breite des Heros.
- `{card}` ist ein Kasten mit einem Titel (seinem Argument) und einem Text (seinem Inhalt). Der Titel ist keine Überschrift und erscheint daher in keiner Liste "Auf dieser Seite".

````markdown
::::{grid} 1 1 3
:::{card} Schreiben
Schlichtes Markdown, ein Verzeichnis pro Sprache.
:::

:::{card} Prüfen
:footer: `blyss check`
Jede Datei, bevor sie online geht.
:::

:::{card} Veröffentlichen
:link: /de/books/blyss/bereitstellung/
Statische Dateien für jeden Webserver.
:::
::::
````

::::{grid} 1 1 3
:::{card} Schreiben
Schlichtes Markdown, ein Verzeichnis pro Sprache.
:::

:::{card} Prüfen
:footer: `blyss check`
Jede Datei, bevor sie online geht.
:::

:::{card} Veröffentlichen
:link: /de/books/blyss/bereitstellung/
Statische Dateien für jeden Webserver.
:::
::::

Eine Karte hat diese Optionen:

- `header` und `footer`: eine Zeile über dem Titel und eine unter dem Text.
- `url` oder, wie in Sphinx Design, `link`: Sie machen die ganze Karte zu einem Link auf diese URL. Der Titel ist der Linktext. Eine Karte mit URL braucht deshalb einen Titel, und Links in diesem Titel erscheinen als Text.
- `link-type` wie in Sphinx Design, aber nur mit dem Standard `url`: Blyss nimmt `link` als URL. Jeder andere Typ wie `ref` stoppt daher den Build.

Die Begrenzung eines Rasters ist länger als die seiner Karten, damit es sie enthält. `{grid-item}` enthält alles andere in einer Spalte, etwa ein Bild oder ein Raster mit einer noch längeren Begrenzung. `{grid-item-card}` ist ein anderer Name für `{card}`.



## Zeitleisten

Eine Liste zwischen `<div class="timeline">` und `</div>` zeigt ihre Punkte entlang einer Linie, etwa die Schritte eines Projekts. Eine Leerzeile vor und nach der Liste sorgt dafür, dass sie Markdown bleibt:

```markdown
<div class="timeline">

- **Frühling**: die erste Skizze
- **Sommer**: die erste Website

</div>
```

<div class="timeline">

- **Frühling**: die erste Skizze
- **Sommer**: die erste Website

</div>

Eine Aufzählung zeigt an jedem Punkt einen gefüllten Kreis, für Erledigtes. Eine nummerierte Liste zeigt ihre Nummern in Ringen, für das, was noch kommt. Der [Fahrplan](/de/books/myst/fahrplan/) des Buchs über Myst nutzt beides.



## Diagramme

Ein Codeblock in der Sprache einer Diagramm-Komponente zeigt statt seines Codes das Diagramm. Der Browser zeichnet das Diagramm, sobald es in die Nähe des Fensters kommt. Erst dann lädt er die Bibliothek dafür. Bis dahin ist der Code zu sehen, ebenso ohne Javascript.


### Mermaid

Die Sprache `mermaid` zeigt ein Diagramm von [Mermaid](https://mermaid.js.org/):

```mermaid
flowchart LR
  write[Markdown schreiben] --> build[blyss build]
  build --> check{Gültig?}
  check -- ja --> publish[public/ veröffentlichen]
  check -- nein --> write
```

### Flussdiagramme

Die Sprachen `flowchart` und `flow` zeigen ein Flussdiagramm von [flowchart.js](https://flowchart.js.org/):

```flowchart
start=>start: Start
write=>operation: Markdown schreiben
check=>condition: Lässt es sich erstellen?
fix=>operation: Meldung lesen
publish=>end: Veröffentlichen

start->write->check
check(yes)->publish
check(no)->fix->write
```

### Komplexe Charts

Die Sprache `vega-lite` zeigt eine Grafik von [Vega-Lite](https://vega.github.io/vega-lite/) aus ihrer Spezifikation in JSON.
In diesem interaktiven Beispiel zum Wetter in Seattle wird eine CSV-Datei geladen: Ziehen Sie den Mauszeiger über die Datumsangaben, um die Balken zu filtern. Oder klicken Sie auf eine Wetterart, um die Punkte zu filtern.

```vega-lite
{
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "title": "Seattle Weather, 2012-2015",
  "data": {
    "url": "https://vega.github.io/vega-lite/examples/data/seattle-weather.csv"
  },
  "vconcat": [
    {
      "encoding": {
        "color": {
          "condition": {
            "param": "brush",
            "title": "Weather",
            "field": "weather",
            "type": "nominal",
            "scale": {
              "domain": ["sun", "fog", "drizzle", "rain", "snow"],
              "range": ["#e7ba52", "#a7a7a7", "#aec7e8", "#1f77b4", "#9467bd"]
            }
          },
          "value": "lightgray"
        },
        "size": {
          "title": "Precipitation",
          "field": "precipitation",
          "scale": { "domain": [-1, 50] },
          "type": "quantitative"
        },
        "x": {
          "field": "date",
          "timeUnit": "monthdate",
          "title": "Date",
          "axis": { "format": "%b" }
        },
        "y": {
          "title": "Maximum Daily Temperature (C)",
          "field": "temp_max",
          "scale": { "domain": [-5, 40] },
          "type": "quantitative"
        }
      },
      "width": 600,
      "height": 300,
      "mark": "point",
      "params": [
        { "name": "brush", "select": { "type": "interval", "encodings": ["x"] } }
      ],
      "transform": [{ "filter": { "param": "click" } }]
    },
    {
      "encoding": {
        "color": {
          "condition": {
            "param": "click",
            "field": "weather",
            "scale": {
              "domain": ["sun", "fog", "drizzle", "rain", "snow"],
              "range": ["#e7ba52", "#a7a7a7", "#aec7e8", "#1f77b4", "#9467bd"]
            }
          },
          "value": "lightgray"
        },
        "x": { "aggregate": "count" },
        "y": { "title": "Weather", "field": "weather" }
      },
      "width": 600,
      "mark": "bar",
      "params": [
        { "name": "click", "select": { "type": "point", "encodings": ["color"] } }
      ],
      "transform": [{ "filter": { "param": "brush" } }]
    }
  ]
}
```


### Einstellungen

`blyss.config.js` enthält die Einstellungen der Diagramme, darunter die URLs ihrer Bibliotheken. Sie stehen unter `components.componentMermaid`, `components.componentFlowchart` und `components.componentVegaLite`. Ein Block der Komponente gibt einem einzelnen Diagramm einen eigenen Titel und eigene Einstellungen. Das Front Matter des Blocks enthält sie, und der Code folgt darauf.



## Direktiven

Hinweisboxen sowie die [Raster und Karten](#raster-und-karten) sind Direktiven von [Myst](https://mystmd.org/guide/syntax-overview), ebenso `{image}`, `{figure}` und `{math}`. Zusammen mit Blyss' eigenem [`{contribution}`](/de/books/blyss/agentisches-co-authoring/#wechsel-von-mensch-und-agent) sind sie die einzigen, die Blyss selbst mitbringt. Auch die [Komponenten](/de/books/blyss/komponenten/#blöcke-pro-verwendung) einer Website sind Direktiven, etwa `{componentSlider}`. Das gilt auch für [`{recentPosts}`](/de/books/blyss/verfassen/seiten-und-beitraege/#beiträge-und-listen). Die Komponenten des Starters dienen zudem zwei weiteren Direktiven von Myst: `{mermaid}` für [Diagramme](#diagramme) und [`{anywidget}`](/de/books/blyss/komponenten/#widgets) für Widgets. Alle Direktiven haben dieselbe Form:

- **Name**: Die öffnende Zeile nennt die Direktive in geschweiften Klammern. Der Text hinter dem Namen ist ihr *Argument*, etwa ein Titel oder eine URL.
- **Begrenzung**: Eine Direktive steht zwischen zwei Zeilen aus mindestens drei Backticks oder aus mindestens drei Doppelpunkten. Beides bedeutet dasselbe. Doppelpunkte eignen sich für einen Inhalt aus Markdown, etwa den einer Hinweisbox: Andere Werkzeuge wie Github zeigen ihn dann als Text statt als Code. Backticks eignen sich für eine Formel. Lassen Sie eine Leerzeile über einer Begrenzung aus Doppelpunkten, wenn ihr eine Liste, ein Zitat oder eine Tabelle vorausgeht. Sonst nähmen diese die Begrenzung auf.
- **Verschachtelung**: Die schließende Zeile ist mindestens so lang wie die öffnende. Eine Direktive enthält deshalb eine Direktive oder einen Codeblock mit kürzerer Begrenzung oder mit der anderen Art von Begrenzung.
- **Optionen**: Sie folgen unmittelbar auf die öffnende Zeile. Ihre Zeilen haben die Form `:key: value` oder stehen in der Form `key: value` zwischen zwei Zeilen aus `---`. Beginnt eine Textzeile wie eine Option, folgt sie auf eine Leerzeile.
- **Strenge**: Eine Option, die Myst kennt, Blyss aber nicht nutzt, ändert nichts. Beispiele sind `icon` einer Hinweisbox und `height` eines Bildes. Der Build und `blyss check` warnen vor einer solchen Option, damit für Myst geschriebene Texte unverändert bauen. Jede andere Option (etwa eine falsch geschriebene) stoppt den Build mit einer Meldung, die die Datei nennt. Dasselbe gilt für ein Bild ohne URL und für ein ungültiges `width` oder `align`. Auch ungültige Spalten eines Rasters und eine Karte mit URL, aber ohne Titel stoppen den Build. Die Optionen einer Komponente sind ihre Einstellungen: Die Komponente prüft die Werte derer, die sie kennt, und ignoriert jeden anderen Namen. Prüfen Sie also die Schreibweise einer Einstellung, die nichts bewirkt.
- **Andere Namen**: Eine Begrenzung mit einem anderen Namen in geschweiften Klammern bleibt, was sie in Markdown ist: zwischen Backticks ein Codeblock, zwischen Doppelpunkten Text.

Direktiven funktionieren in jedem Markdown-Text, auch in einer Liste, einem Zitat oder einer anderen Direktive. Das gilt auch für Diagramme und Komponenten, mit zwei Ausnahmen. Im Text einer Komponente bleiben sie Code. In einer Karte mit einer URL stoppen sie den Build.



## Rollen

Eine *Rolle* ist eine Direktive für eine Stelle innerhalb einer Zeile: Ein Name in geschweiften Klammern steht vor einem Text in Backticks. Wie in [Myst](https://mystmd.org/guide/roles) schreiben diese Rollen, wofür Markdown keine Zeichen hat:

| Rolle | Markdown | Ergebnis |
| --- | --- | --- |
| `{abbr}` | `` {abbr}`HTML (HyperText Markup Language)` `` | {abbr}`HTML (HyperText Markup Language)` |
| `{kbd}` | `` {kbd}`Strg` + {kbd}`C` `` | {kbd}`Strg` + {kbd}`C` |
| `{sub}` | `` H{sub}`2`O `` | H{sub}`2`O |
| `{sup}` | `` 20 m{sup}`2` `` | 20 m{sup}`2` |
| `{del}` | `` {del}`alt` `` | {del}`alt` |
| `{u}` | `` {u}`unterstrichen` `` | {u}`unterstrichen` |
| `{sc}` | `` {sc}`Kapitälchen` `` | {sc}`Kapitälchen` |

- **Lange Namen** bedeuten dasselbe: `{abbreviation}`, `{keyboard}`, `{subscript}`, `{superscript}`, `{delete}`, `{strike}`, `{underline}` und `{smallcaps}`.
- **Abkürzungen**: Die Bedeutung in Klammern am Ende erscheint, wenn die Maus auf der Abkürzung ruht. Wer keine Maus nutzt, übersieht sie womöglich. Schreiben Sie eine wichtige Bedeutung deshalb im Text aus.
- **Markdown in einer Rolle**: `{abbr}` und `{kbd}` enthalten reinen Text, die anderen Markdown, etwa `` {del}`ein *alter* Text` ``.
- **Unterstrichener Text** sieht für viele wie ein Link aus. Verwenden Sie ihn sparsam.
- **Kapitälchen** sind ein `span` mit der Klasse `smallcaps`, die `static/assets/css/main.css` gestaltet, denn HTML hat kein Element für sie.

Diese Rollen funktionieren in jedem Markdown-Text, auch in Überschriften und Links. Die Rolle `{math}` schreibt eine [Formel](#formeln); `{ref}`, `{numref}` und `{eq}` schreiben [Verweise](/de/books/blyss/verfassen/labels-nummern-referenzen/#verweise). Eine [Quellenangabe](#quellenangaben) hat die Rolle `{cite}`. Jeder andere Name in geschweiften Klammern bleibt im Text, wie er geschrieben ist.



## Quellenangaben

Eine *Quellenangabe* nennt eine Quelle: ein Buch, einen Artikel oder eine Seite einer anderen Website. Wie in [Myst](https://mystmd.org/guide/citations) ist sie eine Rolle mit dem Schlüssel der Quelle. Blyss zeigt an dieser Stelle die Verfassenden und das Jahr. Die Quellen einer Seite listet es unter ihrem Text auf, vor den Fußnoten:

| Markdown | Ergebnis |
| --- | --- |
| `` {cite}`knuth1984` erklärt es. `` | {cite}`knuth1984` erklärt es. |
| `` Das ist erklärt {cite:p}`knuth1984`. `` | Das ist erklärt {cite:p}`knuth1984`. |
| `` {cite:p}`{siehe}knuth1984{S. 99}; kernighan1988` `` | {cite:p}`{siehe}knuth1984{S. 99}; kernighan1988` |

- **Im Satz**: `{cite}` und `{cite:t}` bedeuten dasselbe.
- **In Klammern**: `{cite:p}` setzt die Quellenangabe in Klammern.
- **Mehrere Quellen** stehen in einer Rolle, getrennt durch ein Semikolon oder ein Komma.
- **Wörter davor und danach**: Sie stehen in geschweiften Klammern vor und nach einem Schlüssel, etwa "siehe" und die Seite.

Diese Rollen funktionieren in den Texten von Seiten, Beiträgen und Dokumenten, auch in Überschriften und Fußnoten. Anderswo bleibt eine Quellenangabe, wie sie geschrieben ist: in den Texten der Komponenten, des Heros und des Overlays, in einem Linktext und in einer Bildbeschreibung.


### Quellen

Die Quellen stehen in Dateien mit der Endung `.bib`, im Format Bibtex. Literaturverwaltungen wie Zotero schreiben sie, und viele Zeitschriften bieten den Eintrag eines Artikels an:

```bibtex
@article{knuth1984,
  author  = {Knuth, Donald E.},
  title   = {Literate Programming},
  journal = {The Computer Journal},
  volume  = {27},
  number  = {2},
  pages   = {97--111},
  year    = {1984},
  doi     = {10.1093/comjnl/27.2.97}
}
```

- **Dateien**: Legen Sie die Dateien in `_content/bib/` ab, wie der Starter seine `sources.bib`. Die Texte aller Sprachen teilen sich die Quellen: Jede braucht nur einen Eintrag, egal wie viele Texte sie nennen. Blyss liest auch die `.bib`-Dateien in den anderen Ordnern von `_content/`, etwa eine neben den Dokumenten eines Buches. Es veröffentlicht keine davon.
- **Schlüssel**: Das Wort nach der öffnenden Klammer ist der Schlüssel, hier `knuth1984`; Groß- und Kleinschreibung zählen. Der Digital Object Identifier (DOI) eines Eintrags funktioniert anstelle seines Schlüssels. Blyss sucht ihn nur in den Dateien und holt nichts von anderen Servern.
- **Fehler**: Eine Quellenangabe ohne Quelle stoppt den Build, ebenso ein fehlerhafter Eintrag. Die Meldung nennt die Datei. Haben zwei verschiedene Quellen denselben Schlüssel, zählt die letzte, und der Build und `blyss check` warnen davor. Sie warnen auch vor einem `crossref`, das keinen Eintrag nennt.
- **Stil**: Die Liste folgt dem Stil der American Psychological Association (APA), behält aber die Reihenfolge des Textes. Ein Eintrag zeigt, was eine Quelle hat: Verfassende oder Herausgebende, Jahr, Titel, Zeitschrift oder Buch, Band, Seiten, Auflage, Verlag und DOI oder URL. Andere Felder wie `note` und `abstract` lässt er weg.
- **Strukturierte Daten**: Das JSON-LD der Seite nennt jede Quelle in der `citation` ihres Textes, mit den meisten Angaben der Liste. Der Typ des Eintrags bestimmt den Typ von Schema.org: `@article` und `@inproceedings` werden zu `ScholarlyArticle`, `@book` zu `Book`, `@incollection` zu `Chapter` und `@phdthesis` zu `Thesis`. Ein Eintrag wie `@misc` wird zu `CreativeWork`. Ein DOI identifiziert seine Quelle (`@id`): Programme erkennen dieselbe Quelle so auch in anderen Texten und auf anderen Websites.
- **LaTeX in einem Eintrag**: Akzente wie `{\"o}` werden zu Buchstaben, und `$…$` enthält eine Formel.
- **Wörter**: Die Labels jeder Sprache in `blyss.config.js` benennen die Liste (`references`) und liefern ihre Abkürzungen, etwa `citationPages` für "S.". Die Regeln für die Klasse `references` in `static/assets/css/main.css` gestalten sie.
- **Inhaltsverzeichnis**: Es zeigt die Liste kursiv, denn sie ist kein Abschnitt des Textes. Dafür sorgt die Regel für die Klasse `back-matter` in `main.css`.



## Fußnoten

Eine Fußnote hat einen Namen in eckigen Klammern hinter einem Zirkumflex[^name]. Ihr Text folgt diesem Namen und einem Doppelpunkt auf einer eigenen Zeile, irgendwo in der Datei. Blyss nummeriert die Fußnoten in der Reihenfolge ihrer ersten Verweise[^reihenfolge]. Unter dem Text listet es sie auf, jede mit einem Link zurück.

[^name]: Diese Fußnote ist als `[^name]: Diese Fußnote …` geschrieben. Ihr Name kann ein Wort oder eine Zahl sein.
[^reihenfolge]: Die Namen spielen für die Nummern keine Rolle, und auf eine Fußnote können mehrere Stellen verweisen.

    Ein weiterer Absatz einer Fußnote ist um vier Leerzeichen eingerückt.

Seiten, Beiträge und Dokumente haben Fußnoten; die Texte der Komponenten, des Heros und des Overlays haben keine.

Namen enthalten keine Leerzeichen. Eine Definition ohne Verweis entfällt; ein Verweis ohne Definition bleibt unverändert, ebenso ein Verweis in einem Linktext oder einer Bildbeschreibung. Die Labels `footnotes` und `backToText` stellen die Beschriftungen für Screenreader bereit.
