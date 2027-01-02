---
title: Tags and the archive
description: Every post in an archive and every text on the pages of its tags, as cards that keep on loading while your readers scroll.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 3
translationKey: demo-writing-tags
tags: [blyss, authoring, markdown, front matter]
---

Readers who like one of your texts want more of the same. Blyss gives them an archive of all your posts and a page for each tag, with its pages, posts and docs. The tag pages come from the tags you write in the front matter, with nothing to maintain by hand.

## See it

Open the lists of this website:

- [All posts](/en/posts/): the archive, newest first.
- [Tags](/en/tags/): a *tag cloud*, in which a tag looks the larger the more texts it has.
- [Tag: blyss](/en/tags/blyss/): every text tagged "blyss", this doc included. Its own tags stand behind the button "Details" above.

Each list shows its texts as cards. Each card has the title, the date, the description, the tags and a "Read more" link. Beside the cards, an index folds all of them by year. As your readers scroll down, the next cards join by themselves. A click on "Older posts" or "Older texts" brings more after that:

```{image} /assets/img/blyss/books/demo/writing/post-stream.svg
:alt: Cards of posts in a column, with more cards joining from below
:width: 60%
:align: center
```

Without Javascript, the same lists work as plain pages (`/en/posts/page/2/` and so on).

## The code

The tags of a text, in its front matter:

````yaml
tags: [blyss, markdown]
````

The number of cards per page and the order of the tags, in `blyss.config.js`:

````js
pagination: { pageSize: 10 },
tags: { order: "alphabetical" }, // or "author" or "frequency"
````

## How to

1. Give each page, post or doc a few `tags`: Blyss creates a page for each tag, such as `/en/tags/markdown/`.
2. Keep the spelling of a tag the same across texts; the newest text decides how it is shown.
3. Link the archive and the tags from the top bar: the starter's `mainNavigation` has them already, as `blyss:posts` and `blyss:tags`.
4. Change `pagination.pageSize` in `blyss.config.js` for more or fewer cards per page.
5. Set `tags.order` to `"author"` if each text shall show its tags in the order you wrote them, or to `"frequency"` for the most used ones first. The starter sorts them from A to Z.

## Learn more

- [Posts and lists](/en/books/blyss/authoring/pages-and-posts/#posts-and-lists) in the Documentation
