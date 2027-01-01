---
title: Medienplayer
description: Mischen Sie Videos, Klänge, Bilder und Texte in einer Wiedergabeliste, mit Zufallswiedergabe, Wiederholung, Tempo, Untertiteln und Vollbild.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: demo-components-media-player
tags: [komponenten, medien, storytelling]
---

Erzählen Sie eine Geschichte mit Medien jeder Art: Der Medienplayer spielt Videos und Klänge ab und zeigt Bilder und Texte. Alle stehen in einer Wiedergabeliste, die jedes Bild und jeden Text eine Weile zeigt. Zu den Bedienelementen des Players gehören standardmäßig Zufallswiedergabe, Wiederholung, Tempo, Untertitel, Bild im Bild, Vollbild und Tasten. Damit gehen sie weiter als die des Videoplayers.

## So sieht es aus

```{componentMediaPlayer}
---
title: Mittag am See
imageDuration: 4s
---

- [Morgengrauen](/assets/media/blyss/books/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/blyss/books/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau [Deutsch](/assets/media/blyss/books/demo/dawn.de.vtt) [Englisch](/assets/media/blyss/books/demo/dawn.en.vtt)
- ![Der See am Mittag unter einem leuchtend blauen Himmel](/assets/img/blyss/books/demo/components/noon.svg) Mittag: die Sonne an ihrem höchsten Punkt
- [Glocken](/assets/media/blyss/books/demo/chimes.mp3) Drei Glocken zu Mittag
- **Der Abend bricht an.** Einen Text wie diesen zeigt der Medienplayer eine Weile, dann spielt er das nächste Element.
- [Abenddämmerung](/assets/media/blyss/books/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/blyss/books/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
```

Klicken Sie in den Player und nutzen Sie seine Tasten: Die Leertaste startet und pausiert; die Pfeiltasten spulen und ändern die Lautstärke. F schaltet das Vollbild, C die Untertitel von Deutsch auf Englisch und aus. N und P springen zum nächsten und zum vorigen Element.

## Der Code

````markdown
```{componentMediaPlayer}
---
title: Mittag am See
imageDuration: 4s
---

- [Morgengrauen](/assets/media/blyss/books/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/blyss/books/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau [Deutsch](/assets/media/blyss/books/demo/dawn.de.vtt) [Englisch](/assets/media/blyss/books/demo/dawn.en.vtt)
- ![Der See am Mittag unter einem leuchtend blauen Himmel](/assets/img/blyss/books/demo/components/noon.svg) Mittag: die Sonne an ihrem höchsten Punkt
- [Glocken](/assets/media/blyss/books/demo/chimes.mp3) Drei Glocken zu Mittag
- **Der Abend bricht an.** Einen Text wie diesen zeigt der Medienplayer eine Weile, dann spielt er das nächste Element.
- [Abenddämmerung](/assets/media/blyss/books/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/blyss/books/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
```
````

## So geht's

- Schreiben Sie einen Listenpunkt pro Element: einen Link, ein Bild oder einen Text. Ein Link führt zu einem Video, einem Klang, einem Stream oder einem Video auf Youtube oder Vimeo.
- Verlinken Sie pro Sprache eine Webvtt-Datei als Untertitel. Der Name jeder Datei endet auf ihre Sprache, etwa `dawn.de.vtt`.
- Setzen Sie mit `imageDuration` und `textDuration` die Anzeigedauer von Bildern und Texten, etwa `4s`.
- Setzen Sie `shuffle: true` für eine zufällige Reihenfolge und `repeat` für den Anfang; Besuchende ändern beides mit den Schaltflächen.
- Setzen Sie `textStyle: statement`, um die Texte als Aussagen zu zeigen. Zentriert stehen sie dann auf dem Farbverlauf des Themes, in Buchstaben, die mit dem Bildschirm wachsen.
- Setzen Sie `controls: simple` für die Bedienelemente, die der Videoplayer standardmäßig zeigt. Mit `showPlaylist: false` ist die Wiedergabeliste anfangs hinter ihrer Schaltfläche verborgen.

## Mehr erfahren

- [Player in der Dokumentation](/de/books/blyss/komponenten/#player)
