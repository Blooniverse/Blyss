---
title: Jetzt starten
---

<!--
Was auf den Hero der deutschen Startseite folgt: templates/hero.html zeigt diese Datei unter dem Hero, ihren Titel
als Überschrift und ihren Text darunter. Sie enthält Markdown wie hero.md: Text, Direktiven wie das {grid} aus
Linkkarten unten und Komponenten. Sie erscheint nur mit dem Hero, und eine Sprache ohne diese Datei zeigt dort nichts.
Ersetzen Sie diese Texte durch Ihre eigenen, oder löschen Sie die Datei. Hat keine Sprache sie mehr, entfernen Sie
auch den Abschnitt, der sie zeigt, aus templates/hero.html, dessen Platzhalter sonst den Build stoppen.
-->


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


::::{grid} 1 1 3

:::{card} Einstieg
:link: /de/books/blyss/installation/
Ein Befehl erstellt Ihre Website aus diesem Starter: `npx blyss-ssg init meine-website`
:::

:::{card} Github
:link: https://github.com/Blooniverse/Blyss
Der Code, die Issues und die Releases von Blyss – offen für alle.
:::

:::{card} npm
:link: https://www.npmjs.com/package/blyss-ssg
Das Paket `blyss-ssg`, mit seinen Versionen und seinen drei Abhängigkeiten.
:::
