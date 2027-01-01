---
title: Videoplayer
description: Spielen Sie Videos von Ihrer Website, anderen Websites, Youtube und Vimeo sowie Streams als Liste in einem Player ab.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-components-video-player
tags: [komponenten, medien, storytelling]
---

Zeigen Sie Ihre Videos nacheinander in einem einfachen Player: Er spielt Dateien von Ihrer Website oder von anderswo ab, ebenso Videos auf Youtube und Vimeo. Auch Streams in HTTP Live Streaming (HLS) und Dynamic Adaptive Streaming over HTTP (DASH) versteht er. Besuchende starten, pausieren, springen weiter und wählen ein Element aus der Wiedergabeliste darunter.

## So sieht es aus

Ein Tag am See in zwei Clips. Der erste hat Untertitel: Schalten Sie sie im Einstellungsmenü ein, das die Schaltfläche mit dem Zahnrad öffnet.

```{componentVideoPlayer}
---
title: Vom Morgen bis zum Abend
---

- [Morgengrauen](/assets/media/blyss/books/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/blyss/books/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau [Deutsch](/assets/media/blyss/books/demo/dawn.de.vtt)
- [Abenddämmerung](/assets/media/blyss/books/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/blyss/books/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
- [Big Buck Bunny auf Youtube](https://www.youtube.com/watch?v=aqz-KE-bpKQ) Der offene Film der Blender Foundation
```

Das Video auf Youtube spielt erst, wenn Sie zustimmen, den Player von Youtube zu laden: Bis dahin sendet die Seite nichts an Youtube.

### In einem Overlay

Mit `mode: modal` wartet der Player hinter einer Schaltfläche mit dem ersten Vorschaubild und öffnet sich in einem Overlay. Hier ist das Overlay 40rem breit, mit einem 18rem hohen Bildschirm und vollständigen Bedienelementen:

```{componentVideoPlayer}
---
title: Der See in einem Overlay
mode: modal
width: 40rem
height: 18rem
controls: full
---

- [Morgengrauen](/assets/media/blyss/books/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/blyss/books/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau
- [Abenddämmerung](/assets/media/blyss/books/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/blyss/books/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
```

## Der Code

````markdown
```{componentVideoPlayer}
---
title: Vom Morgen bis zum Abend
---

- [Morgengrauen](/assets/media/blyss/books/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/blyss/books/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau [Deutsch](/assets/media/blyss/books/demo/dawn.de.vtt)
- [Abenddämmerung](/assets/media/blyss/books/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/blyss/books/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
- [Big Buck Bunny auf Youtube](https://www.youtube.com/watch?v=aqz-KE-bpKQ) Der offene Film der Blender Foundation
```
````

Und der Player im Overlay:

````markdown
```{componentVideoPlayer}
---
title: Der See in einem Overlay
mode: modal
width: 40rem
height: 18rem
controls: full
---

- [Morgengrauen](/assets/media/blyss/books/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/blyss/books/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau
- [Abenddämmerung](/assets/media/blyss/books/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/blyss/books/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
```
````

## So geht's

- Legen Sie Ihre Videos in `static/` ab, zum Beispiel in `static/assets/media/`, und verlinken Sie sie mit `/assets/media/…`. Auch ein Video auf einer anderen Website können Sie verlinken.
- Schreiben Sie einen Listenpunkt pro Video: Zuerst kommt ein Link mit seinem Titel. Danach folgen nach Wunsch ein Bild als Vorschaubild, ein Link auf eine Webvtt-Datei (`.vtt`) als Untertitel und ein Bildtext.
- Verlinken Sie einen Stream (`.m3u8` oder `.mpd`) oder ein Video auf Youtube oder Vimeo auf dieselbe Weise.
- Setzen Sie `repeat`, `autoplayNext` oder `aspectRatio` im Block; den Rest übernimmt `components.componentVideoPlayer` in `blyss.config.js`.
- Setzen Sie `mode: modal`, um den Player in einem Overlay zu öffnen. `width` und `height` bemessen den Player in der Seite und im Overlay gleichermaßen, etwa `width: 40rem` und `height: 18rem`. Ohne sie füllt der Player seinen Platz in der Seite, und das Overlay passt sich dem Fenster an.
- `controls: full` erweitert das Einstellungsmenü um Geschwindigkeit, zufällige Reihenfolge, Wiederholung und Bild im Bild. Mit `showPlaylist: false` ist die Wiedergabeliste anfangs hinter ihrer Schaltfläche verborgen.

## Mehr erfahren

- [Player in der Dokumentation](/de/books/blyss/komponenten/#player)
