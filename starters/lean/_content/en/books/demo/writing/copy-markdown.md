---
title: Copy Markdown
description: One button copies the Markdown of a doc, ready to paste into your notes, an email or an AI assistant.
order: 6
translationKey: demo-writing-copy-markdown
---

Want to quote a doc in your notes, adapt it for your own website or ask an AI assistant about it? The **Copy Markdown** button puts the doc's text on your clipboard, as the plain Markdown it was written in.

## See it

The button sits right below the title of this doc. Click it, then paste into any editor. You get the title as a heading and the text below it, with its headings, lists and code intact. The front matter and the navigation stay behind.

The button appears on every doc of every book, not on pages or posts. Copying needs a secure connection (HTTPS or your own computer during the [live preview](/en/books/demo/writing/live-preview/)) and a browser that allows it. Otherwise, the button says so.

## The code

There is nothing to write: the starter's book template has the button. What you paste looks like this, starting with the title of the doc:

````markdown
# Copy Markdown

Want to quote a doc in your notes, adapt it for your own website or ask an AI assistant about it?
````

Its label comes from `copyMarkdown` in the `labels` of each language in `blyss.config.js`:

````js
copyMarkdown: "Copy Markdown",
markdownCopied: "Markdown copied.",
````

## How to

1. Open any doc of a book.
2. Click **Copy Markdown** below its title.
3. Paste the text wherever you like.
4. Component blocks and other directives, such as `{recentPosts}`, arrive as written, not as what they show.

## Learn more

- [Docs: front matter](/en/books/blyss/authoring/books/docs/#front-matter), which tells what the button copies
