---
title: A new text in one command
description: One command creates a page, a post or a doc as a draft, with a front matter that is ready to fill.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 9
translationKey: demo-writing-new
tags: [authoring, cli, front matter]
---

No copying of old files, no forgotten fields: `npx blyss new` creates a page, a post or a doc for you. The file lands in the right folder, with the right name and a front matter that Blyss accepts. You only need a title.

## See it

One line in the terminal:

````text
$ npx blyss new post "My first post"
Created _content/en/posts/261220-my-first-post.md as a draft: remove its line draft: true to publish it.
````

And the file it created, ready for your text:

````markdown
---
title: My first post
description: ""
date: 2026-12-20
translationKey: 261220-my-first-post
draft: true
---
````

A post is named after today's date. A new text is always a [draft](/en/books/demo/writing/drafts/), and Blyss never replaces a file that exists already.

## The code

The command takes the kind of text (`page`, `post` or `doc`), its title and a few options:

````text
npx blyss new page "Contact"
npx blyss new post "My first post" --slug first-post
npx blyss new doc --book guide "Getting started"
npx blyss new post --lang de --key 261220-my-first-post "Mein erster Beitrag"
````

- `--lang` chooses another language than the default one.
- `--slug` sets the name of the file and the end of the address.
- `--key` makes the new text the translation of one in another language, by its `translationKey`.
- `--book` puts a doc into another book than the first; with `--slug index`, it starts a new book.

## How to

1. Open a terminal in the folder of your website.
2. Run `npx blyss new` with the kind and the title.
3. Open the file it names, write a `description` and the text.
4. Remove `draft: true` when the text is ready.

## Learn more

- [Commands](/en/books/blyss/installation/#commands) in the Documentation, with every option of `blyss new`
