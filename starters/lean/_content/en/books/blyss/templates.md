---
title: Templates and the lean theme
description: Customise templates, layout, regions and fonts.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 5
translationKey: blyss-templates
tags: [design, templates, navigation]
---

## Templates

Blyss has no built-in templates: it renders the content of a page with a content template from `templates/`, and the result inside `document.html`. The starter supplies:

- `document.html`: the document around every page.
- `home.html`: the content template of the home pages.
- `page.html`: that of the pages, and of every other kind of page without a template of its own.
- `post.html`: that of the posts.
- `book.html`: that of the docs.
- `list.html`: that of the lists (the archive of the posts, the tag index and the pages of each tag). A list is no article of its own. The starter's `list.html` therefore puts it directly into `<main>`, while each card of a text is an `<article>`.
- `hero.html` and `overlay.html`: the templates of the two regions.

Without `home.html`, `book.html` or `list.html`, Blyss uses `page.html`; without a region template, that region is absent.

Content templates can use these placeholders:

- `{{title}}` and `{{description}}`: the title and the description of the page.
- `{{subtitle}}`: its `subtitle`, or its description if it has none; `home.html` shows it below the title.
- `{{subtitleBlock}}`: its `subtitle` as `<p class="subtitle">`, and nothing without one; the starter shows it below the title of pages, posts and docs.
- `{{detailsBlock}}`: a `<details>` with the next three placeholders inside. Its button shows the label `details` and the `date`. It is empty on the home page, on the not-found page and for a text without any of the three.
- `{{dateBlock}}`: its `date` (if it has one) and after it its `dateModified` unless they are the same, as in `2026-11-10 (updated 2026-11-12)`. Without a `date`, the modification date stands alone (as in `Updated 2026-11-12`). The label `updated` names it.
- `{{author}}`: the authors of a text that names them in `authors`, as `<p class="author">`.
- `{{tags}}`: the tags of a page, a post or a doc.
- `{{content}}`: its text; in `list.html`, the list that Blyss generates.
- `{{basePath}}`: the path of a website [below a path](/en/books/blyss/deployment/#below-a-path), and empty otherwise.
- The placeholders of the [components](/en/books/blyss/components/).
- `{{bookToc}}`: the table of contents of a page, a post or a doc. It is empty without second- or third-level headings. The home page, the not-found page and the lists have none. The starter loads `page-outline.js` right below it.
- In `book.html` also `{{bookNavigation}}` and `{{bookPager}}`: the book's navigation and the links to the previous and next doc. They are empty outside docs. See [Navigation](/en/books/blyss/authoring/books/navigation/).
- `{{copyMarkdownLabel}}`, `{{markdownCopiedLabel}}`, `{{markdownCopyFailedLabel}}` and `{{markdownCopyUnavailableLabel}}`: the labels of the Copy Markdown button.

`document.html` can use these placeholders:

- `{{content}}`: the content template with its placeholders filled.
- `{{hero}}` and `{{overlay}}`: the two regions.
- `{{pageTitle}}` and `{{description}}`: the title of the page (followed by the name of the website) and the description of the page.
- `{{robots}}`: asks search engines not to index a not-found page, and is empty on every other page.
- `{{locale}}` and `{{languageKey}}`: the locale and the key of the page's language.
- `{{canonicalUrl}}`, `{{alternateLinks}}` and `{{jsonLd}}`: the canonical URL of the page, the links to its translations and its JSON-LD.
- `{{feedLinks}}`: the links to the [RSS feeds](/en/books/blyss/deployment/). The first leads to the feed of the posts in the page's language. In a doc, that of its book follows. The placeholder is empty if `feeds.enabled` is `false`.
- `{{exportLinks}}`: the links to the [Markdown of the page and the graph of its language](/en/books/blyss/deployment/#for-ai-agents-and-other-programs), for programs. The Copy Markdown button of the starter reads its text there and hides without the link to the Markdown. Lists only link to the graph, and the 404 pages to neither. `exports` in `blyss.config.js` turns off each of the two.
- `{{languageSwitcher}}`: the language switcher, unless `site.languageSwitcher` hides it.
- `{{mainNavigation}}`: the links of the top bar, which `mainNavigation` in `blyss.config.js` lists; see [Main navigation](/en/books/blyss/configuration/#main-navigation).
- `{{kind}}`: `home`, `page`, `post`, `book`, `list` or `not-found`.
- `{{basePath}}`: as in the content templates.
- The layout placeholders below.
- The labels of the page's language as `{{<key>Label}}`, fragments as `{{<name>Title}}`, `{{<name>Content}}` and `{{<name>Sections}}` (see [Fragments](/en/books/blyss/authoring/pages-and-posts/#fragments-and-components)), and the placeholders of the components.

Template placeholders take precedence over components and fragments of the same name.

The layout placeholders hold the `layout` settings of `blyss.config.js`, whose comments name the allowed values:

- `{{layoutMargin}}`, `{{layoutPaddingHero}}` and `{{layoutPaddingOverlay}}`: `margin`, `paddingHero` and `paddingOverlay`.
- `{{layoutAlign}}`: `alignHome` on the home pages and `alignOther` on all other pages.
- `{{layoutAlignHero}}` and `{{layoutAlignOverlay}}`: `alignHero` and `alignOverlay`.

The starter passes them, like `{{kind}}`, through body attributes and CSS variables to `static/assets/css/main.css`.

A placeholder that its template cannot fill (such as a misspelt one) stops the build. The message names the template. A fragment that only some languages have is empty in the others.

## Your own theme

Blyss has no theme of its own. The lean theme is the files that `blyss init` copied from the starter into the website: `templates/`, `components/` and the stylesheets, fonts and images in `static/assets/`. They belong to the website, and no update of Blyss changes them. The texts in `_content/` stay as they are with any theme.

- **Adapt it**: change these files.
- **Replace it**: put templates, stylesheets and components of your own in their place. Use the placeholders above in them.
- **Keep several**: point `directories.templates`, `directories.static` and `directories.components` in `blyss.config.js` to the directories of a theme (such as `themes/dark/templates`). Changing the three paths switches the theme.
- **Start from it**: `blyss init --starter <path>` copies a website of your own with its theme into a new website. In the same way, `blyss init` copies the lean starter. See [Commands](/en/books/blyss/installation/#commands).

## Top bar and fonts

The sticky top bar in `document.html` holds:

- A placeholder logo. Replace `static/assets/img/blyss/logo.svg` and adjust its image's alt text and dimensions in the template.
- The main navigation, whose links `mainNavigation` in `blyss.config.js` lists.
- A search field, which [searches the website in the browser](/en/books/blyss/deployment/#for-the-search-field). `{{searchIndex}}` is the URL of its index, empty with `search: false`.
- The language switcher.

The bar wraps on narrow screens.

The head of a table in a text sticks below the bar while its rows scroll by. This works in Chrome and Edge from version 156 on. In browsers that do not support it yet, the head scrolls away with its table.

The size of the text follows the window: `main.css` sets it to 3% of the shorter side, and at least to 16px. A larger default size in the browser raises this minimum. The zoom of a browser makes the window smaller by as much, which would cancel it out. `static/assets/js/zoom.js` therefore tells `main.css` the zoom:

- **Chrome, Edge and Safari**: texts and spacing grow and shrink with the zoom. In Safari, this takes version 26.4 or newer.
- **Little room**: a window that has become narrow for its text shows the navigation above the text. In a low one, the top bar scrolls away with the page.
- **Firefox**: it doesn't let a page tell its zoom from the density of the display. Texts there only grow at a high zoom, eg from about 200% on in a Full HD window. Readers can turn on "Zoom text only" in the settings of Firefox, which works at each step.

The head of `document.html` links the placeholder favicon, the logo's mark. Replace `static/assets/img/blyss/favicon.svg` with your own.

The template loads Fira Sans Condensed (for text) and Fira Mono (for code) from Google Fonts, which exposes visitors' IP addresses to Google. For privacy, host the fonts yourself:

1. Download them from Google Fonts: [Fira Sans Condensed](https://fonts.google.com/specimen/Fira+Sans+Condensed) and [Fira Mono](https://fonts.google.com/specimen/Fira+Mono).
2. Place the `.woff2` files in `static/assets/fonts/`.
3. Declare them with `@font-face` in `static/assets/css/main.css`.
4. Remove the three Google Fonts links from `document.html`.

Formulas use the local Temml stylesheet and font in `static/assets/temml/`, without a remote request:

- The stylesheet uses a system math font when available; Temml's [installation guide](https://temml.org/docs/en/administration.html) describes alternatives.
- The stylesheet and `Temml.woff2` must match Blyss's Temml version; replace them from `node_modules/temml/dist/` when the changelog calls for it.

## Hero and overlay

`{{hero}}` and `{{overlay}}` insert the templates of the two regions in `document.html`:

- The hero follows home-page content.
- The *overlay* is a bottom bar whose button opens a panel. Close it with its button, Escape or an outside click; the browser's Popover API does this without Javascript.

In the starter, the footer (`footer.md`) ends every page. It is flat and not sticky, and starts on the left whatever `alignHome` and `alignOther` say. It ends in a strip as tall as the overlay's bar. At the end of the page, this strip lies behind the bar. A flat `footer.md` fills the strip: either a single paragraph without a heading or, as in the starter, sections. Each section is a `####` heading followed by one paragraph. Short texts make one line, so that the whole footer lies behind the bar; longer ones wrap, each section in its column. A longer footer rises above the bar in the overlay's tint. While the footer comes into view, the bar fades into it and leaves only its button. The links of the footer stay clickable through the bar.

`_content/<language>/hero.md` and `overlay.md` hold all that the two regions show, in the order of the file. They hold Markdown as a page does: text, [components](/en/books/blyss/components/#components-of-the-hero-and-the-overlay) and [directives](/en/books/blyss/authoring/markdown-spice/#directives) such as a [grid of cards](/en/books/blyss/authoring/markdown-spice/#grids-and-cards). The `overlay` and `synchroniseHeroOverlay` comments in `blyss.config.js` explain the page kinds and the synchronisation. Beyond them:

- A region is omitted in a language that lacks its file. The same applies if the file shows nothing, for example because it holds only comments.
- `overlay.showOn` applies to page kinds, not individual pages; an unnamed kind is enabled.
- Layout settings still apply separately when the regions are synchronised.
- The headings of a region get no anchors, so they never clash with those of the page.

A region template shows its file with `{{content}}`, and can use the document placeholders other than `{{hero}}` and `{{overlay}}`. A template without `{{content}}` stops the build if a page shows its region.

The starter's files open each part of a region with a `###` heading, such as "Why Blyss" at the top of the hero. In the overlay, it shows as a label. In the hero and in the content after it, it has the colour gradient of the home page's own `###` heading, the other way round. The grids of a region have smaller type, and `centerExtra` in `alignHero` and `alignOverlay` keeps the texts of their cards left-aligned.

The starter's `hero.html` ends with the *content after the hero*, a section below the hero. It shows the fragment `_content/<language>/heroAfter.md`: its title as the heading (`{{heroAfterTitle}}`) and its content below that (`{{heroAfterContent}}`). The content can hold directives and components as in the hero. In the starter, the section shows "Start now" with three cards that are links. The media player "Blyss in under a minute" follows them. The section shows only with the hero, on the home pages. In a language without the file, `main.css` hides the section; without a title, it hides the heading. Once no language has the file, remove the section from `hero.html` too: the build stops at its placeholders. The section takes the padding and the alignment of the hero, but not its tint.

Websites made with 1.0.0 kept the *cards* of a region in `_content/<language>/heroCards.md` and `overlayCards.md`. They switched the cards with `hero.cards` and `overlay.cards` and showed the parts of a region with `{{components}}`, `{{cardsTitle}}`, `{{cards}}` and `{{componentsBelow}}`. Earlier websites called the cards texts. The build stops at each of these names and tells what to write instead:

1. Move the cards into `hero.md` or `overlay.md`. Write the title of the old file as a `###` heading, then a `{grid}` with a `{card}` for each `####` heading. That heading becomes the title of the card. Then delete the old file.
2. Remove the section `hero` and `overlay.cards` from `blyss.config.js`.
3. In region templates of your own, replace the old placeholders with one `{{content}}`.
4. Move each block with `regionPosition` to where the region should show it, and remove the setting.
5. From the starter's `main.css`, copy the rules of `:where(.hero-panel, .hero-after, #overlay)` and those of the alignments of the hero and the overlay. Put them in place of the rules of `.region-cards`.

On screens at least 1024 by 640 pixels, the hero can slide over and fade the page as it scrolls. It is static:

- while keyboard focus is in the page;
- on smaller screens;
- with reduced motion;
- without scroll-driven animation support.
