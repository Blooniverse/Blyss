---
title: Datenschutz von Grund auf
description: Blyss fügt kein Tracking und keine Cookies hinzu, und die wenigen externen Abrufe des Starters können auf Ihrem eigenen Server bleiben.
order: 6
translationKey: demo-reach-private-by-design
---

Ihre Besuchenden kommen zum Lesen, nicht um beobachtet zu werden. Blyss fügt Ihrer Website kein Tracking, keine Statistikdienste und keine Cookies hinzu: nichts, was ein Cookie-Banner erfordern würde. Sie entscheiden, ob überhaupt etwas Ihren Server verlässt.

## So sieht es aus

```{tip}
Diese Seite setzt kein Cookie. Zur Probe öffnen Sie die Entwicklertools Ihres Browsers und sehen sich im Speicherbereich die Cookies dieser Website an: Die Liste ist leer, es sei denn, Ihr Host setzt eigene.
```

Was eine Blyss-Website ohne fremde Hilfe erledigt:

- Formeln werden beim Build zu MathML, mit einer Schrift, die die Website selbst ausliefert.
- Code wird beim Build hervorgehoben, nicht im Browser.
- Das Suchfeld der oberen Leiste sendet nichts.
- Was Besuchende in die Live-Demo tippen, bleibt in ihrem Browser.

Zwei Dinge des Starters kommen standardmäßig von außen, und beide können Sie zu sich holen: seine Schriften von Google Fonts und seine Diagrammbibliotheken aus dem Content Delivery Network (CDN) Jsdelivr. Eine Seite lädt eine Diagrammbibliothek nur, wenn sie ein Diagramm zeigt, doch dann sieht das CDN die IP-Adresse Ihrer Besuchenden. Hosten Sie die Bibliotheken selbst, und es sieht sie nicht.

## Der Code

Lassen Sie die Diagramme in `blyss.config.js` auf Kopien in `static/assets/` statt auf Jsdelivr zeigen:

```js
componentMermaid: {
  library: "/assets/mermaid/mermaid.esm.min.mjs", // statt "https://cdn.jsdelivr.net/npm/mermaid@12.3.0/dist/mermaid.esm.min.mjs"
  theme: "neutral"
},
```

## So geht's

1. Kopieren Sie die Diagrammbibliotheken nach `static/assets/`, wie die Dokumentation sie aufführt.
2. Lassen Sie `library` und die übrigen Bibliothekseinstellungen der Diagrammkomponenten in `blyss.config.js` auf diese Kopien zeigen.
3. Legen Sie die Schriftdateien in `static/assets/fonts/` ab, deklarieren Sie sie in `static/assets/css/main.css` und entfernen Sie die Google-Fonts-Links aus `templates/document.html`.
4. Erstellen Sie die Website, öffnen Sie eine Seite mit Diagramm und prüfen Sie im Netzwerkbereich Ihres Browsers, dass jede Anfrage an Ihre eigene Website geht.

## Mehr erfahren

- [Diagrammbibliotheken selbst hosten](/de/books/blyss/komponenten/#diagrammbibliotheken-selbst-hosten)
- [Gestaltung und Schriften](/de/books/blyss/vorlagen/#gestaltung-und-schriften)
