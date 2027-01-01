---
title: Private by design
description: Blyss adds no tracking and sets no cookies, and the few outside requests of the starter can stay on your own server.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 6
translationKey: demo-reach-private-by-design
tags: [security, privacy, local-first]
---

Your visitors come to read, not to be watched. Blyss adds no tracking, no analytics and no cookies to your website: nothing that would call for a cookie banner. You decide whether anything at all leaves your server.

## See it

```{tip}
This page sets no cookie. To check, open the developer tools of your browser. Look up the cookies of this website in its storage: the list is empty, unless your host sets some of its own.
```

What a Blyss website does without outside help:

- Formulae become MathML during the build, with a font that the website serves itself.
- Code is highlighted during the build, not in the browser.
- The search field of the top bar searches in the browser: no word of it leaves the page.
- What a visitor types into the live demo stays in their browser.

Two things of the starter come from elsewhere by default, and you can bring both home: its fonts come from Google Fonts, its diagram libraries from the content delivery network (CDN) Jsdelivr. A page loads a diagram library only when it shows a diagram. The CDN then sees your visitor's IP address, unless you host the libraries yourself.

## The code

In `blyss.config.js`, point the diagrams at copies in `static/assets/` instead of Jsdelivr:

```js
componentMermaid: {
  library: "/assets/mermaid/mermaid.esm.min.mjs", // instead of "https://cdn.jsdelivr.net/npm/mermaid@12.3.0/dist/mermaid.esm.min.mjs"
  theme: "neutral"
},
```

## How to

1. Copy the diagram libraries into `static/assets/`, as the Documentation lists them.
2. Point `library` and the other library settings of the diagram components in `blyss.config.js` at those copies.
3. Place the font files in `static/assets/fonts/`, declare them in `static/assets/css/main.css`, and remove the Google Fonts links from `templates/document.html`.
4. Build the website and open a page with a diagram. Then check in the network panel of your browser that every request goes to your own website.

## Learn more

- [Host diagram libraries yourself](/en/books/blyss/components/#host-diagram-libraries-yourself)
- [Top bar and fonts](/en/books/blyss/templates/#top-bar-and-fonts)
