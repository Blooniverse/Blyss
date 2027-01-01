---
title: Audio player
description: Play a list of sounds, music or podcast episodes in a compact player.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-components-audio-player
tags: [components, media, storytelling]
---

Give your sounds a compact player: a podcast, a piece of music or the sound of a place. It plays a list of items one after another: audio files from your website or from elsewhere, and streams. For streams, it reads HTTP Live Streaming (HLS) and Dynamic Adaptive Streaming over HTTP (DASH).

## See it

```{componentAudioPlayer}
---
title: Sounds of the lake
repeat: all
---

- [Chimes](/assets/media/blyss/books/demo/chimes.mp3) Three bells, one after another
- [Waves](/assets/media/blyss/books/demo/waves.mp3) The sea on a calm day
```

With `repeat: all`, the playlist starts again after its last item.

## The code

````markdown
```{componentAudioPlayer}
---
title: Sounds of the lake
repeat: all
---

- [Chimes](/assets/media/blyss/books/demo/chimes.mp3) Three bells, one after another
- [Waves](/assets/media/blyss/books/demo/waves.mp3) The sea on a calm day
```
````

## How to

- Put your audio files in `static/`, for instance in `static/assets/media/`, or link them on another website.
- Write one list item per file: a link with its title, then its caption.
- Set `repeat` to `all` to play the list round and round, or to `one` to repeat each item. With `autoplayNext: false`, the player stops after each item.
- Set `controls: full` to add the speed, shuffle and repeat to the settings menu. With `showPlaylist: false`, the playlist starts hidden behind its button.

## Learn more

- [Players in the Documentation](/en/books/blyss/components/#players)
