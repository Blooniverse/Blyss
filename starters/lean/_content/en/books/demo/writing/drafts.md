---
title: Drafts
description: Mark a text as a draft, and it shows up in your preview but never on the live website.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 7
translationKey: demo-writing-drafts
tags: [authoring, preview, front matter, cli, drafts]
---

Good texts take time. Mark one as a *draft*, and you can work on it for days and look at it in your preview. Meanwhile, the published website carries on as if the draft did not exist.

## See it

A draft never reaches the live website, so this doc can only show you what Blyss tells you about one. In your preview, `npm run dev`, Blyss builds the draft with the rest and counts it:

````text
Rebuilt: Blyss built 63 localized page(s), including 1 draft(s).
````

`npm run build` makes the website that you publish. It leaves the draft out and says so:

````text
Left out the draft _content/en/posts/261220-my-next-post.md
````

Until then, the draft has no page. It appears in no list, navigation or sitemap, nor on any tag page.

## The code

One line in the front matter makes a draft:

````markdown
---
title: My next post
description: A post I am still working on.
date: 2026-12-20
translationKey: 261220-my-next-post
draft: true
---
````

## How to

1. Add `draft: true` to the front matter. `npx blyss new` does it for you in every new text.
2. Write and look at the draft in your preview with `npm run dev`.
3. Ready? Delete the line `draft: true`, or set it to `false`.
4. Run `npm run build` and publish: the text goes live with the rest.

## Learn more

- [Drafts](/en/books/blyss/authoring/pages-and-posts/#drafts) in the Documentation
