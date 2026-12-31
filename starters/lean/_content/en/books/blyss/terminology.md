---
title: Terminology
description: The terms of Blyss, compared with plugins, extensions, modules, widgets, blocks and islands elsewhere.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 0
translationKey: blyss-terminology
tags: [blyss, components, myst, jupyter, widgets, drupal, wordpress]
---

Many programs use the same words for different things. This doc sums up the terms of Blyss first. It then compares them with those of Myst, Jupyter Book, Drupal, Wordpress and Astro. The doc also covers words that Blyss itself does not use.

## The terms of Blyss

| Term | Meaning | More |
| --- | --- | --- |
| *page* | a Markdown file in `pages/` | [Pages and posts](/en/books/blyss/authoring/pages-and-posts/) |
| *post* | a dated Markdown file in `posts/` | [Pages and posts](/en/books/blyss/authoring/pages-and-posts/) |
| *doc* | a Markdown file in a book, such as this one | [Docs](/en/books/blyss/authoring/books/docs/) |
| *book* | a directory of docs with a navigation of its own | [Books](/en/books/blyss/authoring/books/) |
| *front matter* | the fields at the start of a Markdown file, such as `title` | [Front matter](/en/books/blyss/markdown-and-more/#front-matter) |
| *fragment* | a text that a template shows, such as `footer.md` on every page | [Fragments](/en/books/blyss/authoring/pages-and-posts/#fragments-and-components) |
| *region* | the hero or the overlay | [Hero and overlay](/en/books/blyss/templates/#hero-and-overlay) |
| *directive* | a part of a text that names its kind in braces, such as `{note}` | [Directives](/en/books/blyss/authoring/markdown-spice/#directives) |
| *component* | a native Markdown component of Blyss, a reusable element in `components/`: a template and, if need be, a stylesheet, a script and a data file | [Components](/en/books/blyss/components/) |
| *block* | a directive that shows a component, such as `{componentSlider}` | [Blocks](/en/books/blyss/components/#blocks) |
| *data file* | the Javascript that prepares a component while the website is built | [Component templates and data](/en/books/blyss/components/#component-templates-and-data) |
| *widget* | a small interactive program that `{anywidget}` shows | [Widgets](/en/books/blyss/components/#widgets) |
| *template* | an HTML file with placeholders for the content | [Templates](/en/books/blyss/templates/#templates) |
| *theme* | the look of a website: its templates, stylesheets, fonts, images and components | [Your own theme](/en/books/blyss/templates/#your-own-theme) |
| *starter* | the complete website that `blyss init` copies | [Installation and commands](/en/books/blyss/installation/) |
| *engine* | Blyss itself, without any website | [Developing Blyss](/en/books/blyss/development/) |

## Extension, plugin, module and widget

These words overlap, and each program draws the lines between them differently:

| Term | Usual meaning | In Blyss |
| --- | --- | --- |
| Extension | anything that adds to a program: the most general of these words. Sphinx (on which Jupyter Book 1 builds) uses it for what Myst calls a plugin. | no term of its own |
| Plugin, also plug-in | an extension that a program loads through a fixed interface, while the program itself stays as it is | a component: it shows something and can add directives, but it cannot change how Blyss reads Markdown or builds pages |
| Module | a part with a purpose of its own: in Javascript, it is a file that exports something; in Drupal, a package that can change almost anything. | only the meaning of Javascript: each widget is a module |
| Widget | a small element of a page, often an interactive one | an interactive module that `{anywidget}` shows |
| Web component | an HTML element of one's own, which a script defines | how the starter's interactive components are made |
| Package | what a package manager such as npm installs | Blyss itself; components and widgets are files of the website |

The components of a website are thus its plugins: Blyss finds them in `components/`, and you can copy them from one website to another. Only a deeper change concerns the engine, which stays small in this way. What you need depends on what you want to add:

- **A box, a figure or a grid in a text**: use a [directive](/en/books/blyss/authoring/markdown-spice/#directives).
- **An element with settings, which several pages show**: write a [component](/en/books/blyss/components/#component-templates-and-data).
- **A small interactive program, which Myst can show as well**: write a [widget](/en/books/blyss/components/#write-a-widget).
- **Another look**: change the [theme](/en/books/blyss/templates/#your-own-theme).
- **Another way to read Markdown or to build pages**: this takes a [change to the engine](/en/books/blyss/development/).

## Coming from Myst or Jupyter Book

Blyss follows [Myst](https://mystmd.org/); so does Jupyter Book 2, which builds on it. Most terms therefore mean the same; [The Myst Compass](/en/books/myst/) tells more:

| Myst | Blyss |
| --- | --- |
| Project | website |
| `myst.yml` | `blyss.config.js` |
| Page | page, post or doc |
| Table of contents, `toc` | the navigation of a book, which `order` in the front matter arranges |
| Directive, role | the same, but Blyss knows only [some of them](/en/books/blyss/markdown-and-more/#myst) |
| Plugin that adds directives | component, whose data file can name further `directives` |
| Plugin that adds roles or transforms texts | none |
| Widget, `{anywidget}` | the same |
| Theme or template, two words for one thing | two things: a template is one file, and a theme is everything that makes the look |

## Coming from Drupal

A module of Drupal can do almost anything, so it has no single counterpart:

| Drupal | Blyss |
| --- | --- |
| Module that shows something, such as a slider | component |
| Module that is interactive in the browser | widget, or a component with a script |
| Module that changes how pages are built | none: this takes a change to the engine |
| Module of the core, such as the one for menus | built in, if Blyss has the feature |
| Plugin: an exchangeable part of a module, such as a type of block | none; a component comes closest |
| Theme | theme |
| Region: any area of the theme that holds blocks, such as a sidebar | only the hero and the overlay; every other area is a placeholder in a template |
| Block: content that is placed in a region | a component within a text; a text for many pages is a fragment |
| Node | page, post or doc |
| Taxonomy term | tag |
| Field widget: the input for a field in an editing form | none: authors edit Markdown files |

## Coming from Wordpress

| Wordpress | Blyss |
| --- | --- |
| Plugin | component, widget or none, like a module of Drupal |
| Theme | theme |
| Block: any part of a text or of the layout, such as a paragraph or a gallery | Markdown, a directive or a component |
| Shortcode, such as `[gallery]` | block, such as `{componentGallery}` |
| Widget: a part of a sidebar or of a footer, such as the newest comments | fragment, or a component in a template |
| Page, post, tag | the same |

## Coming from Astro

Astro calls its architecture *islands*: a page is static HTML, and only some parts of it load Javascript. These parts are the islands; each loads its Javascript on its own. The pages of Blyss work in the same way, but Blyss has no word for it:

| Astro | Blyss |
| --- | --- |
| Astro component, which becomes HTML | component without a script |
| Client island: an interactive component, such as one in React | widget, or a component with a script |
| HTML of an island before its script runs | that of the template of a component; a widget starts empty, as with `client:only` |
| `client:visible`, which loads an island once it is visible | how every widget loads, shortly before it is visible |
| `client:load`, `client:idle`, `client:media` | none |
| Server island, `server:defer` | none: a finished website is only files, without a program on the server |
| Adapter for a host | none: Blyss writes the [files of the hosts](/en/books/blyss/deployment/) itself |
