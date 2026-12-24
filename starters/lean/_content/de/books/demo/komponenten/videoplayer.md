---
title: Videoplayer
description: Spielen Sie eine Liste von Videos ab, von Ihrer Website, von anderen Websites, aus Streams, von Youtube und Vimeo, in einem Player.
order: 2
translationKey: demo-components-video-player
---

Zeigen Sie Ihre Videos nacheinander in einem einfachen Player: Er spielt Dateien von Ihrer Website oder von anderswo, Streams in HTTP Live Streaming (HLS) und Dynamic Adaptive Streaming over HTTP (DASH) und Videos auf Youtube und Vimeo. Besuchende starten, pausieren, springen weiter und wählen ein Element aus der Wiedergabeliste darunter.

## So sieht es aus

Ein Tag am See in zwei Clips. Der erste hat Untertitel: Schalten Sie sie im Einstellungsmenü ein, das die Schaltfläche mit dem Zahnrad öffnet.

```{{componentVideoPlayer}}
---
title: Vom Morgen bis zum Abend
---

- [Morgengrauen](/assets/media/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau [Deutsch](/assets/media/demo/dawn.de.vtt)
- [Abenddämmerung](/assets/media/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
- [Big Buck Bunny auf Youtube](https://www.youtube.com/watch?v=aqz-KE-bpKQ) Der offene Film der Blender Foundation
```

Das Video auf Youtube spielt erst, wenn Sie zustimmen, den Player von Youtube zu laden: Bis dahin sendet die Seite nichts an Youtube.

### In einem Overlay

Mit `mode: modal` wartet der Player hinter einer Schaltfläche mit dem ersten Vorschaubild und öffnet sich in einem Overlay, hier 40rem breit mit einem 18rem hohen Bildschirm und mit vollständigen Bedienelementen:

```{{componentVideoPlayer}}
---
title: Der See in einem Overlay
mode: modal
width: 40rem
height: 18rem
controls: full
---

- [Morgengrauen](/assets/media/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau
- [Abenddämmerung](/assets/media/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
```

## Der Code

````markdown
```{{componentVideoPlayer}}
---
title: Vom Morgen bis zum Abend
---

- [Morgengrauen](/assets/media/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau [Deutsch](/assets/media/demo/dawn.de.vtt)
- [Abenddämmerung](/assets/media/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
- [Big Buck Bunny auf Youtube](https://www.youtube.com/watch?v=aqz-KE-bpKQ) Der offene Film der Blender Foundation
```
````

Und der Player im Overlay:

````markdown
```{{componentVideoPlayer}}
---
title: Der See in einem Overlay
mode: modal
width: 40rem
height: 18rem
controls: full
---

- [Morgengrauen](/assets/media/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau
- [Abenddämmerung](/assets/media/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
```
````

## So geht's

- Legen Sie Ihre Videos in `static/` ab, zum Beispiel in `static/assets/media/`, und verlinken Sie sie mit `/assets/media/…`, oder verlinken Sie ein Video auf einer anderen Website.
- Schreiben Sie einen Listenpunkt pro Video: einen Link mit seinem Titel, dann nach Wunsch ein Bild als Vorschaubild, einen Link auf eine Webvtt-Datei (`.vtt`) als Untertitel und einen Bildtext.
- Verlinken Sie einen Stream, `.m3u8` oder `.mpd`, oder ein Video auf Youtube oder Vimeo auf dieselbe Weise.
- Setzen Sie `repeat`, `autoplayNext` oder `aspectRatio` im Block; den Rest übernimmt `components.componentVideoPlayer` in `blyss.config.js`.
- Setzen Sie `mode: modal`, um den Player in einem Overlay zu öffnen. `width` und `height` bemessen den Player in der Seite und im Overlay gleichermaßen, etwa `width: 40rem` und `height: 18rem`; ohne sie füllt der Player seinen Platz in der Seite, und das Overlay passt sich dem Fenster an.
- Setzen Sie `controls: full`, um dem Einstellungsmenü Geschwindigkeit, zufällige Reihenfolge, Wiederholung und Bild im Bild hinzuzufügen, und `showPlaylist: false`, um die Wiedergabeliste anfangs hinter ihrer Schaltfläche zu verbergen.

## Mehr erfahren

- [Player in der Dokumentation](/de/books/blyss/komponenten/#player)
