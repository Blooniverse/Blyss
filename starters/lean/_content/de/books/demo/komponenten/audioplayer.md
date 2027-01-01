---
title: Audioplayer
description: Spielen Sie eine Liste von Klängen, Musik oder Podcastfolgen in einem kompakten Player ab.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-components-audio-player
tags: [komponenten, medien, storytelling]
---

Geben Sie Ihren Klängen einen kompakten Player: einem Podcast, einem Musikstück oder dem Klang eines Ortes. Er spielt eine Liste von Elementen nacheinander ab: Audiodateien von Ihrer Website oder von anderswo und auch Streams. Bei Streams versteht er HTTP Live Streaming (HLS) und Dynamic Adaptive Streaming over HTTP (DASH).

## So sieht es aus

```{componentAudioPlayer}
---
title: Klänge vom See
repeat: all
---

- [Glocken](/assets/media/blyss/books/demo/chimes.mp3) Drei Glocken nacheinander
- [Wellen](/assets/media/blyss/books/demo/waves.mp3) Das Meer an einem ruhigen Tag
```

Mit `repeat: all` beginnt die Wiedergabeliste nach ihrem letzten Element von vorn.

## Der Code

````markdown
```{componentAudioPlayer}
---
title: Klänge vom See
repeat: all
---

- [Glocken](/assets/media/blyss/books/demo/chimes.mp3) Drei Glocken nacheinander
- [Wellen](/assets/media/blyss/books/demo/waves.mp3) Das Meer an einem ruhigen Tag
```
````

## So geht's

- Legen Sie Ihre Audiodateien in `static/` ab, zum Beispiel in `static/assets/media/`, oder verlinken Sie sie auf einer anderen Website.
- Schreiben Sie einen Listenpunkt pro Datei: einen Link mit ihrem Titel, dann ihren Bildtext.
- Setzen Sie `repeat` auf `all`, um die Liste immer wieder abzuspielen. Mit `one` wiederholt der Player jedes Element, mit `autoplayNext: false` hält er nach jedem Element an.
- `controls: full` erweitert das Einstellungsmenü um Geschwindigkeit, zufällige Reihenfolge und Wiederholung. Mit `showPlaylist: false` ist die Wiedergabeliste anfangs hinter ihrer Schaltfläche verborgen.

## Mehr erfahren

- [Player in der Dokumentation](/de/books/blyss/komponenten/#player)
