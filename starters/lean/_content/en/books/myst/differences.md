---
title: Differences and limits
description: Where Blyss deliberately departs from Myst and why, what it leaves out, and when Jupyter Book is the better choice.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 7
translationKey: myst-differences
tags: [myst, markdown, jupyter]
---

Blyss follows Myst wherever it can. This doc names the places where it does not, so that no difference surprises you.

## Deliberate differences

| Subject | Myst | Blyss | Reason |
| --- | --- | --- | --- |
| A reference without a text to a missing label | warns and goes on | stops the build | it would show nothing |
| A reference to a number that is missing | shows "??" | stops the build | the mistake is found before a reader finds it |
| A citation without a source | warns and goes on | stops the build | the text would lack its source |
| The list of sources | follows the footnotes | stands before the footnotes | this is the order of the style that the list follows, that of the American Psychological Association (APA) |
| A Digital Object Identifier (DOI) that no `.bib` file holds | is looked up at doi.org | stops the build | the build fetches nothing from other servers |
| An unknown option of a directive | warns | stops the build, unless Myst knows the option | it is most likely misspelt |
| The authors of the project | are the authors of each page without its own | belong only to the texts that name them | the publisher of a website answers for its other texts |
| An author with an unknown `id` alone | the `id` becomes the name | stops the build | it is most likely misspelt |
| A mistyped Open Researcher and Contributor ID (ORCID) | passes if its form is right | stops the build | it could name another person |
| An unknown licence | warns | stops the build | the structured data need a URL |
| Dollar signs in prices | `$5 and $10` becomes a formula | it stays a text | prices are more common on websites than such formulae |
| Data of a widget | JSON or JSON5 | JSON | JSON5 would need a further package |
| A widget of another website | is copied by the build | is loaded by the browser of the visitor | the build fetches nothing from other servers |
| Sources of widgets, such as JSX | are not read | become modules | nobody should need a second tool for a widget |
| What a widget gets | `model` and `el` | also `signal`, `host` and a complete `model` | the [specification of anywidget](/en/books/blyss/components/#what-a-widget-can-rely-on) asks for them |
| Paths that start with `/` | the folder of the project | also `static/` | every link of a website of Blyss works like this |
| Theme and template | two words for one thing | two things | a [theme](/en/books/blyss/templates/#your-own-theme) is all that makes the look, a template one file |

Some things are not a matter of Myst at all. Languages, translations, posts, tags and feeds belong to a website; Blyss arranges them in its own way.

## Limits

These rules decide what Blyss takes over:

- **The language, not the software.** Blyss has three dependencies, none of which has any of its own. The parser of Myst alone brings about 60 packages. It stays an [experimental option](/en/books/blyss/markdown-and-more/#reading-with-myst-parser).
- **Text, not computing.** Blyss runs no code of a text: neither when it builds a website nor in the browser of a visitor – except for components and widgets.
- **The web, not print.** PDF files, Word documents and LaTeX are the business of Myst.
- **Plain pages.** What Blyss publishes is HTML that can be read without Javascript.
- **One step at a time.** Each part of Myst that Blyss reads needs tests and a look that fits. It also needs docs in every language of the starter.

## When Jupyter Book is the better choice

Take Jupyter Book, or Myst itself, if your work needs one of these:

- Code that runs and shows its results.
- Citations in further styles, or from a DOI alone.
- An article for a journal, or a book for print.
- Theorems, proofs and exercises with numbers of their own.

Your texts need not decide for ever: see [To Myst and back](/en/books/myst/to-myst-and-back/).
