---
title: Posts
description: Dated posts for news and stories, and a list of the newest ones on any page you choose.
order: 2
translationKey: demo-writing-posts
---

News, release notes, a story from your week: a *post* is a text with a date. Blyss sorts your posts by it, lists them in an archive and shows the newest ones wherever you ask for them.

## See it

The list below is not typed by hand. Blyss fills it with the three newest posts of this website, in the language of this page, each time it builds:

{{recentPosts}}

Publish a new post, and it moves to the top of this list, of the archive and of its feed by itself.

## The code

A post is a Markdown file in `_content/en/posts/`. Its front matter adds a date and tags to that of a page:

````markdown
---
title: One apostrophe, six shells
description: A day of work on Blyss with an AI agent, and an apostrophe that only six real shells could settle.
datePublished: 2026-12-19
translationKey: 261219-one-apostrophe-six-shells
tags: [Blyss, AI]
---
````

The list above is a single line, a paragraph of its own:

````markdown
{{recentPosts}}
````

## How to

1. Run `npx blyss new post "My first post"`: it creates a file named after today's date, such as `261220-my-first-post.md`, with `datePublished` filled in.
2. Write a `description`: it is the teaser of the post in every list.
3. Add a few `tags`, such as `tags: [Travel, Photography]`.
4. Put `{{recentPosts}}` on a line of its own wherever the newest posts belong, eg on your home page.

## Learn more

- [Posts and lists](/en/books/blyss/authoring/pages-and-posts/#posts-and-lists) in the Documentation
