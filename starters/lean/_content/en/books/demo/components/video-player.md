---
title: Video player
description: Play a list of videos from your website, from other websites, from streams, Youtube and Vimeo in one player.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-components-video-player
tags: [components, media, storytelling]
---

Show your videos one after another in one simple player: it plays files from your website or from elsewhere, and videos on Youtube and Vimeo. It also plays streams in HTTP Live Streaming (HLS) and Dynamic Adaptive Streaming over HTTP (DASH). Visitors play, pause, skip and pick an item from the playlist below.

## See it

A day at the lake in two clips. The first one has subtitles: switch them on in the settings menu, which the button with the gear opens.

```{componentVideoPlayer}
---
title: From dawn to dusk
---

- [Dawn](/assets/media/blyss/books/demo/dawn.mp4) ![A lake at dawn below a peach sky](/assets/img/blyss/books/demo/components/dawn.svg) The sky turns from orange to blue [English](/assets/media/blyss/books/demo/dawn.en.vtt)
- [Dusk](/assets/media/blyss/books/demo/dusk.mp4) ![The lake at dusk below a violet sky](/assets/img/blyss/books/demo/components/dusk.svg) Violet light over dark water
- [Big Buck Bunny on Youtube](https://www.youtube.com/watch?v=aqz-KE-bpKQ) The open film of the Blender Foundation
```

The video on Youtube plays only once you agree to load Youtube's player: until then, the page sends nothing to Youtube.

### In an overlay

With `mode: modal`, the player waits behind a button with the first poster and opens in an overlay. This overlay is 40rem wide, with a screen 18rem high and full controls:

```{componentVideoPlayer}
---
title: The lake in an overlay
mode: modal
width: 40rem
height: 18rem
controls: full
---

- [Dawn](/assets/media/blyss/books/demo/dawn.mp4) ![A lake at dawn below a peach sky](/assets/img/blyss/books/demo/components/dawn.svg) The sky turns from orange to blue
- [Dusk](/assets/media/blyss/books/demo/dusk.mp4) ![The lake at dusk below a violet sky](/assets/img/blyss/books/demo/components/dusk.svg) Violet light over dark water
```

## The code

````markdown
```{componentVideoPlayer}
---
title: From dawn to dusk
---

- [Dawn](/assets/media/blyss/books/demo/dawn.mp4) ![A lake at dawn below a peach sky](/assets/img/blyss/books/demo/components/dawn.svg) The sky turns from orange to blue [English](/assets/media/blyss/books/demo/dawn.en.vtt)
- [Dusk](/assets/media/blyss/books/demo/dusk.mp4) ![The lake at dusk below a violet sky](/assets/img/blyss/books/demo/components/dusk.svg) Violet light over dark water
- [Big Buck Bunny on Youtube](https://www.youtube.com/watch?v=aqz-KE-bpKQ) The open film of the Blender Foundation
```
````

And the player in the overlay:

````markdown
```{componentVideoPlayer}
---
title: The lake in an overlay
mode: modal
width: 40rem
height: 18rem
controls: full
---

- [Dawn](/assets/media/blyss/books/demo/dawn.mp4) ![A lake at dawn below a peach sky](/assets/img/blyss/books/demo/components/dawn.svg) The sky turns from orange to blue
- [Dusk](/assets/media/blyss/books/demo/dusk.mp4) ![The lake at dusk below a violet sky](/assets/img/blyss/books/demo/components/dusk.svg) Violet light over dark water
```
````

## How to

- Put your videos in `static/`, for instance in `static/assets/media/`, and link them from `/assets/media/…`. You can also link a video on another website.
- Write one list item per video: a link with its title comes first. You can then add an image as poster, a link to a Webvtt file (`.vtt`) as subtitles and a caption.
- Link a stream (`.m3u8` or `.mpd`) or a video on Youtube or Vimeo in the same way.
- Set `repeat`, `autoplayNext` or `aspectRatio` in the block. Leave the rest to `components.componentVideoPlayer` in `blyss.config.js`.
- Set `mode: modal` to open the player in an overlay. `width` and `height` size the player in the page and the overlay alike, such as `width: 40rem` and `height: 18rem`. Without them, the player fills its place in the page and the overlay suits the window.
- Set `controls: full` to add the speed, shuffle, repeat and picture in picture to the settings menu. With `showPlaylist: false`, the playlist starts hidden behind its button.

## Learn more

- [Players in the Documentation](/en/books/blyss/components/#players)
