---
title: Friendly not-found pages
description: A helpful page in the reader's language for every address that leads nowhere, written in Markdown like any other page.
order: 7
translationKey: demo-look-not-found
---

A mistyped address or an old link should not leave your readers stranded. Blyss gives every language its own not-found page, written in Markdown like any other, which points them back to your content.

## See it

Open the [English not-found page](/en/404.html). On your published website, a host shows this page, with the status 404, at every address that does not exist, and so does the local preview of Blyss.

```{figure} /assets/img/demo/look/not-found.svg
:alt: A sketch of a page with a signpost whose arrows point back to the home page and to the posts
:width: 50%
:align: center

A not-found page shows the way back.
```

The page has the top bar, the footer and the overlay of every other page, so readers can carry on from there.

## The code

The page is `_content/en/pages/404.md`:

```markdown
---
title: Page not found
description: The requested page does not exist.
translationKey: not-found
---

The page you requested does not exist. It may have been moved or deleted.

- [Home](/en/)
- [All posts](/en/posts/)
```

## How to

1. Write `pages/404.md` in each language, in the tone of your website.
2. Link with paths from the root, such as `/en/`, since the page can appear at any address.
3. Rely on Blyss for the rest: the page is published as `/<language>/404.html`, the one of the default language as `/404.html` too, it stays out of the sitemap, and the starter's template asks search engines not to index it.
4. Name your host in `hosting` in `blyss.config.js`, and the build writes the file that makes it show the page.

## Learn more

- [Front matter and URLs, with the not-found page](/en/books/blyss/authoring/pages-and-posts/#front-matter-and-urls)
- [Files of the hosts](/en/books/blyss/deployment/#files-of-the-hosts)
