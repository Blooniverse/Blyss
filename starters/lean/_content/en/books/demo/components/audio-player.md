---
title: Audio player
description: Play a list of sounds, music or podcast episodes in a compact player.
order: 3
translationKey: demo-components-audio-player
---

Give your sounds a compact player: a podcast, a piece of music or the sound of a place. It plays audio files from your website or from elsewhere and streams in HTTP Live Streaming (HLS) and Dynamic Adaptive Streaming over HTTP (DASH), one after another.

## See it

```{{componentAudioPlayer}}
---
title: Sounds of the lake
repeat: all
---

- [Chimes](/assets/media/demo/chimes.mp3) Three bells, one after another
- [Waves](/assets/media/demo/waves.mp3) The sea on a calm day
```

With `repeat: all`, the playlist starts again after its last item.

## The code

````markdown
```{{componentAudioPlayer}}
---
title: Sounds of the lake
repeat: all
---

- [Chimes](/assets/media/demo/chimes.mp3) Three bells, one after another
- [Waves](/assets/media/demo/waves.mp3) The sea on a calm day
```
````

## How to

- Put your audio files in `static/`, for instance in `static/assets/media/`, or link them on another website.
- Write one list item per file: a link with its title, then its caption.
- Set `repeat` to `all` to play the list round and round, or to `one` to repeat each item; `autoplayNext: false` stops after each item.
- Set `controls: full` to add the speed, shuffle and repeat to the settings menu, and `showPlaylist: false` to hide the playlist behind its button at the start.

## Learn more

- [Players in the Documentation](/en/books/blyss/components/#players)
