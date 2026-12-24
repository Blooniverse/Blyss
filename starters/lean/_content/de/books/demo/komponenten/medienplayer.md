---
title: Medienplayer
description: Mischen Sie Videos, Klänge, Bilder und Texte in einer Wiedergabeliste, mit Zufallswiedergabe, Wiederholung, Tempo, Untertiteln und Vollbild.
order: 1
translationKey: demo-components-media-player
---

Erzählen Sie eine Geschichte mit jeder Art von Medien: Der Medienplayer spielt Videos und Klänge ab und zeigt Bilder und Texte, jeweils eine Weile, in einer Wiedergabeliste. Standardmäßig gehen seine Bedienelemente weiter als die des Videoplayers: Zufallswiedergabe, Wiederholung, Tempo, Untertitel, Bild im Bild, Vollbild und Tasten.

## So sieht es aus

```{{componentMediaPlayer}}
---
title: Mittag am See
imageDuration: 4s
---

- [Morgengrauen](/assets/media/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau [Deutsch](/assets/media/demo/dawn.de.vtt) [Englisch](/assets/media/demo/dawn.en.vtt)
- ![Der See am Mittag unter einem leuchtend blauen Himmel](/assets/img/demo/components/noon.svg) Mittag: die Sonne an ihrem höchsten Punkt
- [Glocken](/assets/media/demo/chimes.mp3) Drei Glocken zu Mittag
- **Der Abend bricht an.** Einen Text wie diesen zeigt der Medienplayer eine Weile, dann spielt er das nächste Element.
- [Abenddämmerung](/assets/media/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
```

Klicken Sie in den Player und nutzen Sie seine Tasten: Die Leertaste startet und pausiert, die Pfeiltasten spulen und ändern die Lautstärke, F schaltet das Vollbild, C die Untertitel von Deutsch auf Englisch und aus, N und P springen zum nächsten und zum vorigen Element.

## Der Code

````markdown
```{{componentMediaPlayer}}
---
title: Mittag am See
imageDuration: 4s
---

- [Morgengrauen](/assets/media/demo/dawn.mp4) ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/demo/components/dawn.svg) Der Himmel wird von Orange zu Blau [Deutsch](/assets/media/demo/dawn.de.vtt) [Englisch](/assets/media/demo/dawn.en.vtt)
- ![Der See am Mittag unter einem leuchtend blauen Himmel](/assets/img/demo/components/noon.svg) Mittag: die Sonne an ihrem höchsten Punkt
- [Glocken](/assets/media/demo/chimes.mp3) Drei Glocken zu Mittag
- **Der Abend bricht an.** Einen Text wie diesen zeigt der Medienplayer eine Weile, dann spielt er das nächste Element.
- [Abenddämmerung](/assets/media/demo/dusk.mp4) ![Der See in der Abenddämmerung unter einem violetten Himmel](/assets/img/demo/components/dusk.svg) Violettes Licht über dunklem Wasser
```
````

## So geht's

- Schreiben Sie einen Listenpunkt pro Element: einen Link auf ein Video, einen Klang, einen Stream oder ein Video auf Youtube oder Vimeo; ein Bild; oder einen Text.
- Verlinken Sie pro Sprache eine Webvtt-Datei als Untertitel, deren Name auf ihre Sprache endet, etwa `dawn.de.vtt`.
- Setzen Sie mit `imageDuration` und `textDuration` die Zeit, die ein Bild und ein Text zu sehen sind, etwa `4s`.
- Setzen Sie `shuffle: true` für eine zufällige Reihenfolge und `repeat` für den Anfang; Besuchende ändern beides mit den Schaltflächen.
- Setzen Sie `textStyle: statement`, um die Texte als Aussagen zu zeigen: zentriert, in Buchstaben, die mit dem Bildschirm wachsen, auf dem Farbverlauf des Themes.
- Setzen Sie `controls: simple` für die Bedienelemente, die der Videoplayer standardmäßig zeigt, und `showPlaylist: false`, um die Wiedergabeliste anfangs hinter ihrer Schaltfläche zu verbergen.

## Mehr erfahren

- [Player in der Dokumentation](/de/books/blyss/komponenten/#player)
