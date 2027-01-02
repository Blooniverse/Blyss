---
title: Components
translationKey: components
date: 2026-11-01
tags: [alpha, beta]
---

(video-player)=
## Video player

```{componentVideoPlayer}
---
title: At the lake
repeat: all
---

Before.

- [Dawn](../../media/dawn.mp4) ![Poster](../../media/waves.svg) The caption [English](../../media/dawn.en.vtt)
```

```{componentMediaPlayer}
- [Chimes](../../media/chimes.mp3) Bells
- ![Rings](../../media/rings.svg) Rings
- **Words** alone
```

```{componentAudioPlayer}
- [Chimes](../../media/chimes.mp3)
```

```{componentGallery}
:heightOverall: 10rem
- ![Waves](../../media/waves.svg) The *waves*
- ![Rings](../../media/rings.svg) The rings
```

```{componentSlider}
---
start: 1
end: 12
steps:
  - value: 1
    description: Opening day
  - value: 6
    description: Half a year
---
The first year.
```

```{componentSlider}
:end: 10
:steps: "2: Two; 8: Eight"
```

```{contribution}
:by: agent
:author: Claude
:date: 2026-12-02
A turn.
```

```{anywidget} ../../counter.mjs
{"count": 3, "text": "</script>"}
```
