---
title: Your own theme
description: Shape your website with templates, styles and components of your own, without changing Blyss itself.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 8
translationKey: demo-look-own-theme
tags: [design, templates, components]
---

The lean theme is a starting point, not a cage. Its templates, styles and components are files of your website: change them, replace them or keep several themes side by side. Your texts stay as they are, and no update of Blyss overwrites your design.

## See it

```{figure} /assets/img/blyss/books/demo/look/own-theme.svg
:alt: A sketch of a text, a template with placeholders and a palette of colours. Together, they make a page in a look of its own.
:width: 80%
:align: center

Your text, your template and your colours make your page.
```

Every page of this website is plain HTML from a template. This is the starter's `templates/hero.html`, which frames the [hero](/en/books/demo/look-and-feel/hero/) and the content after it: Blyss fills each placeholder in double braces.

```html
<aside class="hero" aria-label="{{heroLabel}}">
  <div class="hero-panel">
{{content}}
  </div>
</aside>
<section class="hero-after" aria-labelledby="hero-after-title">
  <h3 id="hero-after-title">{{heroAfterTitle}}</h3>
{{heroAfterContent}}
</section>
```

## The code

A content template of your own for the pages (`templates/page.html`), with a line below the title:

```html
<main>
  <article>
    <header>
      <h1>{{title}}</h1>
      <p class="lead">{{description}}</p>
    </header>
{{content}}
  </article>
</main>
```

And a colour of your own, at the top of `static/assets/css/main.css`:

```css
:root {
  --color202: hsla(150, 60%, 25%, 1);
}
```

## How to

1. Adapt the files that `blyss init` copied: `templates/`, `static/assets/` and `components/`.
2. Use the placeholders in double braces, such as `{{title}}` and `{{content}}`; a misspelt one stops the build and names the template.
3. Keep several themes: point `directories.templates`, `directories.static` and `directories.components` in `blyss.config.js` to the directories of one.
4. Start a new website from your own with `blyss init --starter <path>`.

## Learn more

- [Your own theme](/en/books/blyss/templates/#your-own-theme)
- [Templates and their placeholders](/en/books/blyss/templates/#templates)
