---
title: Any editor you like
description: Your website is plain Markdown files in folders, so you can write with the editor you already know.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-02
order: 11
translationKey: demo-writing-editors
tags: [authoring, markdown, editors, local-first]
---

There is no special program to learn and no database to log in to. Every page, post and doc of a Blyss website is a plain Markdown file in a folder. That lets you write with whatever editor you enjoy. And your texts stay yours, readable in any editor for years to come.

## See it

```{image} /assets/img/blyss/books/demo/writing/any-editor.svg
:alt: A folder of text files, opened in three different editors
:width: 60%
:align: center
```

This very doc is the file `_content/en/books/demo/writing/any-editor.md`. Open it in a plain text editor, a code editor or a Markdown app: you see the same text. Markdown apps such as [Marktext](https://marktext.me) and [Obsidian](https://obsidian.md) open such files directly; with Obsidian, the folder `_content/` can be your vault.

Blyss's additions to Markdown (such as callouts and component blocks) are plain text as well: an editor that does not know them shows them as text or as code, and nothing gets lost.

## The code

The content of a website is a tree of folders, one per language and kind of text:

````text
_content/
├── en/
│   ├── pages/    about.md, privacy.md …
│   ├── posts/    261219-one-apostrophe-six-shells.md …
│   └── books/    blyss/, demo/
└── de/
    ├── pages/    about.md, datenschutz.md …
    ├── posts/    261219-ein-apostroph-sechs-shells.md …
    └── books/    blyss/, demo/
````

## How to

1. Open the folder of your website, or just `_content/`, in your editor.
2. Edit and save; with the [live preview](/en/books/demo/writing/live-preview/) running, your browser shows the change.
3. Keep your website in Git to track every change, and to work on it from several computers or with others.
4. Prefer to edit in the browser? Content management systems that edit Markdown files in a Git repository can work on these files too. Two examples are [Decap CMS](https://decapcms.org/) and [Tina](https://tina.io/). You set up such a system yourself, as Blyss brings no configuration for it.
5. Do you write with Marktext? Give its window the look of the starter:
   - In Marktext, open Preferences, then "Appearance". Turn off "Follow system appearance" and choose the theme "Light".
   - Copy the contents of `_authoring/desktop/marktext-theme/blyss-editor.css` into the field that "Custom CSS" opens there.
6. Do you export texts with Marktext? Its [export theme](https://marktext.me/docs/export-themes) "Blyss" gives the HTML and PDF files the same look. It is a file of its own, which the field "Custom CSS" does not take:
   - Copy `_authoring/desktop/marktext-theme/blyss.css` of your website into `themes/export/` in the folder where Marktext keeps its data. Create the folder if it is missing. Marktext keeps its data in `~/.config/marktext` on Linux, in `~/Library/Application Support/marktext` on Macos and in `%APPDATA%\marktext` on Windows.
   - Restart Marktext and export a text. Choose "Blyss" in the export dialog, on the tab "Theme": the themes of the preferences do not list it.
   - Change the colours at the top of both files if your website has its own. Marktext shows the directives of Blyss as code or text.

## Learn more

- [Markdown and more](/en/books/blyss/markdown-and-more/) in the Documentation, on what Blyss reads in a Markdown file
- [Website structure](/en/books/blyss/installation/#website-structure), the folders of a website
