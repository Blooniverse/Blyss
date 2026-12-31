---
title: Pages
description: Lasting pages such as "About" or "Privacy", each a Markdown file with a short header and a clean address.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: demo-writing-pages
tags: [authoring, front matter]
---

Some texts are meant to stay: who you are, how to reach you, how you handle data. In Blyss, each of them is a *page*: one Markdown file with a few lines on top. It gets a short, readable address of its own.

## See it

This website has two pages besides its home page, both in the top bar or the footer:

- [About](/en/pages/about/), at `/en/pages/about/`
- [Privacy](/en/pages/privacy/), at `/en/pages/privacy/`

No `.html` at the end and no cryptic numbers: the name of the file becomes the address. Its German translation lives at an address in German, linked by the language switcher.

## The code

The whole "About" page starts like this, in `_content/en/pages/about.md`:

````markdown
---
title: About
description: About this website.
translationKey: about
---

Replace this placeholder text in `_content/en/pages/about.md` with information about your website.
````

The lines between the `---` are the *front matter*, a short header that Blyss reads:

- `title` becomes the heading of the page and the title of the browser tab.
- `description` is the sentence that search engines and link previews show.
- `translationKey` links the page to its translations in the other languages.

## How to

1. Create a Markdown file in `_content/en/pages/`, such as `contact.md`, or let `npx blyss new page "Contact"` create it.
2. Give it a `title` and a `description`, then write the text below the front matter.
3. Start the text with a paragraph or a `##` heading: the title is the page's heading already.
4. Find it at `/en/pages/contact/`. Need another address? Set `slug: get-in-touch` in the front matter.
5. To put it in the top bar, add its `translationKey` to `mainNavigation` in `blyss.config.js`.

## Learn more

- [Front matter and URLs](/en/books/blyss/authoring/pages-and-posts/#front-matter-and-urls) in the Documentation
- [Main navigation](/en/books/blyss/configuration/#main-navigation), the links of the top bar
