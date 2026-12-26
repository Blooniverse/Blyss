---
title: Komponenten
description: Wiederverwendbare Komponenten verwenden, einstellen und entwickeln.
order: 4
translationKey: blyss-components
---

## Komponenten des Starters

Der Starter enthält diese Komponenten. Jedes Dokument des [Demo-Buchs](/de/books/demo/komponenten/) zeigt eine von ihnen in Aktion, mit ihrem Code.

| Komponente | Was sie zeigt | Demo |
| --- | --- | --- |
| `componentMediaPlayer` | Videos, Klänge, Bilder und Texte in einer Wiedergabeliste; siehe [Player](#player) | [Medienplayer](/de/books/demo/komponenten/medienplayer/) |
| `componentVideoPlayer` | eine Liste von Videos | [Videoplayer](/de/books/demo/komponenten/videoplayer/) |
| `componentAudioPlayer` | einen kompakten Player für Klänge | [Audioplayer](/de/books/demo/komponenten/audioplayer/) |
| `componentGallery` | einen Bildstreifen mit Bildunterschriften, den Besuchende durchblättern und vergrößern | [Galerie](/de/books/demo/komponenten/galerie/) |
| `componentSlider` | einen Wertebereich mit markierten Stufen, etwa den Phasen eines Projekts | [Schieberegler](/de/books/demo/komponenten/schieberegler/) |
| `componentMermaid` | Mermaid-Diagramme; siehe [Diagramme und Codeblöcke](#diagramme-und-codeblöcke) | [Mermaid-Diagramme](/de/books/demo/komponenten/mermaid-diagramme/) |
| `componentFlowchart` | Flussdiagramme, gezeichnet von flowchart.js | [Flussdiagramme](/de/books/demo/komponenten/flussdiagramme/) |
| `componentVegaLite` | Vega-Lite-Diagramme | [Vega-Lite-Diagramme](/de/books/demo/komponenten/vega-lite-diagramme/) |
| `componentAnywidget` | Widgets, kleine eigene interaktive Programme; siehe [Widgets](#widgets) | [Widgets](/de/books/demo/komponenten/widgets/) |
| `componentLiveDemo` | Markdown, das Besuchende neben seinem Ergebnis bearbeiten; siehe [Markdown im Browser](#markdown-im-browser) | [Live-Demo](/de/books/demo/komponenten/live-demo/) |
| `componentFlower` | eine experimentelle Blume, die bei jedem Klick ein Blütenblatt verliert | [Blume](/de/books/demo/komponenten/blume/) |

## Aufbau und Verwendung

Eine *Komponente* liegt in `components/<name>/`; ihr Name beginnt mit einem lateinischen Buchstaben und enthält nur lateinische Buchstaben und Ziffern. Zu ihr gehören:

- `<name>.html`: die Vorlage, als einzige Datei benötigt. Sie kann ihre eigene `<name>.css` und `<name>.js` einbinden.
- `<name>.data.js`: optional; sie prüft Einstellungen und bereitet Werte für die Vorlage vor.
- Weitere Dateien, die unter `/components/<name>/` veröffentlicht werden.

Ein Name, der mit `.` oder `_` beginnt, bleibt außen vor: Eine solche Datei oder ein solches Verzeichnis einer Komponente wird nicht veröffentlicht, wo immer es im Verzeichnis der Komponente liegt, und ein solches Verzeichnis in `components/` ist keine Komponente. Verwenden Sie diese Namen für alles, was der Browser nicht braucht: ein Modul, das eine Datendatei importiert, etwa `_helpers.js` neben ihr oder in `components/_shared/` für mehrere Komponenten, oder Notizen wie `_README.md`.

Auch `components/shared/` ist keine Komponente: Es enthält die Browserdateien, die sich mehrere Komponenten teilen, etwa das Skript und das Stylesheet der Player. Der Build veröffentlicht es unter `/components/shared/`, ohne Namen, die mit `.` oder `_` beginnen, und eine Vorlage bindet seine Dateien ein wie ihre eigenen. Eine eigene Komponente kann nicht `shared` heißen.

Eine Komponente erhält ihre Werte und erscheint so:

- `_content/<Sprache>/components/<name>.md` liefert sprachabhängiges Front Matter und Markdown.
- `components.<name>` in `blyss.config.js` liefert die Standardeinstellungen, die ein Block für ein einzelnes Vorkommen überschreibt.
- Eine Vorlage kann `{{<name>}}` verwenden; in Code bleibt der Platzhalter Text.
- In einer Seite, einem Beitrag, einem Dokument oder einem [Fragment](/de/books/blyss/verfassen/seiten-und-beitraege/#fragmente-und-komponenten) zeigt ein [Block](#blöcke-pro-verwendung) die Komponente und kann diesem Vorkommen eigene Werte geben.
- Eine Komponente kann mehrfach auf einer Seite vorkommen.

Die Komponenten des Starters halten ihre sprachabhängigen Standardtexte in `_content/<Sprache>/components/`; `blyss.config.js` erklärt ihre Einstellungen. Die Bilder der Galerie liegen in `static/assets/img/gallery/`. Jedes Vorkommen ist ein eigenständiges Custom Element.

## Komponenten in Hero und Overlay

`_content/<Sprache>/hero.md` und `overlay.md` zeigen die Komponenten der beiden [Bereiche](/de/books/blyss/vorlagen/#hero-und-overlay), wie eine Seite sie zeigt:

- Jede Komponente der Website kann dort stehen, auch die Diagramme und die Live-Demo.
- Ein leerer [Block](#blöcke-pro-verwendung) zeigt eine Komponente unverändert; Optionen und ein Inhalt geben ihr eigene Einstellungen und einen eigenen Text.
- Der Text einer Komponente eines Bereichs steht in ihrem Block: `title` unter den Einstellungen und der Text unter dem zweiten `---`. Ein Block ohne beides zeigt Titel und Text aus `components/<name>.md`, wie jede andere Verwendung der Komponente.
- Die Komponenten erscheinen dort, wo die Datei sie nennt, zwischen ihrem Text und ihren Karten.
- Ein Name in Klammern, der weder eine Komponente noch eine Direktive ist, etwa ein falsch geschriebener, stoppt hier den Build; anderswo bleibt sein Block Code oder Text.
- Eine Zeile `<!--` über einer Komponente und eine Zeile `-->` darunter blenden sie aus, was immer sie enthält: Die Pfeile innerhalb der Zeilen eines Diagramms beenden einen solchen Kommentar nicht, nur eine Zeile, die auf `-->` endet, und ein Kommentar ohne sie stoppt den Build. Die Dateien des Starters enthalten so jede seiner Komponenten mit ihren Einstellungen, den Slider und die Blume mit eigenem Text.
- Jede Sprache hat eigene Dateien; ein Bereich kann sich also zwischen den Sprachen unterscheiden.

Zum Beispiel ein Slider am Ende des deutschen Overlays, mit eigenem Titel und Text:

````markdown
```{componentSlider}
---
title: Fortschritt
start: 0
end: 10
steps:
  - value: 5
    description: Halbzeit
---

Wie weit sind Sie?
```
````

Eine Einstellung, die ein Block auslässt, stammt aus `components.componentSlider` in `blyss.config.js`; die Blöcke des Starters überlassen ihr die Bibliotheken der Diagramme. Die Beschreibung eines Schritts ist hier ein Text, weil die Datei zu einer Sprache gehört; in `blyss.config.js` ist sie ein Objekt mit einem Text für jede Sprache.

Mit 1.0.0 erstellte Websites stellten einen Block mit `regionPosition` über oder unter die Karten seines Bereichs. Der Build stoppt bei der Einstellung: Verschieben Sie den Block an die Stelle, an der der Bereich ihn zeigen soll, und entfernen Sie die Einstellung.

Frühere Websites schalteten die Komponenten eines Bereichs mit `hero.components` und `overlay.components` ein und aus und nannten sie `<name>Hero` und `<name>Overlay`. Der Build stoppt bei jedem dieser Namen und nennt, was stattdessen zu schreiben ist:

1. Nennen Sie jede Komponente eines Bereichs in `hero.md` oder `overlay.md`, in einem Block mit den Einstellungen und dem Text ihrer früheren Variante.
2. Benennen Sie die Einstellungen und Texte, die Seiten weiterhin zeigen, in `components.<name>` und `components/<name>.md` um, und nennen Sie die Komponente `<name>` statt `<name>Hero` und `<name>Overlay`.
3. Zeigen Sie in eigenen Bereichsvorlagen die Datei des Bereichs mit `{{content}}`, wie [Hero und Overlay](/de/books/blyss/vorlagen/#hero-und-overlay) erklärt.

## Blöcke pro Verwendung

Ein *Block* ist eine [Direktive](/de/books/blyss/verfassen/markdown-wuerze/#direktiven) mit dem Namen einer Komponente der Website. Seine Optionen sind die Einstellungen dieses Vorkommens, sein Inhalt ist der Text:

````markdown
```{componentGallery}
---
title: Unsere Reise
heightOverall: 12rem
---

- ![Hafen im Morgenlicht](/assets/img/trip/harbour.jpg) Ankunft im Morgengrauen
- ![Leuchtturm am Abend](/assets/img/trip/lighthouse.jpg)
```
````

Der Text, der in der Galerie einem Bild in seinem Listenpunkt folgt, hier "Ankunft im Morgengrauen", ist der Text dieses Bildes: Die Galerie zeigt ihn unter ihrem Bildstreifen, solange das Bild in der Mitte steht, und unter dem vergrößerten Bild.

Für einen Block gilt:

- Optionen stehen zwischen zwei Zeilen aus `---`, wie oben, oder als Zeilen der Form `:key: value`, etwa `:heightOverall: 12rem`; sie dürfen fehlen, ebenso der Inhalt.
- Sie ergänzen die Felder der Textdatei und ersetzen gleichnamige Felder; zugleich überschreiben sie gleichnamige Einstellungen aus `blyss.config.js`.
- JSON-Werte wie `5`, `true`, `"5"` und `[1, 2]` behalten ihren Typ; andere Werte sind Text.
- Zwischen zwei Zeilen aus `---` enthält eine Option ohne Wert die Liste oder die Gruppe von Feldern in den Zeilen darunter, wie die `steps` des Sliders oben; siehe [Front Matter](/de/books/blyss/verfassen/seiten-und-beitraege/#front-matter-und-urls).
- Der Markdown-Text ersetzt den der Textdatei; fehlt er, bleibt dieser erhalten.
- Ein leerer Block, nur seine zwei Begrenzungen, zeigt die Komponente unverändert.
- Ein Block hat kein Argument: Ein Text hinter dem Namen in Klammern stoppt den Build.
- Ungültige Einstellungen stoppen den Build und nennen die Quelldatei.

Blöcke funktionieren überall, wo andere Direktiven es tun, auch in einer Liste, einem Zitat, einem Raster, einer Hinweisbox oder einer Fußnote:

````markdown
::::{grid} 1 1 2
:::{card} Wie scharf?
```{componentSlider}
```
:::
:::{card} Unsere Reise
```{componentGallery}
```
:::
::::
````

Es gibt zwei Ausnahmen:

- Eine Karte mit einer URL ist als Ganzes ein Link, der die Bedienelemente einer Komponente verdecken würde. Deshalb stoppt der Build dort.
- Der Text einer Komponente zeigt keine andere Komponente: Ein Block darin bleibt Code.

Für einen Block, der selbst einen Codeblock enthält, verwenden Sie außen mehr Backticks. Eine Komponente kann nicht heißen wie eine Direktive von Blyss, etwa `card`.

Myst kennt keine Komponenten einer Website, aber seine Plugins ergänzen Direktiven auf dieselbe Weise. Die Syntax ist deshalb dieselbe, während ein Text, den Sie nach Myst mitnehmen, ein Plugin mit einer Direktive dieses Namens braucht.

Mit 1.0.0 erstellte Websites nannten eine Komponente in doppelten geschweiften Klammern, wie es die Vorlagen weiterhin tun. In Markdown stoppt der Build bei einem solchen Block und nennt, was stattdessen zu schreiben ist.

## Vorlagen und Daten der Komponenten

Die Platzhalter der Vorlage erhalten ihre Werte in dieser Reihenfolge; bei gleichen Namen ersetzen spätere Werte frühere:

1. `{{baseUrl}}`, die URL der Website, `site.baseUrl`, und `{{basePath}}`, den Pfad einer Website [unterhalb eines Pfads](/de/books/blyss/bereitstellung/#unterhalb-eines-pfads).
2. Sprachlabels als `{{<key>Label}}`.
3. Einfache Einstellungen als `{{<einstellung>}}`.
4. Front-Matter-Felder wie `{{title}}` und `{{content}}` für den gerenderten Text.
5. Werte der Datendatei.
6. `{{id}}`, eindeutig pro Vorkommen, etwa `componentSlider-1`.

Labels, Einstellungen und Front Matter werden HTML-escaped; Rückgabewerte der Datendatei werden unverändert eingesetzt und müssen bei Bedarf selbst escaped werden. Ein Platzhalter ohne Wert ist leer, etwa für ein Feld, das einem Text fehlt.

Die optionale Datendatei exportiert eine Funktion, die für jede Sprache und jeden Block aufgerufen wird, bevor die vorige Ausgabe gelöscht wird:

```js
export default function ({ settings, languageKey, content, texts, source, frontMatter, escapeHtml, refuse }) {
  const { columns = 2 } = settings;
  if (!Number.isInteger(columns)) throw refuse("columns", columns, "a whole number");
  return { columns, language: `<p>${escapeHtml(languageKey)}</p>` };
}
```

Die Funktion erhält unter anderem:

- `content`: den Text als HTML.
- `source`: den ursprünglichen Text.
- `frontMatter`: die Felder des Front Matters.
- `texts`: die durch `###` eingeleiteten Textabschnitte.
- `basePath`: den Pfad einer Website unterhalb eines Pfads, für URLs, die die Datendatei schreibt.
- `labels`: die Labels der Sprache.
- `renderDocument`: eine Funktion, die das HTML eines Markdown-Texts liefert, gelesen wie der Text einer Seite, eines Beitrags oder eines Dokuments.
- `refuse`: erzeugt einen Fehler zu einer Einstellung, der die Komponente nennt.
- `urlOf`: eine asynchrone Funktion, die die URL der Datei liefert, die eine Einstellung nennt, wie in `await urlOf("cover", cover)`. Sie findet die Datei so, wie [Widgets](#dateien-eines-widgets) ihre finden, veröffentlicht sie bei Bedarf und stoppt den Build, wenn sie fehlt. Mit `{ module: true }` als drittem Argument weist sie auch JSX und Typescript ab, die kein Browser ausführen kann, und warnt vor einem Modul, das ein Paket über seinen Namen importiert.
- `block`: ob ein Block in einem Text die Komponente zeigt und nicht die unveränderte Komponente, die jeder Build vorbereitet.

Die Datendatei erhält die Überschreibungen eines Blocks wie gewöhnliche Einstellungen und Texte.

Neben dieser Funktion kann eine Datendatei exportieren:

- `code`: Mit `true` besteht der Text der Komponente aus Code oder Daten, die sie so erhält, wie sie geschrieben sind, und nicht aus Markdown.
- `languages`: die Sprachen der [Codeblöcke](#diagramme-und-codeblöcke), die die Komponente zeigt.
- `directives`: weitere Direktiven, die die Komponente zeigen, etwa solche von Myst. Wie in einem Plugin von Myst hat jede einen `name`. `arg` ist die Einstellung, die der Text hinter dem Namen setzt, `options` nennt die Einstellungen, die die Direktive haben kann, und `ignores` jene Optionen von Myst, die nichts ändern und vor denen der Build warnt. Jede andere Option stoppt den Build; ohne `options` kann eine Direktive jede Einstellung haben.
- `renderer`: siehe [Markdown im Browser](#markdown-im-browser).

So machen es die Widgets des Starters:

```js
export const directives = [{ name: "anywidget", arg: "module", options: ["css", "class"] }];
export const code = true;
```

### Markdown im Browser

Normalerweise wandelt Blyss Markdown einmal in HTML um, wenn es die Website erstellt: Besuchende erhalten fertige Seiten. Einige Komponenten müssen das später erledigen, im Browser der Besuchenden, weil das Markdown erst dort entsteht. Die Live-Demo ist eine davon: Sie zeigt das Ergebnis eines Textes, während Besuchende ihn tippen. Für eine solche Komponente veröffentlicht Blyss seinen *Renderer*, den Teil von Blyss, der Markdown in HTML umwandelt. So sieht ein Text im Browser genau so aus wie derselbe Text auf einer Seite.

Für Autorinnen und Autoren heißt das:

- Sie müssen nichts tun: Die Live-Demo funktioniert, wie sie ist.
- Der Renderer umfasst rund 1 MB Javascript. Browser laden ihn nur auf einer Seite mit einer solchen Komponente und erst, wenn die Komponente ihn braucht.
- Eine Website ohne eine solche Komponente veröffentlicht den Renderer nicht. Die Startseiten des Starters zeigen die Live-Demo: Entfernen Sie den Block `{componentLiveDemo}` in jeder Sprache aus `pages/index.md`, um auf ihn zu verzichten.

Wer eine Komponente entwickelt, fordert den Renderer mit einer Zeile in der Datendatei der Komponente an:

```js
export const renderer = true;
```

Der Build veröffentlicht dann die Module, mit denen er selbst Markdown liest, samt ihren Bibliotheken unter `/components/blyss-renderer/`. Ein Skript der Komponente importiert den Renderer von dort:

```js
const { renderDocument, withBasePath, withExternalLinks } = await import("../blyss-renderer/renderer.js");
const html = withBasePath(withExternalLinks(renderDocument(markdown, "this text", labels), baseUrl), basePath);
```

- `renderDocument(markdown, name, labels)` liefert dasselbe HTML wie die gleichnamige Funktion der Datendatei. `name` benennt den Text in einer Fehlermeldung, `labels` sind die einer Sprache.
- `withExternalLinks(html, baseUrl)` öffnet Links zu anderen Websites in einem neuen Tab, wie der Build es auf jeder Seite tut.
- `withBasePath(html, basePath)` ergänzt URLs, die mit `/` beginnen, um den Pfad einer Website unterhalb eines Pfads.
- Ein Text, der sich nicht lesen lässt, wirft einen Fehler mit der Meldung des Builds.

Importieren Sie den Renderer erst, wenn das Skript ihn braucht, wie die Live-Demo es tut, da er groß ist. Er wird unter der Lizenz von Blyss, der GPL-3.0, veröffentlicht, zusammen mit den Lizenzen von marked, Temml und highlight.js.

## Player

Der Starter enthält drei Player, die eine Wiedergabeliste Element für Element abspielen:

- `componentVideoPlayer`: Videos aus Dateien, Streams, von Youtube und Vimeo.
- `componentAudioPlayer`: Audiodateien und Streams.
- `componentMediaPlayer`: all dies, dazu Bilder und Texte.

Die [Demo](/de/books/demo/komponenten/medienplayer/) zeigt jeden von ihnen. Der Block eines Players enthält seine Wiedergabeliste: die erste Liste seines Textes, ein Element pro Zeile. Der Text vor der Liste leitet den Player ein.

- Ein Link spielt sein Ziel ab, sein Text ist der Titel des Elements: eine Video- oder Audiodatei, ein Stream in HTTP Live Streaming (HLS) oder Dynamic Adaptive Streaming over HTTP (DASH), deren Dateien auf `.m3u8` und `.mpd` enden, oder ein Video auf Youtube oder Vimeo.
- Nach dem Link ist ein Bild das Vorschaubild des Elements, ein Link auf eine Webvtt-Datei (`.vtt`) seine Untertitel, mit dem Linktext als Namen, und der Rest seine Bildunterschrift. Der Name der Datei kann die Sprache der Untertitel angeben, wie `dawn.de.vtt`; sonst sind sie in der Sprache der Seite. Hat ein Element Untertitel in mehreren Sprachen, schaltet die Schaltfläche für Untertitel von einer zur nächsten. Untertitel von einer anderen Website brauchen deren Erlaubnis für Cross-Origin Resource Sharing (CORS), dann auch das Video.
- Im Medienplayer zeigt ein Bild sich selbst, sein Alternativtext ist sein Titel, und ein Element ohne Link und Bild ist ein Text, der sich selbst zeigt; seine ersten Wörter sind sein Titel, mit höchstens 40 Zeichen. Ein Text darf mehrere Absätze haben: Rücken Sie jeden weiteren nach einer Leerzeile unter seinem Element ein. Die Wiedergabeliste des Medienplayers nennt vor dem Titel jedes Elements dessen Typ: Video, Audio, Stream bei HLS und DASH, Bild oder Text. Unter seinem Bildschirm nennt der Medienplayer das Element, das gerade läuft, mit seiner Bildunterschrift, außer bei einem Text, den der Bildschirm vollständig zeigt.

```markdown
- [Morgengrauen](/assets/media/dawn.mp4) ![Ein See im Morgengrauen](/assets/img/dawn.jpg) Der Himmel wird blau [Deutsch](/assets/media/dawn.de.vtt) [Englisch](/assets/media/dawn.en.vtt)
- [Ein Livestream](https://example.com/live/index.m3u8)
- [Ein Video auf Youtube](https://www.youtube.com/watch?v=aqz-KE-bpKQ)
```

Ein Player lehnt ein Element ab, das er nicht abspielen kann, wie der Audioplayer ein Video auf Youtube, und hält den Build an. Ohne Javascript bleibt die Wiedergabeliste eine Liste von Links. Eine Datei einer anderen Website oder einen Stream lädt ein Player erst, wenn Besuchende ihn abspielen.

Jeder Player zeigt einfache oder vollständige Bedienelemente, stets in einer Zeile. Einfache Bedienelemente spielen ab und halten an, springen zum nächsten oder vorigen Element, setzen die Position, schalten stumm und regeln die Lautstärke; im Video- und im Medienplayer zeigen sie auch Untertitel und Vollbild. Vollständige Bedienelemente fügen Geschwindigkeit, zufällige Reihenfolge, Wiederholung und Bild im Bild hinzu, dazu eine Schaltfläche, die die Wiedergabeliste zeigt und verbirgt. Untertitel, Wiederholung, zufällige Reihenfolge, Geschwindigkeit und Bild im Bild liegen im Einstellungsmenü, das die Schaltfläche mit dem Zahnrad am rechten Ende der Zeile öffnet, vor dem Vollbild; bei einfachen Bedienelementen erscheint das Zahnrad nur für ein Element mit Untertiteln. Ist die Zeile zu schmal, etwa auf einem Smartphone, verschwinden die Zeit, der Ton und die Schaltfläche der Wiedergabeliste hinter einer Schaltfläche mit einem Pfeil, die sie anstelle der übrigen Bedienelemente zeigt.

Diese Einstellungen gelten im Block für einen Player und in `blyss.config.js` für alle:

| Einstellung | Werte |
| --- | --- |
| `mode` | `inline`, der Standard, zeigt den Player in der Seite; `modal` zeigt an seiner Stelle eine Schaltfläche, mit dem ersten Vorschaubild, falls ein Element eines hat, die den Player in einem Overlay öffnet |
| `controls` | `simple`, der Standard des Video- und des Audioplayers, oder `full`, der des Medienplayers |
| `showPlaylist` | ob die Wiedergabeliste zu Beginn zu sehen ist; mit `false` ist sie anfangs verborgen, und die Schaltfläche der Wiedergabeliste zeigt sie, auch bei einfachen Bedienelementen |
| `width` | `auto`, der Standard, oder eine CSS-Länge wie `40rem` oder `80%`: die Breite des Players in der Seite oder seines Overlays |
| `height` | `auto`, der Standard, oder eine CSS-Länge ohne `%`: die Höhe des Bildschirms in der Seite und im Overlay; nicht für den Audioplayer |
| `aspectRatio` | Breite und Höhe des Bildschirms, etwa `16/9`, solange `height` `auto` ist; nicht für den Audioplayer |
| `repeat` | `off`, `all`, um die Wiedergabeliste nach ihrem letzten Element neu zu beginnen, oder `one`, um jedes Element zu wiederholen |
| `autoplayNext` | ob das nächste Element spielt, sobald eines endet |
| `shuffle` | ob ein Player seine Elemente in zufälliger Reihenfolge spielt |
| `imageDuration`, `textDuration` | wie lange der Medienplayer ein Bild oder einen Text zeigt, etwa `6s` |
| `textStyle` | `plain`, der Standard, oder `statement`: Der Medienplayer zeigt einen Text zentriert, in Buchstaben, die mit dem Bildschirm wachsen, auf dem Farbverlauf des Themes |
| `libraryHls`, `libraryDash` | die URLs von hls.js und dash.js |

Mit `width: auto` füllt ein Player seinen Platz in der Seite, und sein Overlay passt sich dem Fenster an. Besuchende schließen das Overlay mit seiner Schaltfläche oder Esc, was den Player anhält. Ebenso hält das Schließen des Overlays der Website die Player darin an. Liegt der Fokus im Medienplayer, spielt die Leertaste oder `k` ab und hält an, die Pfeiltasten nach links und rechts springen fünf Sekunden zurück und vor, die nach oben und unten ändern die Lautstärke, `m` schaltet stumm, `f` zeigt Vollbild, `c` die Untertitel, und `n` und `p` springen zum nächsten und vorigen Element.

Ein Video auf Youtube oder Vimeo zeigt statt seines Players einen Hinweis: Die Seite sendet nichts an Youtube oder Vimeo, bis Besuchende dem Laden zustimmen. Ein Bild von Youtube oder Vimeo, etwa deren Bild eines Videos, stoppt den Build: Nehmen Sie eine Kopie auf Ihrer Website als Vorschaubild. Der Player von Youtube kommt von `youtube-nocookie.com`. Die Texte jedes Players, darunter seine Beschriftungen und dieser Hinweis, stehen in `_content/<Sprache>/components/`.

Die meisten Browser spielen diese Streams nur mit hls.js und dash.js ab, die ein Player lädt, wenn ein Stream spielt. Sie kommen standardmäßig von Jsdelivr; wie Sie sie selbst hosten, steht unter [Diagrammbibliotheken selbst hosten](#diagrammbibliotheken-selbst-hosten).

## Diagramme und Codeblöcke

Der Starter enthält drei Diagrammkomponenten, jede für die freistehenden Codeblöcke ihrer Sprachen:

- Mermaid: `mermaid`. Auch die Direktive `{mermaid}` von Myst zeigt ein solches Diagramm und kann `title` und `theme` haben.
- flowchart.js: `flowchart` oder `flow`.
- Vega-Lite: `vega-lite`.

Beispiele stehen unter [Markdown-Würze](/de/books/blyss/verfassen/markdown-wuerze/#diagramme). Der Browser lädt jede Bibliothek erst, wenn ein Diagramm nahe am Fenster ist oder sein Overlay geöffnet wird; ohne Javascript oder wenn das Zeichnen scheitert, bleibt der Code sichtbar. Die Fehlermeldung und bei Flussdiagrammen `yes` und `no` stehen in den sprachabhängigen Komponententexten.

Die Einstellungen und Bibliotheks-URLs jedes Diagramms erklärt `blyss.config.js`. Ein Block namens `{componentMermaid}` etwa gibt einem Diagramm einen Titel und Einstellungen, gefolgt von seinem Code. Vega-Lite erwartet JSON und stoppt den Build, wenn es ungültig ist; `"width": "container"` macht ein Diagramm so breit wie den Text. Diagramme übernehmen die Schrift ihrer Umgebung; die Farbe der Flussdiagramme steht in `components/componentFlowchart/componentFlowchart.css`.

Eine Komponente kann Sprachen von Codeblöcken beanspruchen, indem ihre Datendatei `languages` exportiert, etwa `export const languages = ["mermaid"];`:

- Der Code kommt unverändert als `source` und escaped als `{{content}}`; `texts` ist leer.
- Der gewöhnliche Codeblock verwendet die Einstellungen und den Text der Komponente; ein benannter Block liefert Überschreibungen.
- Eine Sprache kann nur einer Komponente gehören, und `languages` muss eine Liste von Wörtern sein.
- Ein solcher Codeblock zeigt seine Komponente auch in einer Liste, einem Zitat oder einer Direktive, aber nicht in einer Karte mit einer URL, bei der der Build stoppt.

### Diagrammbibliotheken selbst hosten

Standardmäßig kommen die Bibliotheken von Jsdelivr, das dabei die IP-Adresse der Besuchenden erfährt. Um dies zu vermeiden, kopieren Sie die folgenden Dateien nach `static/assets/` und setzen die passenden Einstellungen in `blyss.config.js` auf ihre lokalen `/assets/...`-URLs:

| Einstellung | Datei und Quelle | Beispiel-URL |
| --- | --- | --- |
| `componentMermaid.library` und `componentLiveDemo.libraryMermaid` | `dist/mermaid.esm.min.mjs` und daneben `dist/chunks/mermaid.esm.min/` aus npm `mermaid@12.3.0` | `/assets/mermaid/mermaid.esm.min.mjs` |
| `componentFlowchart.libraryRaphael` | `raphael.min.js` aus npm `raphael@2.3.0` | `/assets/flowchart/raphael.min.js` |
| `componentFlowchart.libraryFlowchart` | `release/flowchart.min.js` aus [flowchart.js v1.18.1](https://github.com/adrai/flowchart.js/tree/v1.18.1/release) | `/assets/flowchart/flowchart.min.js` |
| `componentVegaLite.libraryVega` | `build/vega.min.js` aus npm `vega@6.4.0` | `/assets/vega/vega.min.js` |
| `componentVegaLite.libraryVegaLite` | `build/vega-lite.min.js` aus npm `vega-lite@6.5.0` | `/assets/vega/vega-lite.min.js` |
| `libraryHls` der Player | `dist/hls.min.mjs` aus npm `hls.js@1.7.5` | `/assets/hls/hls.min.mjs` |
| `libraryDash` der Player | `dist/modern/esm/dash.mediaplayer.min.js` aus npm `dashjs@5.3.0` | `/assets/dash/dash.mediaplayer.min.js` |

`npm pack mermaid@12.3.0` lädt das Paket als Archiv, ohne es zu installieren. Entpacken Sie es und kopieren Sie auch die Mermaid-Chunks in der gleichen relativen Verzeichnisstruktur. Halten Sie beim Aktualisieren Vega und Vega-Lite beziehungsweise Raphaël und flowchart.js aufeinander abgestimmt. Bibliotheks-URLs müssen mit `https://` oder für lokale Dateien mit `/` beginnen. Bei einer Website unterhalb eines Pfads setzen die Komponenten diesen Pfad vor eine URL, die mit `/` beginnt.

## Widgets

Ein *Widget* ist ein Modul in Javascript, das seinen Platz auf einer Seite mit etwas Eigenem füllt, etwa einem Formular, einem Spiel oder einem Rechner. Es folgt der [Spezifikation von anywidget](https://anywidget.dev/en/afm/), wie Widgets in [Myst](https://mystmd.org/guide/widgets), in Jupyter Book 2 und in Jupyter-Notebooks, sodass ein Modul ihnen allen dienen kann. Die Direktive `{anywidget}` von Myst zeigt es:

````markdown
```{anywidget} /widgets/counter.mjs
:css: /widgets/counter.css

{ "label": "Gäste", "value": 3 }
```
````

- Der Text hinter dem Namen ist der Pfad des Moduls.
- `css` ist der Pfad eines Stylesheets, und `class` nennt Klassen für das Element, das das Widget enthält.
- Der Text enthält die Daten des Widgets, ein Objekt in JSON. Ohne ihn beginnt das Widget ohne Daten.

Der Browser lädt das Modul, wenn das Widget in die Nähe des Fensters kommt. Lässt sich das Widget nicht anzeigen, nennt eine Meldung den Grund, und ohne Javascript steht ein Text an seiner Stelle: Beide stehen in `_content/<Sprache>/components/componentAnywidget.md`. Wie andere Komponenten kann ein Widget nicht in einer Karte mit einer URL stehen.

### Ein Widget schreiben

Das ist die ganze Datei `widgets/counter.mjs`:

```js
export default {
  render({ model, el, signal }) {
    const button = document.createElement("button");
    const show = () => { button.textContent = `${model.get("label")}: ${model.get("value")}`; };
    button.addEventListener("click", () => model.set("value", model.get("value") + 1), { signal });
    model.on("change:value", show);
    show();
    el.append(button);
  }
};
```

- `model` enthält die Daten: `get` liest einen Wert, `set` ändert ihn, und `on` und `off` beginnen und beenden das Lauschen auf Änderungen, wie in `change:value`. Eine Seite behält keine Änderung: Sie beginnt bei jedem Laden mit den Daten ihres Textes. `save_changes` und `send`, die in einem Notebook Python erreichen, bewirken hier nichts.
- `el` ist das Element, das zu füllen ist. Es steht in einem *Shadow Root*: Die Stile des Widgets erreichen die Seite nicht und die der Seite nicht das Widget, bis auf Schrift und Farben.
- `signal` meldet, dass das Widget von der Seite verschwunden ist, für alles, was dann aufzuräumen ist. Myst übergibt es noch nicht.
- Neben `render` kann ein Modul `initialize` exportieren, das davor läuft, oder eine Funktion, die beide zurückgibt.

Ein Modul in Javascript, `.mjs` oder `.js`, ist fertig: Blyss veröffentlicht es unverändert, wie Myst, und ein Browser führt es ohne weitere Hilfe aus. Ein Widget kann auch in JSX oder Typescript geschrieben sein und Pakete von npm wie React verwenden. Dann macht Blyss das Modul daraus: siehe [Widgets mit Paketen und React](/de/books/blyss/komponenten/widgets-mit-paketen/).

### Dateien eines Widgets

Pfade bedeuten dasselbe wie in Myst:

| Pfad | Datei |
| --- | --- |
| `/widgets/counter.mjs` oder `/widgets/counter.js` | im Ordner der Website: hier in `widgets/`, das unter `/widgets/` veröffentlicht wird |
| `/widgets/counter.js`, wenn `widgets/` stattdessen `counter.jsx`, `.tsx` oder `.ts` enthält | das Modul, das Blyss aus dieser Quelle macht |
| `./counter.mjs` oder `counter.mjs` | neben der Markdown-Datei |
| `https://example.org/counter.mjs` | auf einer anderen Website |

- Über Myst hinaus findet ein Pfad, der mit `/` beginnt, auch eine Datei in `static/`, wie jeder Link in Blyss.
- Legen Sie ein Widget aus mehreren Dateien in `widgets/` ab. Myst kopiert nur das Modul, das der Text nennt, deshalb ist ein Modul für beide Werkzeuge eine einzige Datei. Eine Datei an einem anderen Ort, etwa neben dem Text, wird allein und unter einem eigenen Namen veröffentlicht und kann deshalb die Dateien neben ihr nicht laden.
- `directories.widgets` in `blyss.config.js` nennt ein anderes Verzeichnis als `widgets/`. Darin wird ein Name, der mit `.` oder `_` beginnt, nicht veröffentlicht.
- In `blyss.config.js` beginnt ein relativer Pfad im Ordner der Website.
- Eine fehlende Datei stoppt den Build, ebenso eine Datei, die sowohl `widgets/` als auch `static/widgets/` enthalten.

Blyss unterscheidet sich von Myst in drei Punkten:

- **Daten**: Myst liest auch JSON5, etwa Daten mit Kommentaren. Blyss bräuchte dafür eine weitere Abhängigkeit, deshalb stoppt jeder andere Text als JSON den Build. Gewöhnliches JSON funktioniert in beiden.
- **Andere Websites**: Myst kopiert ein Modul von einer anderen Website beim Build. Bei Blyss lädt der Browser der Besuchenden es von dort. Jene Website erfährt so deren IP-Adresse und muss das Laden erlauben. Eine Kopie in `widgets/` vermeidet beides.
- **Quellen**: Myst veröffentlicht nur fertige Module. Blyss macht auch aus [Quellen](/de/books/blyss/komponenten/widgets-mit-paketen/) Module und zeigt, wie ein Widget beiden dient.
