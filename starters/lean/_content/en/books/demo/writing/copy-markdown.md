---
title: Copy Markdown
description: One button copies the Markdown of a doc, a page or a post, ready to paste into your notes, an email or an AI assistant.
order: 6
translationKey: demo-writing-copy-markdown
---

Want to quote a doc in your notes, adapt it for your own website or ask an AI assistant about it? The **Copy Markdown** button puts the doc's text on your clipboard, as the plain Markdown it was written in.

## See it

The button sits at the top right of this doc, beside its title. Click it, then paste into any editor: you get the title as a heading and the text below it, with its headings, lists and code intact. The front matter and the navigation stay behind.

The button appears on every doc, page and post. The home pages, the lists and the 404 pages do without it. Copying needs a secure connection (HTTPS or your own computer during the [live preview](/en/books/demo/writing/live-preview/)) and a browser that allows it; otherwise, the button says so when you click it.

### The button and `index.md`

The text comes from a file with a URL of its own, for AI agents and other programs. Add `index.md` to the URL of the page, as in [this doc's Markdown](/en/books/demo/writing/copy-markdown/index.md). The button copies this file without the front matter at its top:

| | The button | `index.md` |
| --- | --- | --- |
| For | readers, who paste the text | programs, which fetch it |
| Begins with | the title as a heading | front matter (title, description, URL, language, dates, authors and tags), then the title as a heading |
| Found on | docs, pages and posts | these and the home pages, there with the hero |
| Needs | a click, Javascript and a secure connection | only the URL |

## The code

There is nothing to write: the starter's templates have the button. What you paste looks like this, starting with the title of the doc:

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

1. Open any doc, page or post.
2. Click **Copy Markdown** beside its title.
3. Paste the text wherever you like.
4. Component blocks and other directives, such as `{recentPosts}`, arrive as written, not as what they show.

## Learn more

- [Docs: front matter](/en/books/blyss/authoring/books/docs/#front-matter), which tells what the button copies
- [Deployment and SEO: for AI agents and other programs](/en/books/blyss/deployment/#for-ai-agents-and-other-programs)
