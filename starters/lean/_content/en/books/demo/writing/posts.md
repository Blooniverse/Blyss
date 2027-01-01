---
title: Posts
description: Dated posts for news and stories, and a list of the newest ones on any page you choose.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-writing-posts
tags: [authoring, front matter, storytelling]
---

News, release notes, a story from your week: a *post* is a text with a date. Blyss sorts your posts by this date and lists them in an archive. It also shows the newest ones wherever you ask for them.

## See it

The list below is not typed by hand. At each build, Blyss fills it with the three newest posts of this website in the language of this page:

```{recentPosts}
```

Publish a new post: it moves by itself to the top of this list, the archive and its feed.

## The code

A post is a Markdown file in `_content/en/posts/`. It has the front matter of a page, and its date places it in the lists:

````markdown
---
title: One apostrophe, six shells
description: A day of work on Blyss with an AI agent, and an apostrophe that only six real shells could settle.
date: 2026-12-19
translationKey: 261219-one-apostrophe-six-shells
tags: [blyss, ai]
---
````

The list above is a directive that stands empty:

````markdown
```{recentPosts}
```
````

## How to

1. Run `npx blyss new post "My first post"`: it creates a file named after today's date, such as `261220-my-first-post.md`, with `date` filled in.
2. Write a `description`: it is the teaser of the post in every list.
3. Add a few `tags`, such as `tags: [travel, photography]`.
4. Put the directive `{recentPosts}` (as above) wherever the newest posts belong, eg on your home page.

## Learn more

- [Posts and lists](/en/books/blyss/authoring/pages-and-posts/#posts-and-lists) in the Documentation
