---
title: Myst at a glance
description: What Myst and Jupyter Book 2 are, where they come from, which tools read Myst, and how they compare with Blyss.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: myst-overview
tags: [myst, jupyter, scientific writing]
---

## What Myst is

Myst, pronounced like "mist", is short for Markedly Structured Text. The name stands for three things:

- **A language**: a superset of Commonmark. It adds *directives* (blocks such as a callout or a figure) and *roles*, which do the same within a line. See [Directives](/en/books/blyss/authoring/markdown-spice/#directives).
- **A [specification](https://mystmd.org/spec)**: it describes the language and the *abstract syntax tree* (AST), the structure that programs read from a text. It also contains test cases that a program can be checked against.
- **A set of tools**: the *Myst document engine* (`mystmd`) reads such texts. It makes websites, PDF files, Word documents and more from them.

A short example, which Blyss and Myst read alike:

````markdown
:::{tip} Before you start
:class: dropdown
Read [](#fig-rings) first.
:::

```{figure} /assets/img/blyss/gallery/rings.svg
:label: fig-rings
:alt: Rings in orange and blue

The rings of the gallery.
```
````

## What Jupyter Book 2 is

[Jupyter Book](https://jupyterbook.org/) makes books and websites from texts and *notebooks*. Notebooks are documents that hold text, code and the results of that code. Version 2 is a new start, built on the Myst document engine. It is a ready-made configuration of that engine for books. By its own account, both do the same, and only the name of the command differs.

Three names are easily confused:

| Name | What it is |
| --- | --- |
| Jupyter Notebook | a program to write and run notebooks |
| Jupyter Book 1 | the older version, built on Sphinx, the documentation tool of the Python world |
| Jupyter Book 2 | the current version, built on Myst |

## Where they come from

| Year | What happened |
| --- | --- |
| 2018 | Jupyter Book starts as a collection of scripts for textbooks. |
| 2020 | Jupyter Book is rebuilt on Sphinx, and Myst is created to give Markdown the powers of Sphinx. A grant of the Sloan Foundation pays for the work. |
| 2022 | The specification of Myst begins, and so does the document engine. The engine is a joint work of the Executable Books team with Curvenote and 2i2c. |
| 2024 | Jupyter Book becomes a part of Project Jupyter, together with the Myst document engine. |
| 2025 | Jupyter Book 2.0.0 is released in November. |

The sources are the [history of Myst](https://mystmd.org/guide/background), the [history of Jupyter Book](https://jupyterbook.org/community/history) and its [releases](https://pypi.org/project/jupyter-book/#history).

## What guides Myst

The community has written down its [guiding principles](https://mystmd.org/guide/guiding-principles). Some of them could be those of Blyss:

- One reusable source from which every format is made.
- Links and data about a text have a value of their own.
- Extension points instead of special solutions.
- A community leads the project, not a single company.

One of them is not: Myst treats computing as a first-class citizen, with code that runs in the document. Blyss leaves that to Jupyter Book.

## Who else reads Myst

- **[Sphinx](https://myst-parser.readthedocs.io/en/latest/)**, through an extension: the oldest way, widespread in the documentation of Python projects.
- **[Jupyterlab](https://github.com/jupyter-book/jupyterlab-myst)**, the workbench for notebooks, through an extension.
- **[The sandbox](https://mystmd.org/sandbox)** of Myst, to try the language in a browser.
- **Blyss**, for the part that [Myst specs](/en/books/myst/specs/) lists.

## Which tool for what

| You want to | Blyss | Jupyter Book 2 |
| --- | --- | --- |
| publish a website with pages, posts and books | yes | books and articles |
| write in several languages, with linked translations | yes, its core | not built in |
| run code and show its results | no | yes, its core |
| cite sources and list them | yes, in one style | yes, also from a Digital Object Identifier (DOI) alone |
| make PDF files and Word documents | no | yes |
| let readers use interactive widgets | yes | yes, also with code that runs |
| publish plain files that need no framework in the browser | yes | its pages are an application in React |
| change every template yourself | yes, in plain HTML | themes in React |

The two do not exclude each other: the same Markdown can be a website with Blyss today and a book with Jupyter Book tomorrow. [To Myst and back](/en/books/myst/to-myst-and-back/) shows how.
