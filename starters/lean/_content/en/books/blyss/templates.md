---
title: Templates and the lean theme
description: Customise templates, layout, regions and fonts.
order: 4
translationKey: blyss-templates
---

## Templates

Blyss has no built-in templates: it renders the content of a page with a content template from `templates/`, and the result inside `document.html`. The starter supplies:

- `document.html`: the document around every page.
- `home.html`: the content template of the home pages.
- `page.html`: that of the pages, and of every other kind of page without a template of its own.
- `post.html`: that of the posts.
- `book.html`: that of the docs.
- `list.html`: that of the lists, the archive of the posts, the tag index and the pages of each tag. A list is no article of its own, so the starter's `list.html` puts it directly into `<main>`, while each card of a post is an `<article>`.
- `hero.html` and `overlay.html`: the templates of the two regions.

Without `home.html`, `book.html` or `list.html`, Blyss uses `page.html`; without a region template, that region is absent.

Content templates can use these placeholders:

- `{{title}}` and `{{description}}`: the title and the description of the page.
- `{{slogan}}`: its `slogan`, or its description if it has none; `home.html` shows it below the title.
- `{{dateBlock}}`: its `datePublished`, if it has one, and its `dateModified` after it, unless they are the same, as in `2026-11-10 (updated 2026-11-12)`, or alone without a `datePublished`, as in `Updated 2026-11-12`; the label `updated` names it.
- `{{author}}`: the authors of a post, if it names them in `author`, as `<p class="author">`; the starter's stylesheet puts them beside the date.
- `{{tags}}`: the tags of a post.
- `{{content}}`: its text; in `list.html`, the list that Blyss generates.
- `{{basePath}}`: the path of a website [below a path](/en/books/blyss/deployment/#below-a-path), and empty otherwise.
- The placeholders of the [components](/en/books/blyss/components/).
- In `book.html` also `{{bookNavigation}}`, `{{bookToc}}` and `{{bookPager}}`: the navigation of the book, the table of contents of the doc, and the links to the previous and the next doc. They are empty outside docs. See [Navigation](/en/books/blyss/authoring/books/navigation/).
- `{{bookMarkdownBase64}}`: the authored body of a doc, preceded by its `title` as a Markdown heading if present, encoded as UTF-8 Base64; front matter is omitted, and the placeholder is empty outside docs. The starter uses it for the Copy Markdown button, whose labels are available in `book.html` as `{{copyMarkdownLabel}}`, `{{markdownCopiedLabel}}`, `{{markdownCopyFailedLabel}}` and `{{markdownCopyUnavailableLabel}}`.

`document.html` can use these placeholders:

- `{{content}}`: the content template with its placeholders filled.
- `{{hero}}` and `{{overlay}}`: the two regions.
- `{{pageTitle}}` and `{{description}}`: the title of the page, followed by the name of the website, and its description.
- `{{robots}}`: asks search engines not to index a not-found page, and is empty on every other page.
- `{{locale}}` and `{{languageKey}}`: the locale and the key of the page's language.
- `{{canonicalUrl}}`, `{{alternateLinks}}` and `{{jsonLd}}`: the canonical URL of the page, the links to its translations and its JSON-LD.
- `{{feedLinks}}`: the links to the [RSS feeds](/en/books/blyss/deployment/): that of the posts of the page's language, and in a doc that of its book after it; empty if `feeds.enabled` is `false`.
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

A placeholder that its template cannot fill, such as a misspelt one, stops the build with a message that names the template. A fragment that only some languages have is empty in the others.

## Your own theme

Blyss has no theme of its own: the lean theme is the files that `blyss init` copied from the starter into the website, `templates/`, the stylesheets, fonts and images in `static/assets/`, and `components/`. They belong to the website, and no update of Blyss changes them. The texts in `_content/` stay as they are with any theme.

- **Adapt it**: change these files.
- **Replace it**: put templates, stylesheets and components of your own in their place, with the placeholders above.
- **Keep several**: point `directories.templates`, `directories.static` and `directories.components` in `blyss.config.js` to the directories of a theme, such as `themes/dark/templates`; changing the three paths switches the theme.
- **Start from it**: `blyss init --starter <path>` copies a website of your own, with its theme, into a new website, as `blyss init` copies the lean starter. See [Commands](/en/books/blyss/installation/#commands).

## Top bar and fonts

The sticky top bar in `document.html` holds:

- A placeholder logo. Replace `static/assets/img/logo.svg` and adjust its image's alt text and dimensions in the template.
- The main navigation, whose links `mainNavigation` in `blyss.config.js` lists.
- A search field, which is not functional and sends nothing.
- The language switcher.

The bar wraps on narrow screens.

The head of `document.html` links the placeholder favicon, the logo's mark. Replace `static/assets/img/favicon.svg` with your own.

The template loads Fira Sans Condensed, for text, and Fira Mono, for code, from Google Fonts, exposing visitors' IP addresses to Google. For privacy, host the fonts yourself:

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

In the starter, the footer, `footer.md`, ends every page. It is flat, starts on the left whatever `alignHome` and `alignOther` say, and is not sticky. It ends in a strip as tall as the overlay's bar, which lies behind it at the end of the page. A flat `footer.md` fills that strip: a single paragraph without a heading, or sections of a `####` heading and one paragraph each, such as the starter's, each heading before its paragraph. Short, they make one line, so that the whole footer lies behind the bar; longer, they wrap, each section in its column. A longer footer rises above it in the overlay's tint. While the footer comes into view, the bar fades into it and leaves only its button, and the links of the footer stay clickable through the bar.

`_content/<language>/hero.md` and `overlay.md` hold all that the two regions show, in the order of the file. They hold Markdown as a page does: text, [directives](/en/books/blyss/authoring/markdown-spice/#directives) such as a [grid of cards](/en/books/blyss/authoring/markdown-spice/#grids-and-cards), and [components](/en/books/blyss/components/#components-of-the-hero-and-the-overlay). The `overlay` and `synchroniseHeroOverlay` comments in `blyss.config.js` explain the page kinds and the synchronisation. Beyond them:

- A region is omitted in a language that lacks its file, or whose file shows nothing, such as one that holds only comments.
- `overlay.showOn` applies to page kinds, not individual pages; an unnamed kind is enabled.
- Layout settings still apply separately when the regions are synchronised.
- The headings of a region get no anchors, so they never clash with those of the page.

A region template shows its file with `{{content}}`, and can use the document placeholders other than `{{hero}}` and `{{overlay}}`. A template without `{{content}}` stops the build if a page shows its region.

The starter's files open each part of a region with a `###` heading, which shows as a label, such as "Why Blyss" above the hero's grid of cards. The grids of a region have smaller type, and `centerExtra` in `alignHero` and `alignOverlay` keeps the texts of their cards left-aligned.

The starter's `hero.html` ends with the *content after the hero*, a section below the hero that shows the fragment `_content/<language>/heroAfter.md`: its title as the heading, `{{heroAfterTitle}}`, and its content below it, `{{heroAfterContent}}`, with directives and components as in the hero. In the starter, it shows "Start now" with three cards that are links. It shows only with the hero, on the home pages; in a language without the file, `main.css` hides the section, and without a title, its heading. Once no language has the file, remove the section from `hero.html` too: the build stops at its placeholders. It takes the padding and the alignment of the hero, but not its tint.

Websites made with 1.0.0 kept the *cards* of a region in `_content/<language>/heroCards.md` and `overlayCards.md`, switched them with `hero.cards` and `overlay.cards`, and showed the parts of a region with `{{components}}`, `{{cardsTitle}}`, `{{cards}}` and `{{componentsBelow}}`. Earlier websites called the cards texts. The build stops at each of these names and tells what to write instead:

1. Move the cards into `hero.md` or `overlay.md`: the title of the file as a `###` heading, then a `{grid}` with a `{card}` for each `####` heading, which becomes its title. Then delete the file.
2. Remove the section `hero` and `overlay.cards` from `blyss.config.js`.
3. In region templates of your own, replace the old placeholders with one `{{content}}`.
4. Move each block with `regionPosition` to where the region should show it, and remove the setting.
5. Copy the rules of `:where(.hero-panel, .hero-after, #overlay)` and of the alignments of the hero and the overlay from the starter's `main.css`, in place of those of `.region-cards`.

On screens at least 1024 by 640 pixels, the hero can slide over and fade the page as it scrolls. It is static:

- while keyboard focus is in the page;
- on smaller screens;
- with reduced motion;
- without scroll-driven animation support.
