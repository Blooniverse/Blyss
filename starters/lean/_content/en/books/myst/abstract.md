---
title: Abstract
description: The Myst Compass in two minutes, from the reasons for following Myst to the limits of the compatibility.
order: 1
translationKey: myst-abstract
---

**The idea.** A text should outlast the tool that publishes it. Blyss therefore invents as little syntax of its own as it can and follows [Myst](https://mystmd.org/), an open language for structured Markdown from the world of science. One Markdown file can then serve a website of Blyss, a book in Jupyter Book, an AI agent, and uses that nobody has thought of yet. [The reason why](/en/books/myst/reasons/) tells more.

**Where Blyss stands.** Callouts, figures, formulae, grids, cards, diagrams, widgets, labels and references are written as in Myst, and so are the main fields of the front matter. Myst's own tool reads every Markdown file of the starter, more than 200. The only directives that it does not know are Blyss's own additions, such as the components of the website.

**What comes next.** Widgets written in JSX or Typescript, then tabs, dropdowns and asides, then small roles such as `{kbd}` and `{abbr}`, tables with captions, and glossaries. The [roadmap](/en/books/myst/roadmap/) gives an order, but no dates.

**What Myst is.** A language, a specification and a set of tools, made by the community of Project Jupyter. Jupyter Book 2 is a ready-made configuration of these tools. [Myst at a glance](/en/books/myst/overview/) introduces them.

**The details.** [Myst specs](/en/books/myst/specs/) lists the directives, roles and fields of Myst in tables, each with its status in Blyss.

**In practice.** Four steps open a book of Blyss in Myst, and a short checklist brings a text from Myst to Blyss. The largest gap today is links from one doc to another, which each tool writes in its own way. See [To Myst and back](/en/books/myst/to-myst-and-back/).

**What Blyss is not.** It is no replacement for Jupyter Book: it runs no notebooks and makes no PDF files. Nor does it need Myst: it takes over the language, not the software, and stays small. [Differences and limits](/en/books/myst/differences/) gives the reasons.
