---
title: Below a path
description: A website can live below a path of its domain, such as https://example.com/docs/, without a change to its content.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-reach-below-a-path
tags: [publishing, configuration, hosting]
---

Not every website gets a domain of its own. Your documentation may live at `https://example.com/docs/`, or a Github Pages project site at `https://user.github.io/repository/`. Blyss handles that with one setting: your texts, templates and components stay exactly as they are.

## See it

You keep writing links from the root of the website. With the website below `/docs`, the build adds the path to every link and file that starts with a single `/`:

```markdown
Read the [posts](/en/posts/).

![A folder of files with arrows to three web servers](/assets/img/blyss/books/demo/reach/anywhere.svg)
```

Becomes, in the built page:

```html
<p>Read the <a href="/docs/en/posts/">posts</a>.</p>
<p><img src="/docs/assets/img/blyss/books/demo/reach/anywhere.svg" alt="A folder of files with arrows to three web servers"></p>
```

Canonical URLs, sitemap, feeds, structured data and the files of the hosts take the path as well. `blyss serve` serves the website below it too, at `http://localhost:3000/docs/`, so you see it locally just as your visitors will.

## The code

`site.baseUrl` in `blyss.config.js`, with the path:

```js
site: {
  baseUrl: "https://example.com/docs",
  // …
},
```

## How to

1. Set `site.baseUrl` to the full public URL of the website, path included.
2. Keep writing links and images from the root, as in `/en/posts/` and `/assets/img/blyss/logo.svg`.
3. Build the website. Then upload `public/` to the directory of the path or to a host whose proxy adds the path.
4. In a template of your own, write `{{basePath}}` before a URL in a script or a `data-` attribute: the build cannot see those URLs.

## Learn more

- [Below a path](/en/books/blyss/deployment/#below-a-path)
