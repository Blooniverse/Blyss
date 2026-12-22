---
title: Privacy
description: What this website does, and does not do, with your data.
translationKey: privacy
---

Replace this placeholder text in `_content/en/pages/privacy.md` with the privacy policy of your website: you know your hosting, your contact details and any services that you add.

### What Blyss does not do

This website is built with [Blyss](https://blyss-ssg.dev), a static site generator. By default, Blyss:

- sets **no cookies** and stores nothing in your browser, neither in its local nor in its session storage;
- takes **no digital fingerprint** of your browser or device;
- adds **no analytics, no tracking pixels and no advertising**;
- needs **no account, no login and no forms**, so the site itself does not ask you to submit personal data.

The pages are plain files that the server sends as they are. Their few scripts, such as the one that copies a page as Markdown, run in your browser and collect nothing about you.

### What reaches other servers

- **Hosting**: the server that delivers these pages may note in its log, as any web server does, your IP address, the page and the time of the request.
- **Fonts**: the starter loads its fonts from Google Fonts, which receives your IP address. A copy of the fonts in `static/` avoids this.
- **Diagrams and charts**: a page that shows a Mermaid diagram, a flowchart, a Vega-Lite chart or the live demo loads their libraries from Jsdelivr, unless the website keeps copies of its own in `static/`.
- **Media**: a player that plays a video, a sound or a stream from another website loads it from there once you play it, and a stream's library from Jsdelivr, unless the website keeps a copy of its own in `static/`. A video on Youtube or Vimeo loads their player, which receives your IP address and may set cookies, only after you agree to it.
- **Links**: a link to another website leads to that website's own privacy policy.
