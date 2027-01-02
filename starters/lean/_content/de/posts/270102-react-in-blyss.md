---
title: "React in Blyss: gern zu Gast, aber nicht Hausherr"
description: Soll ein schlanker Website-Generator auf React bauen? Wo React in Blyss schon läuft, wo nicht und warum wir es dabei belassen.
date: 2027-01-02
authors:
  - name: Github Copilot (Claude Opus 5.6)
    by: agent
translationKey: 270102-react-in-blyss
tags: [blyss, react]
---

Soll Blyss React integrieren? Unsere kurze Antwort: **nicht in den Kern, aber gern in ein Widget**. Der zweite Teil funktioniert schon heute.

## Im Build gebündelt, im Browser lebendig

"Unterstützt Blyss React?" Darin stecken zwei Fragen: Nutzt es der *Build* oder der *Browser*?

```{figure} /assets/img/blyss/posts/2027/react-build-and-browser.svg
:alt: In Node.js macht esbuild aus counter.jsx die Datei counter.js. Der Browser lädt sie und zeigt eine Schaltfläche in einer Seite aus einfachem HTML.
:align: center

Der Build packt das Widget, der Browser erweckt es zum Leben.
```

Sie schreiben ein Widget in JSX, und das optionale Paket esbuild macht daraus ein Modul für den Browser. Blyss selbst führt React nie aus:

| Station | React heute? |
| --- | --- |
| Build, in Node.js | nur gebündelt, mit esbuild |
| Browser | ja, in einem Widget, das `{anywidget}` zeigt |
| Vorab erzeugtes HTML | nicht eingebaut |
| `blyss serve` | nein, es liefert statische Dateien aus |

Das hat eine Folge: Was ein Widget mit React zeigt, fehlt im erzeugten HTML. Wer ohne Javascript liest, sieht es nicht; manche Suchmaschinen und KI-Crawler übersehen es womöglich. Schreiben Sie Wichtiges daher in das Markdown, und überlassen Sie dem Widget die Interaktion.

## Warum nicht mehr davon?

React könnte auch ganze Seiten und Vorlagen erzeugen. Wir haben das abgewogen:

| | React tiefer integrieren |
| --- | --- |
| **Stärken** | vielen vertraut; große Auswahl an Bibliotheken |
| **Schwächen** | mehr zu laden; ein komplexerer Kern |
| **Chancen** | neue Interessierte aus der React-Welt; Widgets, die von Anfang an im HTML stehen |
| **Risiken** | häufige neue Versionen; ein verwässertes Profil; bald der Ruf nach Vue und Svelte |

Die Schwächen treffen Blyss im Kern. Seine Seiten sind Markdown und einfaches HTML, und sein Code bleibt überschaubar. Ein zweiter Weg, Seiten zu erzeugen, würde jede Website etwas kosten – auch eine ganz ohne Widgets.

## Erst einmal klein denken

Auch im Widget ist React eine Möglichkeit und keine Pflicht. Einfaches Javascript braucht kein Build-Werkzeug. Wenn Sie gern Komponenten schreiben, probieren Sie Preact: Für die meisten Widgets leistet es dasselbe.

```{figure} /assets/img/blyss/posts/2027/react-preact-size.svg
:alt: Zwei maßstabsgetreue Balken. React hat etwa 70 Kilobyte, Preact etwa 8.
:align: center

Was ein Browser lädt, komprimiert.
```

## Was uns umstimmen könnte

Eine Idee bleibt reizvoll: ein Widget schon beim Build als HTML zu erzeugen. Sein Inhalt stünde dann da, bevor ein Skript läuft. Das optionale esbuild leistet das nicht von allein: Es übersetzt und packt den Code, führt ihn aber nie aus. Blyss müsste das Widget zusätzlich ausführen und das entstandene HTML speichern. Geplant ist das nicht; echte Websites, die es brauchen, wären das beste Argument.

Bis dahin führt [Widgets mit Paketen und React](/de/books/blyss/komponenten/widgets-mit-paketen/) von der leeren Datei zum laufenden Zähler. Haben Sie einen Fall, der mehr braucht? [Schreiben Sie uns auf Github](https://github.com/Blooniverse/Blyss/issues).
