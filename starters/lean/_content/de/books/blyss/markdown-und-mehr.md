---
title: Markdown und mehr
description: Die Grundlagen von Markdown, und was Blyss ihnen hinzufügt, und woher.
order: 1
translationKey: blyss-markdown-and-more
---

Jede Seite, jeder Beitrag und jedes Dokument einer Blyss-Website ist eine Markdown-Datei. Dieses Dokument fasst zuerst reines Markdown zusammen, dann die Obermenge, die Blyss darüber hinaus liest.



## Markdown in Kürze

Markdown ist reiner Text, der sich so, wie er ist, gut liest und zu HTML wird. John Gruber hat es 2004 mit Hilfe von Aaron Swartz geschaffen; seine Website [daringfireball.net](https://daringfireball.net/) enthält die ursprüngliche Beschreibung der Syntax. Commonmark, auf [commonmark.org](https://commonmark.org/), legt sie eindeutig fest und bietet eine kurze Hilfe und ein Tutorial von zehn Minuten. Blyss folgt Commonmark.

| Schreiben Sie | für |
| --- | --- |
| `*kursiv*` oder `_kursiv_` | *kursiv* |
| `**fett**` oder `__fett__` | **fett** |
| `` `Code` `` | `Code` |
| `[einen Link](https://example.com/)` | [einen Link](https://example.com/) |
| `![eine Beschreibung](/assets/img/a.svg)` | ein Bild |
| `# Überschrift 1` bis `###### Überschrift 6` | Überschriften in sechs Ebenen |
| `> Ein Zitat` | ein Blockzitat |
| `- Ein Punkt` oder `* Ein Punkt` | eine Aufzählung |
| `1. Ein Punkt` oder `1) Ein Punkt` | eine nummerierte Liste |
| `---` oder `***` auf einer eigenen Zeile | eine horizontale Linie |

Einige Regeln vervollständigen das Bild:

- **Absätze**: Eine Leerzeile trennt zwei Absätze. Ein Zeilenumbruch innerhalb eines Absatzes ist ein Leerzeichen, außer die Zeile endet auf einen Backslash oder auf zwei Leerzeichen.
- **Codeblöcke**: Ein Codeblock steht zwischen zwei Zeilen aus drei Backticks oder ist um vier Leerzeichen eingerückt. Das Wort nach den öffnenden Backticks nennt seine Sprache.
- **Verschachtelung**: Ein Listenpunkt oder ein Zitat enthält weitere Blöcke, etwa eine verschachtelte Liste, wenn sie darunter eingerückt sind.
- **Verweise**: `[ein Link][1]`, mit `[1]: https://example.com/` auf einer eigenen Zeile irgendwo in der Datei, hält lange URLs aus dem Text heraus.
- **Links zu anderen Websites**: Ein Link, dessen URL mit `http://`, `https://` oder `//` beginnt und von `site.baseUrl` wegführt, öffnet sich in einem neuen Tab: Blyss gibt ihm `target=_blank` und `rel=noopener`, im Inhalt, in den Vorlagen, in der Navigation und in den Komponenten gleichermaßen. Ein Link in HTML mit einem eigenen `target` behält es; einer mit einem eigenen `rel` erhält darin `noopener`, außer ihm geht auf der Seite ein `<svg>`, ein `<math>` (etwa das einer Formel), ein `<select>`, ein `<noscript>`, ein `<frameset>` oder ein `<col>` voraus, nach dem Browser HTML unterschiedlich lesen können: Dann bleibt er unverändert.
- **Maskierung**: Ein Backslash vor einem Satzzeichen, wie in `\*`, zeigt dieses Zeichen so, wie es ist.
- **HTML**: HTML im Markdown bleibt, wie es ist.

Überschriften in einem Dokument beginnen auf der zweiten Ebene: Der Titel im Front Matter ist die erste.



## Die Obermenge von Blyss

Blyss liest Markdown mit [marked](https://marked.js.org/) und erweitert es um Konventionen, die sich anderswo bewährt haben. Es erfindet wenig selbst: Schreibt ein anderes Werkzeug etwas bereits auf eine bestimmte Weise, schreibt Blyss es genauso, damit ein Text übertragbar bleibt und sich auf Github, in einem Editor und in anderen Werkzeugen gut liest. Wo es eine Konvention liest, ist es streng: Ein Fehler hält den Build mit einer Meldung an, die die Datei nennt, statt auf der Website zu erscheinen.


### Front Matter

Jede Datei beginnt mit *Front Matter*, wie es [Jekyll](https://jekyllrb.com/docs/front-matter/) eingeführt hat: Zeilen aus `key: value` zwischen zwei Zeilen aus `---`, etwa der `title`, die `description` und der `translationKey`, der die Sprachen eines Textes verbindet. Blyss liest eine einfache Teilmenge von YAML: jedes Feld auf einer eigenen Zeile, mit Listen und Gruppen von Feldern eingerückt unter einem Feld ohne Wert. Siehe [Seiten und Beiträge](/de/books/blyss/verfassen/seiten-und-beitraege/#front-matter-und-urls).


### Github Flavored Markdown

[Github Flavored Markdown](https://github.github.com/gfm/) ist Commonmark mit einigen Ergänzungen, die die meisten Markdown-Editoren kennen. Blyss liest sie alle:

- **Tabellen** aus Zellen zwischen senkrechten Strichen, wie oben, mit einer Zeile aus Bindestrichen unter der Kopfzeile.
- **Durchstreichen** zwischen Tilden: `~~alt~~` ergibt ~~alt~~.
- **Autolinks**: Eine bloße URL wie https://example.com/ wird zum Link.
- **Aufgabenlisten**: Ein Listenpunkt, der mit `[ ]` oder `[x]` beginnt, zeigt ein Kontrollkästchen.
- **Alerts**: Ein Zitat, das mit `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` oder `[!CAUTION]` beginnt, wird zur Hinweisbox.
- **Überschriften-IDs**: Jede Überschrift eines Dokuments erhält eine ID aus ihrem Text, wie auf Github, sodass Links zu ihr auf beiden gleich aussehen.

Die Fußnoten von Github, ein Name in eckigen Klammern nach einem Zirkumflex, gehen auf [PHP Markdown Extra](https://michelf.ca/projects/php-markdown/extra/) und [Pandoc](https://pandoc.org/MANUAL.html#footnotes) zurück. Blyss nummeriert sie in der Reihenfolge ihrer Verweise und listet sie unter dem Text auf.


### Myst

[Myst](https://mystmd.org/), kurz für Markedly Structured Text, bringt die Struktur wissenschaftlichen Schreibens nach Markdown. Es hat sie von reStructuredText und Sphinx übernommen, den Werkzeugen der Python-Dokumentation. Blyss liest drei seiner Ideen:

- **Direktiven**: ein umzäunter Block, der eine Direktive in einfachen geschweiften Klammern nennt, mit Optionen unter dem öffnenden Zaun. Blyss kennt die Hinweisboxen, etwa `{note}` und `{warning}`, sowie `{image}`, `{figure}`, `{math}`, `{grid}` und `{card}`; die Komponenten des Starters ergänzen `{mermaid}` und [`{anywidget}`](/de/books/blyss/komponenten/#widgets). Ein Zaun aus Doppelpunkten enthält Markdown, das andere Werkzeuge als Text zeigen.
- **Rollen**: ein Wort in geschweiften Klammern vor einem Code-Abschnitt. `{math}` schreibt eine Formel; `{ref}`, `{eq}` und `{numref}` schreiben Verweise. Andere wie `{abbr}` und `{kbd}` schreiben, [wofür Markdown keine Zeichen hat](/de/books/blyss/verfassen/markdown-wuerze/#rollen).
- **Labels und Referenzen**: Eine Zeile `(label)=` über einem Block, oder die Option `label`, benennt ein Element. Ein Link ohne Text zu diesem Label, etwa `[](#fig-rings)`, zeigt seine Nummer oder seinen Namen.

Jeder andere Name in geschweiften Klammern bleibt, was er in Markdown ist, sodass ein Myst-Text mit Direktiven, die Blyss nicht kennt, trotzdem gebaut wird. [Der Myst-Kompass](/de/books/myst/) führt auf, was Blyss von Myst liest und was geplant ist, und erzählt, warum es Myst folgt.

Umgekehrt können Myst und [Jupyter Book 2](https://jupyterbook.org/), das darauf aufbaut, das Markdown einer Website von Blyss lesen, die dann eine `myst.yml` neben `blyss.config.js` braucht. Myst sucht eine Datei wie `/assets/img/hafen.jpg` im Ordner der Website, während Blyss sie in `static/` ablegt. Mit einem Link dort finden beide sie, unter Linux und Macos:

```bash
ln -s static/assets assets
```

Komponenten der Website und `{recentPosts}` brauchen in Myst gleichnamige Plugins.

#### Mit myst-parser lesen

Blyss liest Markdown mit `marked`. Als experimentelle Option liest es stattdessen `myst-parser`, der Parser der Werkzeuge von Myst: Installieren Sie seine Pakete in der Website und setzen Sie dann `markdown: "myst"` in `blyss.config.js`.

```bash
npm install --save-exact markdown-it-dollarmath@0.5.0 myst-parser@1.8.1
```

Ein Build ohne sie nennt diesen Befehl. `BLYSS_MARKDOWN=myst npx blyss build` probiert die Option aus, ohne die Datei zu ändern, und `BLYSS_MARKDOWN=marked` setzt sie außer Kraft.

Blyss behält seine Direktiven, Rollen, Fußnoten und Komponenten, sodass die Seiten gleich aussehen, mit zwei Ausnahmen:

- Nur `~~Text~~` streicht Text durch, nicht `~Text~`.
- Außerhalb des Texts einer Seite, eines Beitrags oder eines Dokuments, die allein Fußnoten haben, ist eine eingerückte Zeile unter `[^name]: …` Code.

Komponenten, die Markdown im Browser lesen, behalten `marked`. `myst-parser` fügt der Website rund 60 Pakete hinzu, und `npm audit` meldet Sicherheitshinweise zu Paketen, die es voraussetzt: Die zu `markdown-it` 13 und `linkify-it` betreffen Texte, die einen Build absichtlich verlangsamen, und der zu `csv-parse`, das Tabellen in kommagetrennten Werten (CSV) liest, eine Ersetzung des Prototyps. Blyss vertraut seinen Autorinnen und Autoren, die diese Texte schreiben. Eine experimentelle Option kann sich in jeder Version ändern oder entfallen.


### Formeln

Mathematik zwischen Dollarzeichen, `$…$` innerhalb eines Textes und `$$…$$` auf eigenen Zeilen, stammt aus TeX und LaTeX, über Pandoc und Jupyter-Notebooks. [Temml](https://temml.org/) wandelt jede Formel während des Builds in MathML um, sodass der Browser sie ohne Skript zeigt. Die Regeln von Blyss für Dollarzeichen lassen Preise wie $5 und $10 Text bleiben.


### Diagramme

Wie auf Github zeigt ein umzäunter Codeblock in der Sprache `mermaid` ein [Mermaid](https://mermaid.js.org/)-Diagramm. Blyss ergänzt `flowchart` für [flowchart.js](https://flowchart.js.org/) und `vega-lite` für Diagramme von [Vega-Lite](https://vega.github.io/vega-lite/). Ohne Javascript, und überall sonst, wo der Text gelesen wird, erscheint der Code eines Diagramms als Code.


### Komponenten

Die *Komponenten* einer Website, etwa der Slider und die Galerie, sind, was Shortcodes für [Hugo](https://gohugo.io/content-management/shortcodes/) sind: wiederverwendbare Teile, die ein Text platziert. Ein *Komponentenblock* ist eine Direktive mit dem Namen der Komponente, etwa `{componentSlider}`: Seine Optionen sind die Einstellungen dieses einen Vorkommens, sein Inhalt ist der Text. Die Plugins von Myst ergänzen Direktiven auf dieselbe Weise. Siehe [Komponenten](/de/books/blyss/komponenten/#blöcke-pro-verwendung).


### Weiterlesen

[Markdown-Würze](/de/books/blyss/verfassen/markdown-wuerze/) zeigt jede dieser Erweiterungen in Aktion, und [Labels, Nummern, Referenzen](/de/books/blyss/verfassen/labels-nummern-referenzen/) erklärt die Nummerierung von Abbildungen und Formeln.
