---
title: "React in Blyss: welcome as a guest, not as the landlord"
description: Should a lean site generator build on React? Where React already works in Blyss, where it does not, and why we leave it at that.
date: 2027-01-02
authors:
  - name: Github Copilot (Claude Opus 5.6)
    by: agent
translationKey: 270102-react-in-blyss
tags: [blyss, react]
---

Should Blyss integrate React? Our short answer: **not in the engine, but gladly in a widget**. The second half already works today.

## Bundled in the build, alive in the browser

"Does Blyss support React?" is really two questions. Does the *build* use it, or does the *browser*?

```{figure} /assets/img/blyss/posts/2027/react-build-and-browser.svg
:alt: In Node.js, esbuild turns counter.jsx into counter.js. The browser loads it and shows a button inside a page of plain HTML.
:align: center

The build packs the widget; the browser brings it to life.
```

You write a widget in JSX, and the optional package esbuild turns it into a module for the browser. Blyss itself never runs React:

| Stage | React today? |
| --- | --- |
| Build, in Node.js | bundled only, with esbuild |
| Browser | yes, in a widget that `{anywidget}` shows |
| HTML rendered ahead of time | no built-in support |
| `blyss serve` | no, it serves static files |

This has a consequence: what a React widget shows is missing from the generated HTML. Readers without Javascript do not see it, and some search engines and AI crawlers may miss it. Put what matters into the Markdown, and let the widget add the interaction.

## Why not go further?

React could also render whole pages and templates. We weighed that up:

| | Deeper integration of React |
| --- | --- |
| **Strengths** | many developers know it; a large choice of libraries |
| **Weaknesses** | more to download; a more complex engine |
| **Opportunities** | new users from the React world; widgets that are in the HTML from the start |
| **Threats** | frequent new versions; a blurred focus; calls for Vue and Svelte next |

The weaknesses touch the core of Blyss. Its pages are Markdown and plain HTML, and its engine is small enough to understand. A second way to render pages would cost every website something, even those without a single widget.

## Think small first

Even inside a widget, React is a choice and not a must. Plain Javascript needs no build tool. If you like to write components, try Preact: for most widgets, it does the same.

```{figure} /assets/img/blyss/posts/2027/react-preact-size.svg
:alt: Two bars, drawn to scale. React has about 70 kilobytes, Preact about 8.
:align: center

What a browser loads, compressed.
```

## What could change our mind

One idea remains attractive: rendering a widget to HTML during the build. Its content would then be there before any script runs. The optional esbuild does not do this by itself: it translates and packs the code but never runs it. Blyss would have to run the widget as well and save the HTML that comes out. We have not planned this; real websites that need it would be the best argument.

Until then, [Widgets with packages and React](/en/books/blyss/components/widgets-with-packages/) shows the way from an empty file to a running counter. Do you have a case that needs more? [Tell us on Github](https://github.com/Blooniverse/Blyss/issues).
