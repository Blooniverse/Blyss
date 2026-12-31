---
title: Lean and secure
description: Three dependencies, a server with none and plain static files leave little to attack and little to update, and links to other websites stay safe.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 7
translationKey: demo-reach-lean-and-secure
tags: [security, javascript]
---

Every piece of software that a website relies on needs updates, and each update can break something. Blyss relies on very little, and the website that it builds needs no care at all on its server.

## See it

- **Three dependencies**: marked reads Markdown, highlight.js colours code and Temml turns formulae into MathML. Everything else is Node.js itself.
- **A server with none**: `blyss serve` (for previews on your computer) uses nothing but Node.js and serves only the files in `public/`.
- **Nothing to patch at night**: the published website is plain files – with no database, no login and no code on the server that an attacker could exploit.
- **Safe links**: a link to another website opens in a new tab. From there, that website cannot reach back into your page. Try it with [Blyss on Github](https://github.com/Blooniverse/Blyss).

That link, as the build writes it:

```html
<a target=_blank rel=noopener href="https://github.com/Blooniverse/Blyss">Blyss on Github</a>
```

## The code

You write the link as usual: the build itself adds `target=_blank` and `rel=noopener` to every link that leads away from `site.baseUrl`. It does so in the texts, the templates, the navigation and the components alike.

```markdown
Try it with [Blyss on Github](https://github.com/Blooniverse/Blyss).
```

## How to

1. Write links to other websites with their full URL, starting with `https://`.
2. Write links within your website from its root, such as `/en/posts/`: they open in the same tab.
3. Keep Blyss up to date with `npm update`: a handful of packages, quickly checked.
4. Publish only `public/`, never the sources around it.

## Learn more

- [Markdown in brief](/en/books/blyss/markdown-and-more/#markdown-in-brief), on links to other websites.
