---
title: The reason why
description: Six reasons why Blyss follows Myst, from texts that outlast their tool to the high standards of science.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: myst-reasons
tags: [myst, science, scientific writing]
---

A static-site generator could do well with a Markdown dialect of its own. Many do, and their authors notice it when they move: what the dialect added is lost. Blyss has chosen the other way, for these reasons.

## Texts that outlast their tool

A text often lives longer than the software that shows it. Suppose its callouts, figures and references are written in a language that several tools read. A change of tool is then a matter of settings, not of rewriting. This holds in both directions: a text from Myst should feel at home in Blyss, and one from Blyss in Myst.

It also means that nobody has to trust Blyss for ever. A tool that is easy to leave is easier to choose.

## More than a website

Blyss builds websites, but it sees them as one use of a text among several. The Markdown file is the source, and it says what things *are*: this is a warning, this is a numbered figure, and this sentence refers to that formula. Such a *structured text* can be used again and again:

- **A website**, in every language and with any theme.
- **A book** in Jupyter Book, from the same files.
- **AI agents**, which read and write the same plain text as people do. They find its structure without guessing. See [Agentic co-authoring](/en/books/blyss/agentic-co-authoring/).
- **Later uses** – such as page snapshots that stay readable on their own, or formats that do not exist yet.

This goes beyond a static-site generator: Blyss cares for the text first, and for the website because of it.

## A standard instead of a dialect

Myst builds on [Commonmark](https://commonmark.org/), the common standard of Markdown. It adds two forms to it, directives and roles, through which everything else enters. There is a written [specification](https://mystmd.org/spec) with test cases, and changes to it are discussed in public. The makers of Myst call the specification unfinished, and parts of it may still change. Yet a shared language that is still growing serves authors better than a private one that nobody else reads.

## The high standards of science

Myst comes from scientific and technical writing, which asks more of a text than most websites do. Figures and formulae have numbers that stay right when their order changes. References name their target, so that a wrong one is found. Images have alternative texts, authors have names, and formulae are formulae, not pictures.

What helps a dissertation also helps a manual, a course and a blog. Blyss takes these standards over and is stricter in places: where Myst shows "??" for a missing number, Blyss stops. The mistake is thus found before a reader finds it.

## Ideas from research

The people behind Myst and Jupyter Book do research, teach, and publish what they learn about publishing. Their work began with a grant of the Sloan Foundation and is now part of Project Jupyter. New ideas are tried there early. One example is [widgets](https://mystmd.org/guide/widgets), small interactive programs that run in a notebook as well as on a page. Blyss can take over what has proved itself, instead of inventing it a second time.

## Less to invent, less to learn

Each name that Blyss shares with Myst is one that nobody has to learn twice. Those who know Myst can write for Blyss at once, and those who learn Blyss learn Myst on the way. Its documentation answers questions about Blyss, too, for people and for AI agents alike.

Following also keeps Blyss small. A question such as "What should the option be called?" already has an answer.

## What compatibility does not mean

- **No dependency.** Blyss reads the language with its own small engine and needs none of Myst's software. The [parser of Myst](/en/books/blyss/markdown-and-more/#reading-with-myst-parser) is an experimental option.
- **No imitation.** Blyss keeps what makes it Blyss: equal languages, components, posts and feeds, and pages that work without Javascript.
- **No blind following.** Where a rule of Myst does not suit a website, Blyss differs and [says why](/en/books/myst/differences/).
