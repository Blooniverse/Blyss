---
title: Tags and the archive
description: Every post in an archive and on the pages of its tags, as cards that keep on loading while your readers scroll.
order: 3
translationKey: demo-writing-tags
---

Readers who like one of your posts want more of the same. Blyss gives them an archive of all your posts and a page for each tag. The tag pages come from the tags you write in the front matter, with nothing to maintain by hand.

## See it

Open the lists of this website:

- [All posts](/en/posts/): the archive, newest first.
- [Tags](/en/tags/): a *tag cloud*, in which a tag looks the larger the more posts it has.
- [Tag: Blyss](/en/tags/blyss/): every post tagged "Blyss".

Each list shows its posts as cards. Each card has the title, the date, the description, the tags and a "Read more" link. Beside the cards, an index folds all posts by year. As your readers scroll down, the next cards join by themselves. A click on "Older posts" brings more after that:

```{image} /assets/img/blyss/books/demo/writing/post-stream.svg
:alt: Cards of posts in a column, with more cards joining from below
:width: 60%
:align: center
```

Without Javascript, the same lists work as plain pages (`/en/posts/page/2/` and so on).

## The code

The tags of a post, in its front matter:

````yaml
tags: [Blyss, Markdown]
````

The number of cards per page, in `blyss.config.js`:

````js
pagination: { pageSize: 10 },
````

## How to

1. Give each post a few `tags`: Blyss creates a page for each tag, such as `/en/tags/markdown/`.
2. Keep the spelling of a tag the same across posts; the newest post decides how it is shown.
3. Link the archive and the tags from the top bar: the starter's `mainNavigation` has them already, as `blyss:posts` and `blyss:tags`.
4. Change `pagination.pageSize` in `blyss.config.js` for more or fewer cards per page.

## Learn more

- [Posts and lists](/en/books/blyss/authoring/pages-and-posts/#posts-and-lists) in the Documentation
