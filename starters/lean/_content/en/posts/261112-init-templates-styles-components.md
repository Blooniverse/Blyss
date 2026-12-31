---
title: Templates, styles, components
description: Where the templates, the stylesheet and the components of this website live.
date: 2026-11-12
authors:
  - name: Blooniverse
    by: organization
translationKey: 261112-init-templates-styles-components
tags: [blyss]
---

The HTML around the content comes from the templates in `templates/`: `document.html` holds the frame of every page with the navigation and the footer. `hero.html` and `overlay.html` hold the hero of the home pages and the overlay. Three others arrange the content itself: `home.html` for the home pages, `page.html` for the other pages and `post.html` for the posts.

The look comes from a single stylesheet, `static/assets/css/main.css`. The home pages end with the hero; on the other pages, the overlay waits as a bar at the bottom of the window.

The slider, the gallery and the flower are components. Each has its template, stylesheet and script in a directory of its own in `components/`. Its texts are in `_content/en/components/` and its settings in `blyss.config.js`. The hero and the overlay show the components of `_content/en/hero.md` and `overlay.md`, each with settings and a text of its own. A block with the name of a component shows it in a page or post, like the slider here:

```{componentSlider}
```

Such a block is a directive, `{componentSlider}`, whose options and body give the component settings and a text of its own. The block below sets the title, range and steps of this slider in its options; its text stands below them:

````markdown
```{componentSlider}
---
title: A slider of its own
start: 0
end: 10
steps: []
---

It runs from 0 to 10 and has no steps.
```
````

```{componentSlider}
---
title: A slider of its own
start: 0
end: 10
steps: []
---

It runs from 0 to 10 and has no steps.
```
