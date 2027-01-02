---
title: To Myst and back
description: Open a book of Blyss in Myst or Jupyter Book, bring texts from Myst to Blyss, and write Markdown that suits both.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-02
order: 6
translationKey: myst-to-and-back
tags: [myst, markdown, jupyter, front matter]
---

The routes below were tried with `mystmd` 1.15.0 and Jupyter Book 2.2.0 on the starter, whose Demo Book both tools build.

## Open a book of Blyss in Myst

Your website stays as it is: Myst needs one file and one link beside it.

1. In the folder of the website, create `myst.yml`. It names the book, here the Demo Book in English:

   ```yaml
   version: 1
   project:
     title: Demo Book
     toc:
       - file: _content/en/books/demo/index.md
       - pattern: _content/en/books/demo/**/*.md
   site:
     template: book-theme
   ```

2. Let Myst find the images, on Linux and Macos:

   ```bash
   ln -s static/assets assets
   ```

3. Start Myst, and open the address that it shows:

   ```bash
   npx mystmd start
   ```

   Those who have Jupyter Book installed use `jupyter book start` instead.

4. Keep the output of Myst out of Git: add the line `_build/` to `.gitignore`.

Blyss takes no notice of `myst.yml`, the link or `_build/`: `npx blyss build` works as before.

### What carries over

- **As it is**: Markdown, callouts, figures, formulae, grids, cards, footnotes, labels, references, citations and diagrams with `{mermaid}`. Widgets carry over as well if they are finished modules (`.mjs` or `.js`) of a single file.
- **After one step**: Myst makes no modules of the sources of widgets, such as `widgets/counter.jsx`. Make a finished one yourself, as in [One widget for Blyss and Myst](/en/books/blyss/components/widgets-with-packages/#one-widget-for-blyss-and-myst).
- **With a message**: Myst leaves out the fields that only Blyss has, such as `translationKey`.
- **Not at all**: components such as `{componentGallery}`, `{contribution}` and `{recentPosts}`. Myst reports an unknown directive and shows its source. A [plugin](https://mystmd.org/guide/javascript-plugins) of the same name can show them, such as that of the theme below.
- **Links between docs**: Blyss writes `/en/books/demo/writing/`, but Myst gives its pages addresses of its own. Such a link therefore leads nowhere in Myst. If the text moves for good, rewrite the links as links to files – as in `[Writing](./writing/index.md)`.
- **The order of the docs**: Myst sorts them by file name. For your own order, list the files in `toc` with one `file` each.

### With the look of your website

The starter brings a theme for Myst and Jupyter Book 2, in `_authoring/desktop/myst-theme/`. Blyss itself does not use it: Myst and Jupyter Book load it from there, as `myst.yml` tells them. It is experimental. With it, both tools show your texts in the look of the starter: with every language, posts, a tag cloud, feeds, structured data, the search and the players. The addresses start at the language as in Blyss, so links such as `/en/books/demo/writing/` work too.

Name the theme and its plugin in `myst.yml`:

```yaml
project:
  plugins:
    - _authoring/desktop/myst-theme/plugin/blyss.mjs
site:
  template: _authoring/desktop/myst-theme
  options:
    url: https://example.com
    folders: true
    languages: [en, de]
```

The plugin also keeps drafts out of `build --html`; without it, Myst publishes them. The `README.md` of the theme shows a complete `myst.yml` and names the limits. One of them is that the outputs of notebooks do not show.

### The same look without Blyss

A website of Myst or Jupyter Book can have this look without Blyss. Each release from 2.0.0 on brings two files, which both tools download by themselves. Name them in `myst.yml`, with the version that you want:

```yaml
version: 1
project:
  title: My Book
  plugins:
    - https://github.com/Blooniverse/Blyss/releases/download/v2.0.0/blyss-myst-plugin.mjs
site:
  template: https://github.com/Blooniverse/Blyss/releases/download/v2.0.0/blyss-myst-theme.zip
  options:
    url: https://example.com
    folders: true
```

To look at the files first, download the newest [theme](https://github.com/Blooniverse/Blyss/releases/latest/download/blyss-myst-theme.zip) and its [plugin](https://github.com/Blooniverse/Blyss/releases/latest/download/blyss-myst-plugin.mjs).

## Bring a text from Myst to Blyss

1. Copy the file into the website, such as into `_content/en/pages/` or into a [book](/en/books/blyss/authoring/books/).
2. Copy its images into `static/assets/img/` and name them by their path from there, such as `/assets/img/harbour.jpg`.
3. Copy the `.bib` files of its citations into `_content/bib/`.
4. Adapt what Blyss reads in another way:

   | In Myst | In Blyss |
   | --- | --- |
   | the authors, affiliations and licence of `myst.yml` | [`site`](/en/books/blyss/authoring/pages-and-posts/#authors-licence-and-image) in `blyss.config.js`; each text names its authors |
   | `license: MIT` and other identifiers than those of Creative Commons | the URL of the licence |
   | `abstract: \|` and other texts of several lines in the front matter | a text on one line, or leave the field out |
   | a line `% remark` | `<!-- remark -->` |
   | a line `+++` | leave it out |
   | `[](./other.md)` and `[text](./other.md)` | `[text](/en/pages/other/)`, with the URL of the page |
   | `[text](#label)`, to a label on another page | `[text](/en/pages/other/#label)` |
   | `[](https://doi.org/…)` | the same with a text |
   | `` {cite}`10.1093/comjnl/27.2.97` ``, with a Digital Object Identifier (DOI) alone | the same, with an entry of that DOI in a `.bib` file |
   | `[Section %s](#label)` | a text without the number |

5. Run the check:

   ```bash
   npx blyss check
   ```

   It names every file that would stop the build, and every option and field that Blyss does not know.

6. Look through the page, as these pass without a warning:

   - A directive or a role that Blyss does not know yet stays in the text as it is written. [Myst specs](/en/books/myst/specs/) shows which ones these are and what you can use instead.
   - A link with a text to a label that the page lacks leads nowhere.

## Write for both

A few habits keep a text at home in both tools:

| Instead of | Write | Because |
| --- | --- | --- |
| `Costs $5 and $10.` | `Costs \$5 and \$10.` | Myst takes the text between the dollar signs for a formula |
| `~~old~~` | `` {del}`old` `` | Myst does not strike text through between tildes |
| a link to the `id` that a heading gets by itself | a label above the heading, as in `(my-label)=` | the two tools make different ids, above all from letters such as ä and é |
| a label such as `(größe)=` | `(size)=`, with plain letters | Myst does not read the label |
| `% remark` | `<!-- remark -->` | Blyss shows the first one |
| `save_changes` in a widget | nothing, or `useState` in React | the theme of Myst does not know it yet, and the widget vanishes |
| `off` or `send` in a widget | nothing, as in [the rules for both](/en/books/blyss/components/#what-a-widget-can-rely-on) | they throw an error in the theme of Myst |
| `export default () => ({ render })` | `export default { render }` | the widget stays empty in Myst |
| `> **Note**` and other forms of one's own | `:::{note}` | both make a callout of it |

What stays open is the link from one doc to another. The [roadmap](/en/books/myst/roadmap/#under-consideration) names it first among the ideas.
