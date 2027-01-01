---
title: A solar system to explore
description: With a few lines of Markdown, a widget shows the planets in three dimensions where they really stand on a chosen date.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-widgets-solar-system
tags: [visualisation, data-visualisation, widgets, science, interactive, astronomy]
---

How much fits into one [widget](/en/books/demo/widgets/)? A whole solar system: the planets circle the Sun in three dimensions, each where it really stands on the date shown.

## See it

Drag the picture to turn it, and click a planet to visit it. Saturn is worth the journey.

```{anywidget} /widgets/blyss/solar-system/solar-system.mjs
:css: /widgets/blyss/solar-system/solar-system.css

{
  "locale": "en-GB",
  "speed": 10,
  "moments": [
    { "text": "1982: all planets on one side of the Sun", "date": "1982-03-10" },
    { "text": "2012: Venus passes in front of the Sun", "date": "2012-06-06T01:30Z", "zoom": 3 },
    { "text": "2020: Jupiter and Saturn meet in the sky", "date": "2020-12-21", "true": true, "zoom": 1.5 }
  ]
}
```

Things to try:

- **Your birthday**: choose the date, and see where the planets stood.
- **True distances**: tick the box, and the inner planets shrink to a dot beside the Sun. At first, the picture shows them wider apart and all planets much too large – you could not see them otherwise.
- **A moment**: a click on one of the three buttons takes you there. When Jupiter and Saturn met in 2020, the Earth and the two stood on one line.
- **The figures**: open "Positions as a table" below the picture. Planets of the same angle stand in the same direction from the Sun. The table follows the date and also serves visitors who do not see the picture.

With the keyboard, the arrow keys turn the picture; + and − zoom. On a touch screen, one finger turns it and two fingers zoom. The slider "Tilt" tilts the picture, while a finger that moves up or down scrolls the page. For visitors who prefer less motion, time stands still until they start it.

## The code

The first two lines name the widget and its stylesheet. The data are yours: the language of the numbers and dates, the speed and the moments with their texts. The speed is the number of days that pass in a second, from 1 to 1000.

````markdown
```{anywidget} /widgets/blyss/solar-system/solar-system.mjs
:css: /widgets/blyss/solar-system/solar-system.css

{
  "locale": "en-GB",
  "speed": 10,
  "moments": [
    { "text": "1982: all planets on one side of the Sun", "date": "1982-03-10" },
    { "text": "2012: Venus passes in front of the Sun", "date": "2012-06-06T01:30Z", "zoom": 3 },
    { "text": "2020: Jupiter and Saturn meet in the sky", "date": "2020-12-21", "true": true, "zoom": 1.5 }
  ]
}
```
````

## How to

1. Copy the block above into a page. The starter has `solar-system.mjs` and `solar-system.css` in `widgets/blyss/solar-system/`.
2. Write moments of your own, each with a `text` and a `date` from 1800 to 2050. If you like, add `"true": true` for true distances or a `zoom`. A date counts as noon in Coordinated Universal Time (UTC); for an event of a few hours, add the time, as in `"2012-06-06T01:30Z"`.
3. Set a first date with `"start": "1969-07-20"`; without it, the picture starts today.
4. Translate the words in `names` and `labels` for another language, as the [German translation](/de/books/demo/widgets/sonnensystem/) of this doc does.

The widget is one file of about 32 kilobytes, without a library; it loads only when it comes near the window. The orbits come from the [table of approximate positions](https://ssd.jpl.nasa.gov/planets/approx_pos.html) of the Jet Propulsion Laboratory (JPL), which steers space probes. They are exact enough for a look at the sky, but not for a flight to Mars.

## Learn more

- [Widgets](/en/books/demo/widgets/), with a small widget to start from
- [Widgets in the Documentation](/en/books/blyss/components/#widgets), on how to write one yourself
