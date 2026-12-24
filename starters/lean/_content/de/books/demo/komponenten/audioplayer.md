---
title: Audioplayer
description: Spielen Sie eine Liste von Klängen, Musik oder Podcastfolgen in einem kompakten Player ab.
order: 3
translationKey: demo-components-audio-player
---

Geben Sie Ihren Klängen einen kompakten Player: einem Podcast, einem Musikstück oder dem Klang eines Ortes. Er spielt Audiodateien von Ihrer Website oder von anderswo und Streams in HTTP Live Streaming (HLS) und Dynamic Adaptive Streaming over HTTP (DASH) nacheinander ab.

## So sieht es aus

```{{componentAudioPlayer}}
---
title: Klänge vom See
repeat: all
---

- [Glocken](/assets/media/demo/chimes.mp3) Drei Glocken nacheinander
- [Wellen](/assets/media/demo/waves.mp3) Das Meer an einem ruhigen Tag
```

Mit `repeat: all` beginnt die Wiedergabeliste nach ihrem letzten Element von vorn.

## Der Code

````markdown
```{{componentAudioPlayer}}
---
title: Klänge vom See
repeat: all
---

- [Glocken](/assets/media/demo/chimes.mp3) Drei Glocken nacheinander
- [Wellen](/assets/media/demo/waves.mp3) Das Meer an einem ruhigen Tag
```
````

## So geht's

- Legen Sie Ihre Audiodateien in `static/` ab, zum Beispiel in `static/assets/media/`, oder verlinken Sie sie auf einer anderen Website.
- Schreiben Sie einen Listenpunkt pro Datei: einen Link mit ihrem Titel, dann ihren Bildtext.
- Setzen Sie `repeat` auf `all`, um die Liste immer wieder abzuspielen, oder auf `one`, um jedes Element zu wiederholen; `autoplayNext: false` hält nach jedem Element an.
- Setzen Sie `controls: full`, um dem Einstellungsmenü Geschwindigkeit, zufällige Reihenfolge und Wiederholung hinzuzufügen, und `showPlaylist: false`, um die Wiedergabeliste anfangs hinter ihrer Schaltfläche zu verbergen.

## Mehr erfahren

- [Player in der Dokumentation](/de/books/blyss/komponenten/#player)
