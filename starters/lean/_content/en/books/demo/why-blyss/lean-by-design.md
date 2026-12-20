---
title: Lean by design
description: Three dependencies, a small engine and a website that you can read from end to end.
order: 1
translationKey: demo-lean-by-design
---

## Less to install, less to update

Blyss depends on three packages: marked for Markdown, highlight.js for code and Temml for formulas. Everything else comes with Node.js. Fewer dependencies mean a faster install, fewer security updates and fewer surprises when you return to a website after a year.

## Nothing hidden

A Blyss website is plain files: Markdown in `_content/`, HTML templates in `templates/`, components in `components/` and one configuration file, `blyss.config.js`. The build turns them into static HTML in `public/`, which any web server can serve. No database, no server code, nothing to patch at night.

:::{tip}
Read `blyss.config.js` from top to bottom once: its comments explain every setting, in the order in which they appear.
:::

## Fast to learn

If you know Markdown, you know most of Blyss. Its additions, such as callouts, figures and formulas, follow the directives of MyST, so a text written for Blyss also reads well elsewhere. The [Blyss documentation](/en/books/blyss/) covers the rest.
