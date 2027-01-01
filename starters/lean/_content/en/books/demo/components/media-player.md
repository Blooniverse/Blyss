---
title: Media player
description: Mix videos, sounds, images and texts in one playlist, with shuffle, repeat, speed, subtitles and full screen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: demo-components-media-player
tags: [components, media, storytelling]
---

Tell a story with every kind of media: the media player plays videos and sounds and shows images and texts. All of them share one playlist, which shows each image and text for a time. By default, the player's controls include shuffle, repeat, speed, subtitles, picture in picture, full screen and keys. With these, they go further than those of the video player.

## See it

```{componentMediaPlayer}
---
title: Noon at the lake
imageDuration: 4s
---

- [Dawn](/assets/media/blyss/books/demo/dawn.mp4) ![A lake at dawn below a peach sky](/assets/img/blyss/books/demo/components/dawn.svg) The sky turns from orange to blue [English](/assets/media/blyss/books/demo/dawn.en.vtt) [German](/assets/media/blyss/books/demo/dawn.de.vtt)
- ![The lake at noon below a bright blue sky](/assets/img/blyss/books/demo/components/noon.svg) Noon: the sun at its highest
- [Chimes](/assets/media/blyss/books/demo/chimes.mp3) Three bells at noon
- **Evening falls.** The media player shows a text like this one for a while, then plays the next item.
- [Dusk](/assets/media/blyss/books/demo/dusk.mp4) ![The lake at dusk below a violet sky](/assets/img/blyss/books/demo/components/dusk.svg) Violet light over dark water
```

Click into the player and use its keys: space plays and pauses; the arrows seek and change the volume. F is full screen, and C switches the subtitles from English to German and off. N and P go to the next and the previous item.

## The code

````markdown
```{componentMediaPlayer}
---
title: Noon at the lake
imageDuration: 4s
---

- [Dawn](/assets/media/blyss/books/demo/dawn.mp4) ![A lake at dawn below a peach sky](/assets/img/blyss/books/demo/components/dawn.svg) The sky turns from orange to blue [English](/assets/media/blyss/books/demo/dawn.en.vtt) [German](/assets/media/blyss/books/demo/dawn.de.vtt)
- ![The lake at noon below a bright blue sky](/assets/img/blyss/books/demo/components/noon.svg) Noon: the sun at its highest
- [Chimes](/assets/media/blyss/books/demo/chimes.mp3) Three bells at noon
- **Evening falls.** The media player shows a text like this one for a while, then plays the next item.
- [Dusk](/assets/media/blyss/books/demo/dusk.mp4) ![The lake at dusk below a violet sky](/assets/img/blyss/books/demo/components/dusk.svg) Violet light over dark water
```
````

## How to

- Write one list item per item: a link, an image or a text. A link leads to a video, a sound, a stream or a video on Youtube or Vimeo.
- Link a Webvtt file per language as subtitles. The name of each ends in its language, such as `dawn.de.vtt`.
- Set `imageDuration` and `textDuration` for the time an image and a text show, such as `4s`.
- Set `shuffle: true` for a random order and `repeat` for the start; visitors change both with the buttons.
- Set `textStyle: statement` to show the texts as statements. They stand centred on the theme's gradient, in letters that grow with the screen.
- Set `controls: simple` for the controls that the video player shows by default. With `showPlaylist: false`, the playlist starts hidden behind its button.

## Learn more

- [Players in the Documentation](/en/books/blyss/components/#players)
