# Changelog

## 2.0.0 — unreleased

### Breaking changes

- **Front matter as in Myst**: `date` replaces `datePublished`, `subtitle`
  replaces `slogan`, with `{{subtitle}}` in the templates, and `tags` are
  always a list, as in `tags: [Blyss, Markdown]`. To update a website,
  rename the fields in `_content/` and the placeholder in
  `templates/home.html`; JSON-LD keeps `datePublished`. The build and
  `blyss check` warn of each field that Blyss does not know, such as an old
  one.
- **Tags of pages and docs**: `tags` work on pages and docs as on posts, so
  the build now stops there too at tags that are no list, or that a tag
  cannot have. Blyss ignored them before: correct them, or remove those
  that should not appear on the pages of the tags.
- **Components as directives**: in Markdown, a component is a directive of
  its name, as in Myst: `` ```{componentSlider} `` in place of
  `` ```{{componentSlider}} ``, and, for a component as it is, the two
  lines `` ```{componentSlider} `` and `` ``` `` in place of a paragraph
  `{{componentSlider}}`. `{recentPosts}` replaces `{{recentPosts}}` in the
  same way. The build stops at the old form and tells the new one; the
  templates keep `{{<name>}}`. A component named like a directive of
  Blyss, such as `card`, needs another name.
- **Package name**: Blyss is `blyss-ssg` on npm, and
  `npx blyss-ssg init my-site` creates a website; its command stays
  `blyss`. To update a website, run `npm uninstall @blooniverse/blyss` in
  its folder, then `npm install blyss-ssg`, and replace `@blooniverse/blyss`
  with `blyss-ssg` in the imports of its code and in the texts that it kept
  from the starter, `heroCards.md` and the book's `installation.md`.
- **Books**: each book is a directory of `_content/<language>/books/`,
  published below `/<language>/books/<book>/`, and `books` in
  `blyss.config.js` only orders them; the starter's book is `blyss`. To
  update a website, move `_content/<language>/book/` to
  `_content/<language>/books/book/` in each language, as the build tells,
  update the links to its docs and redirect the old URLs at the host, as
  Apache does with
  `RedirectMatch 301 "^/(en|de)/book/(.*)$" "/$1/books/book/$2"`. The files
  that `hosting` writes take no such rule: add it to the configuration of
  the server, or remove the host from `hosting` and keep a file of your own
  in `static/`.
- **Hero and overlay**: `_content/<language>/hero.md` and `overlay.md` hold
  all that their region shows, in the order of the file: text, a `{grid}`
  of `{card}`s and components, as in a page. `heroCards.md`,
  `overlayCards.md`, `hero.cards`, `overlay.cards` and `regionPosition` are
  gone, and the template of a region shows the file with `{{content}}`; the
  build tells what to change. To update a website, move the cards of
  `heroCards.md` into `hero.md`, their title as a `###` heading, then a
  `{grid}` with a `{card}` for each `####` heading, delete the file, and do
  the same for the overlay. Remove the section `hero` and `overlay.cards`
  from `blyss.config.js`, move each block with `regionPosition` to its place
  and remove the setting, and replace `{{components}}`, `{{cardsTitle}}`,
  `{{cards}}` and `{{componentsBelow}}` in `templates/hero.html` and
  `templates/overlay.html` with one `{{content}}`. Then copy the rules of
  `:where(.hero-panel, .hero-after, #overlay)` and of the alignments of the
  hero and the overlay from the starter's `main.css`, in place of those of
  `.region-cards`.
- **Components**: `components/shared/` holds the browser files that several
  components share, so a component named `shared` stops the build. Rename
  it.
- **Placeholder of the button Copy Markdown**: `{{bookMarkdownBase64}}` is
  gone, and the build stops at it: the button now copies the `index.md`
  beside the page. To update a website, follow the steps of "Copy Markdown
  on pages and posts" below.

### New features

- **Menu of the books**: the link
  `{ translationKey: "blyss:books", label: "book" }` of `mainNavigation` is
  a dropdown of the books of a language, or a link with one book.
  `blyss new doc --book <name> --slug index "<title>"` starts a book.
- **Order of tags**: with `tags: { order: "frequency" }` in
  `blyss.config.js`, each text shows the tags first that most texts of its
  language have, and with `"alphabetical"` from A to Z. `"author"`, the
  default, keeps the order of the front matter, so nothing changes for
  existing websites. The starter uses `"alphabetical"`.
- **Post authors**: `authors` in the front matter of a post, one name or a
  list, names who wrote it in its JSON-LD, its RSS feeds and `{{author}}`,
  which the starter shows with the date (see the next entry).
- **One front matter for pages, posts and docs**: `subtitle`, `date`,
  `dateModified`, `authors` and `tags` work alike on all three. The page of
  a tag lists its pages, posts and docs, and the tag cloud counts them; the
  archive, `{recentPosts}` and the feed of the posts still hold posts only.
  The JSON-LD names the subtitle as `alternativeHeadline` and the tags as
  `keywords`. The starter shows the subtitle below the title, then a button
  "Details" with the date, which opens the dates, the authors and the tags.
  The build and `blyss check` warn of an `order` on a page or a post and of a
  `slug` on an `index.md` or `404.md`, as they change nothing there. To
  update a website, add `{{subtitleBlock}}` and `{{detailsBlock}}` below the
  `<h1>` of `templates/page.html`, `post.html` and `book.html`, and remove
  `{{dateBlock}}`, `{{author}}` and `{{tags}}` there. Copy
  `static/assets/js/menu.js` and, from the starter's `main.css`, the rules
  from `body[data-kind] article > header p` to the last one of
  `.page-details`, all others that name `.page-details`, and those of
  `.outline-bar`. Add the labels `details`, `allTexts`, `newerTexts`,
  `olderTexts` and `loadingTexts` to each language; without them, they are
  in English.
- **Date of a change**: `{{dateBlock}}` shows a `dateModified` that differs
  from `date` after it, as in `2026-11-10 (updated 2026-11-12)`,
  or alone, as in `Updated 2026-11-12`, with the new label `updated`: add
  it to the labels of each language.
- **RSS feeds**: the build writes a feed of the posts of each language,
  `/<language>/feed.xml`, and one of each book;
  `feeds: { enabled, maxItems }` sets them. Add `{{feedLinks}}` to the
  `<head>` of `templates/document.html`.
- **Markdown for AI agents**: the build writes `index.md` beside the
  `index.html` of each page, post and doc: its Markdown, with its title,
  subtitle, URL, language, dates and authors as front matter. Below the
  title and the subtitle stands the full URL, after the authors and the
  dates if the text names them. The button "Copy Markdown" copies this
  line too. The file of a home page holds its hero too, with `heroAfter.md`.
  `/llms.txt` lists them all; a `static/llms.txt` of your own takes its place.
  To link each page to its Markdown, add `{{exportLinks}}` to
  `templates/document.html` below `{{feedLinks}}`. Setting
  `exports: { markdown: false }` in `blyss.config.js` turns these files off.
  `blyss serve`, Azure Static Web Apps and Apache send the files as
  `text/markdown`.
- **One RDF graph per language**: the build writes
  `/<language>/graph.jsonld`, which unites the JSON-LD of all pages of a
  language, with each node once. `/llms.txt` lists it, and
  `{{exportLinks}}` links each page to it. `exports: { graph: false }` in
  `blyss.config.js` turns it off. `blyss serve`, Azure Static Web Apps and
  Apache send it as `application/ld+json`. Its `@context` means the same as
  that of the pages but needs no download, so RDF programs read it offline
  too. The build now stops at a `type`, in a front matter or of the
  publisher, with a prefix that `site.vocabularies` does not declare, such
  as `foaf:Document`.
- **Translations in the JSON-LD**: each page names its translations in
  `workTranslation`, by their `@id`, which connects the graphs of the
  languages. They come from `translationKey`, so websites have nothing to
  do.
- **Authors, licence and image in the JSON-LD**: an author can have the
  fields of Myst `id`, `name`, `orcid`, `url`, `github` and `affiliations`,
  and pages and docs can name `authors` as posts do. `license` takes a URL or
  an identifier of Creative Commons, and `thumbnail` an image. They become
  `author`, `license` and `image` in the JSON-LD. `site.authors`,
  `site.affiliations` and `site.license` in `blyss.config.js` describe
  authors once and set the licence of the website. The templates show
  only the names of the authors. A field without a value counts as a
  missing one.
  Blyss ignored these fields before: the build now stops at an
  unknown licence and at an image that is missing, so correct or remove
  them.
- **Sources and tags in the JSON-LD**: a text names the sources that it
  cites in `citation`, such as a `ScholarlyArticle` or a `Book`, with most
  details of their `.bib` entries. A DOI is the `@id` of its source. Each
  tag in `keywords` is now a `DefinedTerm` with the URL of its page, no
  longer a text. Websites have nothing to do; a program that reads
  `keywords` finds the `name` of a tag in the node that its `@id` names.
- **Own statements and vocabularies in the JSON-LD**: the field
  `statements` in the front matter adds facts to a text, and
  `site.statements` in `blyss.config.js` to the website, with terms of
  Schema.org or of the vocabularies whose prefixes `site.vocabularies`
  declares. Without these settings, the JSON-LD stays as it is. In a front
  matter, the name of a field can now have a prefix, as in
  `skos:note: A text`. A line such as `title:Foo: bar`, without a space
  after its first colon, is thus the field `title:Foo`, as in YAML.
- **Provenance of contributions in the JSON-LD**: `site.provenance: true` in
  `blyss.config.js` describes each `{contribution}` as a part of its text,
  with its author and its date, in the vocabulary PROV-O.
- **Organisations and AI agents as authors**: `by` in a group of `authors`
  tells who writes. With `by: organization`, the `author` in the JSON-LD is
  an `Organization` rather than a `Person`. With `by: agent`, the JSON-LD
  attributes the text to an AI agent in `prov:wasAttributedTo`. If a post or
  a doc has no other author, the publisher is its `author`.
- **Dates of pages in the JSON-LD**: the `date` and `dateModified` of a page
  are now in its JSON-LD, as those of posts and docs were already.
- **Copy Markdown on pages and posts**: the button now stands at the top
  right, beside the title, and also on pages and posts. It copies the
  `index.md` of the page without its front matter. HTML comments on lines
  of their own are missing there, though the HTML of a page has them. To
  update a website, copy the block `<div class="copy-markdown">` above the
  `<h1>` of `templates/page.html`, `post.html` and `book.html`, the rules of
  `.copy-markdown` in `main.css` and `static/assets/js/copy-markdown.js`.
  Then move the `<script>` of that file from `book.html` to the `<head>` of
  `document.html`, and add `{{exportLinks}}` there, which names the
  `index.md`: without it, the button stays hidden.
- **Files of the hosts**: `hosting` in `blyss.config.js` makes the build
  write the files of Azure Static Web Apps, Apache, Netlify and Cloudflare
  Pages: the 302 redirect of `/` and the 404 page, also below a path. A file
  of the same name in `static/` stops the build. A website made with 1.0.0
  keeps its `static/staticwebapp.config.json`; to switch, delete it and add
  `hosting: ["azureStaticWebApps"]`.
- **Starters**: `blyss init --starter <name|path>` copies a bundled starter
  or a website of your own; the library's `init` takes `{ starter }`.
- **Deploy workflows**: new websites get two disabled workflows: one for
  Azure Static Web Apps, with a preview for each pull request, one for
  shared web hosting over SSH. A run deploys only the newest commit of its
  branch.
- **Players**: video, audio and media players play files, HLS and DASH
  streams, and Youtube and Vimeo videos once a visitor agrees, in the page
  or in an overlay, with their playlist shown or hidden at the start and
  simple or full controls in one row, which holds the settings in a menu
  and folds what doesn't fit; the media player also shows images and texts,
  plain or as statements. To use them, copy their directories,
  `components/_shared/`, `components/shared/`, their texts and their
  settings from the starter. `blyss serve` sends media with their content
  types and answers range requests, so that a browser can seek.
- **Template of the lists**: the optional `templates/list.html` renders the
  archive and the pages of the tags, whose JSON-LD now has an `ItemList`. To
  use it, copy the starter's template and the rules of its `main.css` on the
  headers of the lists.
- **Links**: a link that leads away from `site.baseUrl` opens in a new tab,
  with `rel=noopener`, also in components and the live demo; a link of
  `mainNavigation` can show an `icon` in place of its text.
- **Page parts**: the `subtitle` of a home page fills `{{subtitle}}`;
  `_content/<language>/footer.md` fills `{{footerSections}}`, each `####`
  heading a column: add it to the footer of `templates/document.html`, as
  the starter has it; a dropdown with the class `commands` shows a list of
  commands as a code block.
- **Polling**: `blyss serve --watch --poll`, or `BLYSS_POLL=1`, rebuilds in
  a container whose host saves changes that no watcher in it is told of.
- **Grids and cards**: the Myst directives `{grid}` and `{card}` lay out
  boxes with a title and a text in columns, as in `::::{grid} 1 1 3` around
  `:::{card} Title` blocks; the numbers follow the width of the grid, and
  `:link:` makes a whole card a link to a URL; a `:link-type:` other than
  `url` stops the build. To style them, copy the starter's rules from
  `.grid-container` to `.card-link` of `main.css`.
- **Small roles**: the Myst roles `{abbr}`, `{kbd}`, `{sub}`, `{sup}`,
  `{del}`, `{u}` and `{sc}`, also by their long names, such as `{keyboard}`,
  write abbreviations with their meaning, keys, lowered and raised, deleted
  and underlined text, and small capitals, as in `` H{sub}`2`O ``. To style
  them, copy the starter's rules of `kbd`, `sub, sup` and `.smallcaps` from
  `main.css`.
- **Citations**: the Myst roles `{cite}`, `{cite:t}` and `{cite:p}` cite the
  sources of the `.bib` files in `_content/` by their keys or DOIs, as in
  `` {cite:p}`{see}knuth1984{p. 99}` ``. The starter keeps its sources in
  `_content/bib/`. Blyss lists the sources of a page below its text and
  before its footnotes, in the style of the American Psychological
  Association. A citation without a source stops the build; before, it was
  shown as written. A website with labels of its own translates `references`
  and those that start with `citation`. To style the list, copy the starter's
  rules of `.references`, `.back-matter` (its entry in the table of contents
  of a doc) and `[role="doc-backlink"]` from `main.css`.
- **Timelines**: a Markdown list within `<div class="timeline">` shows its
  items along a line, with dots for a bulleted and numbers for a numbered
  list, as in the roadmap of the starter's book on Myst. To use it, copy the
  starter's rules of `.timeline` from `main.css`.
- **Components anywhere**: a component, a diagram and `{recentPosts}` show
  also within a list, a quotation, a grid, a callout, a contribution and a
  footnote, where they used to stay code, but not in a card with a URL,
  where the build stops. Settings can also stand as lines of
  `:key: value`, and `{recentPosts}` works in fragments, the hero and the
  overlay too.
- **Widgets**: the Myst directive `{anywidget}` shows an interactive module
  of Javascript that follows the specification of anywidget, with a
  stylesheet and data in JSON, as in
  `` ```{anywidget} /widgets/blyss/recipe/recipe.mjs ``. Paths mean the same as in
  Myst, and `widgets/`, which `directories.widgets` can rename, is published
  at `/widgets/`, with its directories. The starter keeps its own widgets in
  `widgets/blyss/`, apart from those of authors. To use the directive in a
  website, copy
  `components/componentAnywidget/` and its text in each language from the
  starter. The Demo Book shows three: a recipe that scales with the
  servings, a packing list that is built with Preact, and a solar system in
  three dimensions, with each planet where it stands on a date.
- **What a widget can rely on**: the book names the part of the
  specification of anywidget 0.11 that Blyss supports, beside that of
  Myst, and gives rules for a widget that runs in both. Widgets that use
  other widgets are not supported, which their error now says.
- **Widgets with packages and React**: Blyss makes modules of the sources
  `.jsx`, `.tsx` and `.ts` in `widgets/`, which can import packages of npm,
  such as React, and names `widgets/counter.jsx` as `/widgets/counter.js`.
  A widget can keep its files together in a directory of its name, as in
  `widgets/counter/counter.jsx`; the other sources there are its helpers.
  Those of several widgets have their place in `widgets/_shared/`, of which
  nothing is published.
  It needs `esbuild` for them, an optional peer dependency: a website that
  has such sources installs it with
  `npm install --save-exact esbuild@0.28.2`, and nothing changes for other
  websites. Javascript, `.mjs` and `.js`, is published as it is, as in
  Myst, and a warning names a module that imports a package.
- **Directives of components**: the data file of a component can name
  further directives that show it, with `export const directives`, and tell
  with `export const code = true` that its text is no Markdown; it can find
  a file of the website with `urlOf`. The starter's `componentMermaid`
  shows the Myst directive `{mermaid}` in this way.
- **Components in fragments**: a fragment, such as `footer.md`, shows
  components as a page does, and a line `<!--` and the next line that ends
  in `-->` hide what stands between them, as in `hero.md`.
- **Myst-parser (experimental)**: `markdown: "myst"` in `blyss.config.js`,
  or `BLYSS_MARKDOWN=myst` for a try, makes `myst-parser` read the
  Markdown in place of `marked`; the pages look the same, with three small
  exceptions that the book's "Markdown and more" lists. Its packages are
  optional peer dependencies: a website that wants it installs them with
  `npm install --save-exact markdown-it-dollarmath@0.5.0 myst-parser@1.8.1`,
  and nothing changes for other websites. The option may change or go in
  any version.
- **Theme for Marktext**: two files in `_authoring/desktop/marktext-theme/` of the
  starter give Marktext the look of the starter: `blyss-editor.css` its
  window, `blyss.css` its HTML and PDF exports. The doc "Any editor you
  like" says how to install them; an existing website can copy the files
  from the starter.
- **Theme for Myst**: `_authoring/desktop/myst-theme/` of the starter
  has Myst and Jupyter Book 2 show the texts of a website in the look of the
  starter, with languages, posts, a tag cloud, feeds, JSON-LD, search and the
  players. It is experimental, and its `README.md` says how to use it. An
  existing website can copy the folder from the starter. A website of Myst
  without Blyss can load the theme from `blyss-myst-theme.zip` and its plugin
  from `blyss-myst-plugin.mjs`, which each release brings.
- **3D models**: a new widget of the starter, `widgets/blyss/model/`, shows a
  model from Blender or another program that exports GLTF 2.0 as `.glb`. The
  Demo Book shows a lighthouse with it and says how to use a model of one's
  own. It also says how to show a scene of K3D-jupyter. An existing website can
  copy the directory from the starter.
- **Security policy**: `SECURITY.md` says how to report a vulnerability in
  private, what Blyss trusts and what counts as a vulnerability.
- **Search**: the search field of the top bar works. The build writes an
  index for each language, `/<language>/search.json`, in the form of Myst's,
  and the starter's `search.js` searches it in the browser, without a
  service. It finds parts of words and forgives one typo in a word.
  `search: false` in `blyss.config.js` turns both off. To update a website,
  copy `static/assets/js/search.js` from the starter, its `<script>` and the
  `<search>` element from `templates/document.html`, and the rules of
  `.search-panel` from `main.css`. Add the labels `searchResults`,
  `searchNothing` and `searchFailed` to every language in `blyss.config.js`.
- **Sections in the JSON-LD**: each `##` heading of a page, a post or a doc
  is a part of its text (`hasPart`), a `WebPageElement` with its name, its
  link and its position, and has the `###` headings below it as parts of its
  own. Programs can thus name a section, in the graph of the page and in
  `graph.jsonld`. Websites have nothing to do, unless a text with headings
  sets `hasPart` in its `statements`: the build then stops, as Blyss writes
  it.

### Changes

- **AI agents in the JSON-LD**: the agent of a `{contribution}` is now a
  `prov:SoftwareAgent` in `prov:wasAttributedTo`, no longer a `contributor`,
  for which Schema.org expects a person or an organisation. Websites have
  nothing to do unless `site.vocabularies` gives `prov` another URL: the
  build then stops. A program that looks for agents in `contributor` finds
  them in the new place.
- **Page and article in the JSON-LD**: a post or a doc and its page are now
  two nodes. The `WebPage` keeps the `@id` that ends in `#webpage` and its
  place in the website (`isPartOf`). The article, such as a `BlogPosting` or
  a `TechArticle`, has an `@id` that ends in `#article` and all that belongs
  to the text, such as its headline, authors and dates. They name each other
  in `mainEntity` and `mainEntityOfPage`. A `type` in the front matter that
  ends in `Page` describes the page, any other the article. Websites have
  nothing to do, but a program that looks for an article by its `@id` needs
  the new one.
- **Table of contents**: pages and posts have "On this page" as docs do,
  and their headings get ids from their text, to which links can lead. The
  home page, the not-found page and the lists have none. It stays in reach
  while a visitor reads: it stands to the right of the text in a wide
  window, and with less room, a button at the top right opens it over the
  text; the box above the text remains for narrow and upright windows and
  for print. To update a website, copy `static/assets/js/page-outline.js`.
  Add `{{bookToc}}` below the `</header>` in `templates/page.html` and
  `templates/post.html`, and
  `<script src="/assets/js/page-outline.js"></script>` below `{{bookToc}}`
  there and in `templates/book.html`. Then replace the rules from "Docs
  (templates/book.html)" up to the archive in `main.css` with those of the
  starter. In the rules of the overlay, write `#overlay[popover]` as the
  starter does, so that they leave a heading "Overlay" alone.
- **Starter books**: a second book, the Demo Book, shows authors what Blyss
  can do, each feature live with a short how-to; replace or delete it in
  your website. The Blyss book is reordered, with "Agentic co-authoring" as
  a chapter of its own, and the menu of the books takes the new label
  `books`. Its new first chapter, "Terminology", sums up the terms of Blyss
  and compares them with those of Myst, Drupal, Wordpress and Astro, such
  as plugin, module, widget and island. A third book, The Myst Compass,
  tells why Blyss follows Myst, what it reads of it, what is planned, and
  how to take texts to Myst and Jupyter Book and back.
- **Images and media of the starter**: they all lie in
  `static/assets/img/blyss/` and `static/assets/media/blyss/`, those of a
  book in `books/<book>/`, of a page in `pages/` and of a post in
  `posts/<year>/`; the logo, for instance, is
  `static/assets/img/blyss/logo.svg`. The folders beside `blyss/` are free
  for the files of a website, and the book suggests how to arrange them.
  Existing websites need no change. To copy a template, component or text
  from the new starter, copy the files that it names too, or adapt its
  paths.
- **Starter look**: Fira Sans Condensed and Fira Mono, a favicon, a flat
  footer behind the bar of the overlay, a brush stroke behind headings,
  quieter underlines of links, centred code blocks in centred text and
  spaced thematic breaks.
- **Headings of the hero**: those of the hero and of the content after it
  have the colour gradient of the home page's heading, the other way round;
  they used to be labels, as those of the overlay still are. To update a
  website, copy `--color040dark` and the rule of
  `:where(.hero-panel, .hero-after) h3` from the starter's `main.css`.
- **Content after the hero**: the starter's `templates/hero.html` shows
  `_content/<language>/heroAfter.md` below the hero: its title as a heading,
  then three cards that link to the installation, Github and npm, and a
  media player; a language without the file shows nothing there. To add
  content after the hero to a website, copy the `<section>` of `hero.html`
  and the rules that name `.hero-after` in `main.css`, then write
  `heroAfter.md`, whose `title` becomes the heading.
- **Blyss in under a minute**: the starter's `heroAfter.md` shows a media
  player below its cards, and every overlay opens with the same player,
  each with simple controls and its playlist behind its button:
  three texts as statements, two short videos and two images, in
  `static/assets/media/blyss/` and `static/assets/img/blyss/`.
  In a website, replace the blocks `{componentMediaPlayer}` in
  `heroAfter.md` and `overlay.md` with your own, or remove them and these
  files. `scripts/hero-media/` in the repository renders the files anew.
- **Solar system in the hero**: below its heading "Why Blyss", the starter's
  hero opens with the widget of the solar system from the Demo Book, above
  the cards. In a website, replace the block `{anywidget}` in `hero.md`
  with your own, or remove it.
- **Cards "Why Blyss"**: the three cards in the starter's `hero.md` list the
  current features, as `README.md` does, with a few more from the books, and
  are about equally long.
- **Archive and tags**: the lists show their posts as cards, beside an index
  by year, and load older ones while scrolling; the tag index is a tag cloud
  weighted by posts. To update a website, add the labels `readMore`,
  `allPosts`, `undated` and `loadingPosts`, copy
  `static/assets/js/post-stream.js` and link it in
  `templates/document.html`, and copy the rules of `.post-card`,
  `.post-stream`, `.post-index`, `.post-list` and `.tag-cloud` from the
  starter's `main.css`.
- **Starter texts**: they follow the writing rules of `AGENTS.md`; a privacy
  page, an about page that invites contributions and the post "One
  apostrophe, six shells" are new.
- **Command line**: `blyss init` and `blyss serve` greet with a banner at a
  terminal; `blyss check` warns of a `#` heading in a text.
- **Renderer**: in the browser, code in nginx is highlighted too.
- **Dependencies**: marked 18.4.2 and highlight.js 11.13.0, or a later
  release of the same major version, and Temml 0.14.1. Temml's stylesheet
  and font are unchanged.
- **npm scripts**: `blyss init`, the starter and the docs write every npm
  script with `run`, such as `npm run start`; `npm start` still works.
- **Repository**: `AGENTS.md` replaces `.github/copilot-instructions.md` and
  sets the rules for writing, validation, dependencies and release posts,
  and asks agents to name themselves at the top of their texts on Github;
  release branches are named `release/<version>`; the workflows use v7 of
  the Github actions.
- **Starter gallery**: the left and right arrow keys also browse the
  expanded image, and the strip follows behind. To update a website, copy
  `components/componentGallery/componentGallery.js`.
- **anywidget**: the docs on widgets and `README.md` cite the paper on
  anywidget and link its source.
- **Components and widgets**: the docs define components as the native
  Markdown components of Blyss. Widgets and Mermaid diagrams are written
  with the directives of Myst, `{anywidget}` and `{mermaid}`, and the
  starter's examples of widgets and the Demo Book follow.
- **Sticky table headers**: in the starter, the head of a table in a text
  stays below the top bar while its rows scroll by. This takes a browser
  that supports it, such as Chrome or Edge from version 156 on; in others,
  the head scrolls away as before. To update a website, copy the block
  `@supports named-feature(single-axis-scroll-container)` with its
  `@media screen` from `main.css`. Copy `static/assets/js/menu.js` too, and
  link it in `templates/document.html` as the starter does: it tells the
  stylesheet how high the top bar is. The two rules `scroll-padding-top` for
  `html` use this height as well, so that linked elements stay clear of a bar
  of any height; copy them too.
- **Starter hero**: `hero.md` no longer holds the components of the starter
  in comments; `overlay.md` still has them all, ready to copy.
- **Titles of components**: a component of the starter shows a heading only
  if it has a `title`, no longer a default one such as "Gallery", and a
  diagram a caption only if it has one. Screen readers name a component
  without a title by the new `ariaLabel` of its text. Websites keep their
  components. To follow, copy the starter's `components/`, rename `title` to
  `ariaLabel` in the texts of `_content/<language>/components/`, and give a
  `title` to each block that should show one.
- **The Myst Compass**: the starter's book on Myst has a new chapter,
  "Acknowledgements and references". It thanks the projects that Blyss builds
  on and shows how to cite them, with the DOI of `mystmd`.
- **Order of blyss.config.js**: the starter's `blyss.config.js` lists its
  settings in five groups, from the website to the technical settings, with
  `directories` and `server` last. Each comment starts with its topic and
  stands above its setting if it is long. The headings of the sections stand
  in capitals after a `▀`. Names, values and defaults stay the same, so
  websites have nothing to do.

### Fixes

- **First steps**: without `blyss.config.js`, a command recommended
  `blyss init`, which then refused the folder if it was not empty, as after
  `npm install blyss-ssg`. Both messages now name a command that works from
  there, such as `npx blyss-ssg init my-site`. The README and the
  installation doc show in a picture and a table what `init`, `npm install`
  and `npm run build` do, and clear up common misunderstandings.
- **Book navigation**: it keeps its scroll position from doc to doc. To
  update a website, copy `static/assets/js/book-navigation.js` and add
  `<script src="/assets/js/book-navigation.js" defer></script>` to
  `templates/book.html`.
- **Order of the lists**: the archive, the pages of the tags and
  `{recentPosts}` compare dates with a time as points in time. Before, two
  dates with different offsets could stand in the wrong order.
- **Links in `static/`**: a link such as `static/en` led the build to write
  pages outside `public/`. The build now stops at a link or a file in the
  place of a directory that it writes, before it deletes the old output.
- **Headings in Safari**: a link to a heading no longer leaves it partly
  below the top bar in large windows. To update a website, copy the two
  rules of `scroll-padding-top` from the starter's `main.css`.
- **Zoom of the browser**: it now enlarges and shrinks the texts of the starter
  in Chrome, Edge and Safari. Before, they kept their size up to a high zoom, as
  they follow the size of the window. Without zoom, texts grow only for readers
  who set a larger font size in their browser, and only in small windows. In
  Firefox, only "Zoom text only" in its settings helps so far. To update a
  website, copy `static/assets/js/zoom.js` and add
  `<script src="/assets/js/zoom.js"></script>` to the `<head>` of
  `templates/document.html`, below the stylesheets. Then take over from the
  starter's `main.css`: the `font-size` of `html`; the block `@media print` with
  the `font-size` of `html`, below that rule; the block `@media screen` with
  `[data-low]`, below the rule of `.site-bar`; and the two blocks
  `@media (min-width: 48rem) and (orientation: landscape)` of the books and of
  the archive, in place of the old ones.
- **Server**: `blyss serve` no longer stops with `ERR_HTTP_HEADERS_SENT` when
  a browser breaks off a request, as when a visitor leaves a page while it
  loads.
- **Output written into during a build**: a build no longer fails with
  `ENOTEMPTY` when another program writes into `public/` meanwhile. Add
  `.blyss.deleting/` to the `.gitignore` of an existing website.
- **Comments in regions**: text between two HTML comments on one line no
  longer counts as a comment, and many comments on a line no longer make the
  build hang. A comment that a line `<!--` opens ends at the next line that
  ends in `-->`, such as `note -->`, and one without an end stops the build,
  rather than hiding the rest of the file. The blocks around a comment stay
  apart, as in a page, so that two components with only a comment between
  them both show.
- **Links without a text**: a link to a label shows the name of its element
  without the links of HTML in it, such as the credit
  `<a href="…">Jane</a>` in a caption, as it did without those of Markdown:
  a link within a link is no valid HTML.
- **Heading ids**: a heading of a doc no longer takes the id of a component
  that a template, a region or a fragment shows on its page, such as
  `gallery-1`: the heading "Gallery 1" then gets `gallery-1-1`.
- **Suggested commands**: `blyss check` suggests `--slug index` or
  `--slug 404` where needed and quotes a `translationKey` for every shell;
  `blyss new doc` refuses a doc whose book lacks its start page in that
  language, and names the command that creates it.
- **Heading of the home page in print**: it printed blank, as browsers print
  no backgrounds by default; it now prints in blue. To update a website,
  copy the block `@media print` from the starter's `main.css`.
- **Starter**: the post "Hello Blyss" names its own files and URLs, and the
  section of 0.9.1 in this changelog is corrected.
## 1.0.0 — 2026-11-29

### Breaking changes

- **Package exports**: `package.json` declares `exports`, so a script imports
  Blyss as `@blooniverse/blyss` (`build`, `prepare`, `check`,
  `createContent`, `serve` and others, see `src/index.js`) and no longer
  reaches into `src/` by the path of a module.
- **Address of the local server**: `blyss serve` listens on `127.0.0.1`
  instead of `0.0.0.0`, so other devices in the network no longer reach it.
  `--hostbind`, the environment variable `BLYSS_HOSTBIND` or
  `server.hostBind` in `blyss.config.js` name another address; `--port`
  names the port before `PORT`. In a container, such as one of Docker or
  Podman, set `BLYSS_HOSTBIND=0.0.0.0`: on `127.0.0.1`, the host's requests
  get no answer.
- **Components of the hero and of the overlay**: `hero.md` and `overlay.md`
  in `_content/<language>/` show them. `hero.components`,
  `overlay.components` and the variants `<name>Hero` and `<name>Overlay` are
  gone; the build tells what to write instead.
- **Cards of the hero and of the overlay**: `heroTexts.md` and
  `overlayTexts.md` are `heroCards.md` and `overlayCards.md`, `hero.texts`
  and `overlay.texts` are `cards`, and `{{textsTitle}}` and `{{texts}}` are
  `{{cardsTitle}}` and `{{cards}}`; the build tells the new names.
- **Front matter**: a line that is neither a field nor an item of a list, a
  field that stands twice and a tab as indentation stop the build.
- **Hero and overlay text headings**: each section of `heroTexts.md` and
  `overlayTexts.md` now starts with `####`, below the region's title.
  Existing sites must change their region section headings from `###` to
  `####`; component texts continue to use `###`.
- **Directives in braces**: a fenced code block whose language is the kind of
  a callout, `admonition`, `image`, `figure` or `math` in braces, such as
  ` ```{note} `, is no longer shown as code but as that directive, and lines
  between `:::` with such a name are no longer text; `{math}` before a code
  span makes it a formula, and `{ref}`, `{numref}` or `{eq}` a reference. A
  longer fence around such a block, as in ` ````markdown `, still shows it as
  code. Any other name in braces, such as `{r}`, and the block of a
  component, `{{<name>}}`, stay as they are.
- **Alerts, labels and links without a text**: a quotation that starts with
  `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or `[!CAUTION]` is a
  callout, and a line `(label)=` above a block and a label in brackets after
  `$$` name that block and are no longer text. In a page, a post or a doc,
  a link without a text stops the build, where it used to show nothing,
  unless it is a reference: a link to a label of its page whose element has
  a number or a name to show, such as `[](#fig-harbour)`.
- **Numbers of LaTeX environments**: Blyss itself numbers the lines of an
  environment of LaTeX that numbers them, such as `align`, in a formula on
  lines of its own of a page, of a post or of a doc, from 1 on every page.
  Any other formula, such as one in the text of a component, shows no such
  numbers. The stylesheet of Temml used to count these lines through the
  whole page.
- **Component files that stay unpublished**: a file or a directory of a
  component whose name starts with `.` or `_` is no longer published at
  `/components/<name>/`, wherever it lies in the directory of the component.
  Everything but the template and the data file used to be published, also a
  module that the data file imports, notes and the files of an editor. Rename
  a file that the browser needs. A directory in `components/` with such a
  name is no component and no longer stops the build: it can hold what the
  data files of several components import.
- **Drafts are left out**: a page, a post or a doc with `draft: true` in its
  front matter is no longer built, and a `draft` other than `true` or `false`
  stops the build with a message that names the file. The field used to be
  ignored, and such a page was published.
- **Checked dates**: a `datePublished` or a `dateModified` that is not a date
  such as `2026-11-10`, or one with its time such as
  `2026-11-10T09:30:00+01:00`, stops the build with a message that names the
  file. Such a value used to be shown as it was written, ordered the posts as
  a text and was left out of `sitemap.xml`.
- **Checked placeholders**: a placeholder that a template of the website
  cannot fill, such as a misspelt `{{pageTitel}}` in `document.html` or a
  label in `page.html`, stops the build with a message that names the
  template; it used to leave a gap in every page. A fragment that only some
  languages have is still empty in the others, and so is a placeholder
  without a value in the template of a component.
- **`x-default`**: the `x-default` alternate of a page, in its head and in
  `sitemap.xml`, is its translation in the default language; a page without
  such a translation has none. It used to be the home page of the default
  language on every page.
- **Arguments of `build` and `serve`**: `blyss build` takes no argument but
  `--drafts` and `blyss serve` none at all; they end with a message for any
  other, as `blyss init` does for an option. They used to ignore arguments
  such as `--port 4000`.
- **Front matter on single lines**: a field whose value is `>` or `|`, with
  which YAML starts a text of several lines, stops the build with a message
  that names the file; the page used to show the sign and lose the text.
- **Requests other than `GET` and `HEAD`**: `blyss serve` answers them with
  405 instead of the page.
- **Recent posts in a paragraph of their own**: `{{recentPosts}}` lists the
  newest posts only where it is a paragraph of its own, like the placeholder
  of a component. Within a text and in code it stays as it is written, so
  that a page can name it; it used to be replaced everywhere, also in code.
  Give it a line of its own between blank lines.
- **Checked slugs**: a `slug`, or the name of a file or of one of its
  directories, that contains `/`, `\`, `?` or `#` or is `.` or `..` stops the
  build with a message that names the file. Such a slug used to give a broken
  URL, and `slug: ../../page` wrote the page outside the output directory.
- **One page of a language for each `translationKey`**: two pages of one
  language with the same `translationKey` stop the build with a message that
  names both. They used to appear twice in the language switcher and among
  the `hreflang` alternates.
- **Quoted front matter**: a value in quotes, such as
  `title: "Blyss: an introduction"`, is now the text between the quotes, as
  in YAML; it used to keep them. In the front matter of a block, a value such
  as `"5"` still sets the text `5`, not the number.
- **Directories renamed**: `_components/` and `_templates/` are now
  `components/` and `templates/`, published at `/components/<name>/`, and
  `content/` is now `_content/`. Rename them in existing websites and set
  `directories.components`, `directories.templates` and `directories.content`.
- **Page URLs follow their files**: pages in `content/<language>/pages/` are
  published below `/<language>/pages/`, such as `pages/about.md` at
  `/en/pages/about/` instead of `/en/about/`. Only `pages/index.md`, the home
  page, stays at `/<language>/`, and `pages/404.md` at `/<language>/404.html`.
- **No bundled default templates**: `src/templates/` was removed because it
  duplicated the starter's templates. Each website keeps its own templates;
  `blyss init` copies them into `templates/`. Point a `directories.templates`
  value of `node_modules/@blooniverse/blyss/src/templates` at a local copy.
- **Reserved list URLs**: every build now generates `/<language>/posts/`,
  `/<language>/tags/` and `/<language>/tags/<slug>/`. A content file at one of
  these URLs stops the build with an error; give it a different slug.
- **Paginated lists**: the archive and each tag page list at most
  `pagination.pageSize` posts (default 10). Older posts continue at
  `<list>/page/<n>/`, which is reserved like the other list URLs.
- **Safe output directory**: `blyss build` and `blyss serve` refuse a
  `directories.public` that is the website's root, lies outside it, or
  contains or lies inside `directories.components`, `content`, `static` or
  `templates`.
  Every build deletes this directory, so `public: "."` used to delete the
  whole website.
- **Not-found page URL**: a top-level `pages/404.md` is published at
  `/<language>/404.html` instead of `/<language>/404/`.
- **Checked languages**: `blyss build` and `blyss serve` refuse a
  `site.languages` without a language, a language key other than lower-case
  Latin letters, digits and hyphens, a language without a `label` or a
  well-formed `locale` (such as `"en-GB"`, not `"en_GB"`), languages whose
  `labels` differ, a `site.defaultLanguage` that is not one of the languages
  and a `site.languageSwitcher` other than `true` or `false`.
- **Dollar signs start formulas**: in every Markdown text, `$…$` and `$$…$$`
  are now LaTeX formulas. A text between two dollar signs is read as a formula
  if no space follows the first one, no space precedes the second one and no
  digit follows it, and the build stops if it is not valid LaTeX. Write `\$`
  for such a dollar sign; prices such as `$5 and $10` and dollar signs in code
  need no change.
- **Footnote syntax**: in pages, posts and docs, `[^name]` and
  `[^name]: Text` are now footnotes. Previously they were a link and its
  reference definition.
- **Highlighted code**: a fenced code block in a language that highlight.js
  knows now holds `<span class="hljs-…">` elements around the parts of its
  code. Existing websites need the colours of these classes in their
  stylesheet, and Temml's stylesheet and font for formulas: copy
  `static/assets/temml/` and the blocks for formulas, highlighted code and
  footnotes of `static/assets/css/main.css` from the starter, and link
  `/assets/temml/Temml-Local.css` in `templates/document.html`.
- **Dependencies**: Blyss now depends on `temml` and `highlight.js` besides
  `marked`, of which it needs version 18; none of them has
  dependencies of its own.

### New features

- **Co-authoring with AI agents**: the directive `{contribution}`, with
  `:by: human` or `:by: agent`, `:author:` and `:date:`, shows each turn of a
  text that a human and an agent write together, attributed and dated; the
  JSON-LD names the authors as `contributor`. The labels
  `contributionHuman` and `contributionAgent` name the kinds.
- **blyss check** builds everything, the drafts included, without writing,
  and reports every broken file at once, then pages without a
  `translationKey` or a translation; `--json` prints the report for
  scripts and agents. The build reports every broken file at once as well;
  an error that repeats for every page is reported once.
- **blyss new** `<page|post|doc>` `"<title>"` creates a draft with a valid
  front matter, in a language of `--lang`, with `--slug` and `--key`, and
  never replaces a file. Only `--key` links translations: without it, a
  `translationKey` that another file has already is refused.
- **blyss serve --watch** rebuilds on each change of the sources, of
  `blyss.config.js` and of a module that it or the data file of a component
  imports, and reloads the open pages; a failed build shows its message on
  the page. `--drafts` serves the drafts. The server follows a changed
  configuration, also to other directories, and a source directory that
  appears later.
- **Starter for agents**: `AGENTS.md` tells an AI agent how to work on the
  website; `_authoring/` holds the style guide, the glossary and briefs,
  which the build never reads; `npm run check` and `npm run dev` join the
  scripts, and the workflow `ci-dev-check-content.yml` checks each pull
  request.
- **Components of a region**: a block in `hero.md` or `overlay.md` gives a
  component settings and a text of its own. `regionPosition` places it
  `above` or `below` the cards, and a comment hides it.
- **Texts of the gallery's images**: the text that follows an image in its
  list item stands below the gallery while the image is in the centre, and
  below the expanded image; `fontSizeText` sets its size.
- **Lists and groups in front matter**: a field without a value holds the
  indented list or group of fields below it, such as the `steps` of the
  slider, whose descriptions can be texts alone.
- **Live demo**: the starter's home pages show `componentLiveDemo`, in the
  look of the showcase illustration: the Markdown of an example beside what
  Blyss makes of it, with a button for each example, an editor and a Reset
  button. Its examples and its texts are in
  `_content/<language>/components/componentLiveDemo.md`, and a block gives an
  occurrence its own. The build reads every example; the browser reads what a
  visitor writes with Blyss's own renderer, in a frame without scripts, and
  nothing that is written is sent or stored. It supports what the text of a
  page supports, and draws Mermaid diagrams; other components and front
  matter are shown as written. Remove `{{componentLiveDemo}}` from
  `pages/index.md` to do without it.
- **Markdown in the browser**: a component whose data file has
  `export const renderer = true;` gets Blyss's renderer at
  `/components/blyss-renderer/`: the modules with which the build itself
  reads Markdown, as they are, and its copies of marked, Temml and
  highlight.js with their licences, about 1 MB. A script imports
  `renderDocument` and `withBasePath` from `renderer.js` there. A website
  without such a component publishes none of it. In the browser, code is
  highlighted in the languages that highlight.js calls common.
- **Data files**: the function of a data file also receives `labels`, the
  labels of the language, and `renderDocument`, which returns the HTML of a
  Markdown text that is read like that of a page, a post or a doc.
- **Further languages**: a third or any further language needs its entry in
  `site.languages`, its directory in `content/` and the texts of its
  components; the starter's README shows how to add one. The language
  switcher and the `hreflang` alternates of the pages and of the sitemap
  follow the order of `site.languages`.
- **Default language**: `site.defaultLanguage` is optional and defaults to the
  first language. `/` redirects to it, its not-found page becomes `/404.html`,
  and the `x-default` alternates point to its home page.
- **Language switcher**: `site.languageSwitcher: false` hides the language
  switcher by leaving `{{languageSwitcher}}` empty, while the `hreflang`
  alternates remain. It defaults to `true`, which the starter sets.
- **`blyss init [directory]`**: copies the bundled bilingual starter website
  into a new or empty directory (default: the current directory). Non-empty
  directories are refused without changes; a failed copy removes only what it
  created. The new `package.json` gets a name derived from the directory and
  depends on the running Blyss version. It does not install, build, serve,
  initialize Git or access the network.
- **Lean starter**: `starters/lean/` with English and German pages and posts,
  matching `translationKey` values, localized post slugs, templates and one
  small stylesheet. It is published in the npm package and builds into
  `public/`, the conventional output directory of static-site generators
  such as Hugo.
- **Missing configuration**: `blyss build` and `blyss serve` report a missing
  `blyss.config.js` with its absolute path and suggest `blyss init` instead of
  printing `ERR_MODULE_NOT_FOUND`.
- **Tests**: `npm test` runs the CLI test suite in `test/` with `node:test`
  after the build.
- **Post archive**: every build generates `/<language>/posts/`, listing all
  posts of a language newest first.
- **Tags**: posts accept `tags` front matter (`[a, b]`, `a, b` or a YAML block
  list). Posts show them through the `{{tags}}` placeholder and as JSON-LD
  `keywords`; `/<language>/tags/` lists all tags with their post counts and
  `/<language>/tags/<slug>/` lists the posts of each tag.
- **Sitemap**: every build writes `sitemap.xml`, listing every generated
  page with the same `hreflang` alternates as its HTML and, for dated posts,
  `lastmod`.
- **Pagination**: `pagination.pageSize` sets the posts per archive and tag
  page. Pages link to each other with `rel="prev"` and `rel="next"`, using the
  optional labels `page`, `pagination`, `newerPosts` and `olderPosts`.
- **Not-found pages**: `pages/404.md` becomes `/<language>/404.html`, and the
  default language's also `/404.html`. `blyss serve` answers missing URLs with
  `/404.html` and HTTP status 404, or plain text if it does not exist.
  Not-found pages are left out of the sitemap.
- **Azure Static Web Apps**: the starter's `static/staticwebapp.config.json`
  redirects `/` to `/en/` and answers missing URLs with `/404.html`, like
  `blyss serve`. The starter's README shows a GitHub Actions workflow that
  builds with Node.js 25 or newer and uploads `public/` with
  `skip_app_build: true`, adding the `index.html` stub Azure's upload requires.
- **Home template**: an optional `templates/home.html` renders the home pages
  `/<language>/`; without it, they use `page.html`. Content templates also
  receive `{{description}}`.
- **Page kinds**: `{{kind}}` in `document.html` is `home`, `page`, `post`,
  `book`, `list` or `not-found`, for example for
  `<body data-kind="{{kind}}">`.
- **Fragments**: each Markdown file directly in `content/<language>/`, such
  as `heroTexts.md`, is not published as a page; instead, `document.html`
  shows it on every page of its language as `{{<name>Title}}`, the `title` of
  its front matter, and `{{<name>Content}}`. Its name must consist of Latin
  letters and digits and start with a letter.
- **Hero and overlay**: two independent regions accompany the pages, the
  hero on the home pages and the overlay on the kinds of pages of your
  choice. Each has an optional template, `hero.html` or `overlay.html`,
  which `{{hero}}` or `{{overlay}}` shows in `document.html`, components of
  its own and texts of its own, which `hero.texts` and `overlay.texts` in
  `blyss.config.js` switch on or off as a whole. The texts are those of
  `content/<language>/heroTexts.md`
  and `overlayTexts.md`: each `###` heading starts a text, a `<div>` in full
  length, and content before the first `###` heading stops the build. The
  templates receive them as `{{components}}`, `{{textsTitle}}` and
  `{{texts}}`. A region without a component and without texts is not shown
  at all.
- **Overlay per kind of page**: `overlay.showOn` switches the overlay on or
  off for the content types `page`, `post` and `book` and for the further
  kinds of pages `home`, `list` and `not-found`, but not for a single page.
- **Synchronised hero and overlay**: `synchroniseHeroOverlay: true` gives the
  overlay the components and the texts of the hero, whatever `overlay.md`
  and `overlay.texts` say; `overlay.showOn` still applies. It defaults to
  `false`.
- **Labels**: every label of a language is available in templates as
  `{{<key>Label}}`, such as `{{overlayLabel}}`; previously only six labels
  were.
- **Layout**: `layout.margin` sets the space around the content, `"2vmin"`
  by default, and `layout.paddingHero` and `layout.paddingOverlay` the space
  above and below the content of the hero and of the overlay, `"1rem"` by
  default. `layout.alignHome` (`"center"` or `"left"`) and
  `layout.alignOther` (`"left"`, `"center"` or `"centerLeft"`) align the
  content of the home pages and of all other pages, `layout.alignHero` and
  `layout.alignOverlay` (`"centerExtra"`, `"left"` or `"center"`) the hero
  and the overlay; the first value is the default. Templates receive the
  margin as `{{layoutMargin}}`, the paddings as `{{layoutPaddingHero}}` and
  `{{layoutPaddingOverlay}}` and the alignments as `{{layoutAlign}}`, that of
  the current page, `{{layoutAlignHero}}` and `{{layoutAlignOverlay}}`.
- **Components**: a directory `_components/<name>/` holds a component: its
  template `<name>.html`, an optional data file `<name>.data.js`, which checks
  its settings and prepares values for the template, and further files such
  as its stylesheet and its script, which are published at
  `/_components/<name>/`. Its texts are `content/<language>/components/<name>.md`
  and its settings `components.<name>` in `blyss.config.js`; the data file
  also receives the front matter of that text and the texts that its `###`
  headings start. `{{<name>}}` shows the component in every template and, in
  a paragraph of its own, in the Markdown of pages and posts, any number of
  times per page; `{{id}}` in its template is unique on the page.
  `directories.components` names the directory, `"_components"` by default.
  Invalid layout, hero, overlay and component settings stop the build before
  the previous output is deleted.
- **Component blocks**: in the Markdown of a page, post or doc, a fenced code
  block with `{{<name>}}` as its language shows a component with a text and
  settings of its own, in that one place. The block holds what the
  component's text holds: its front matter adds to the fields of that text
  and sets the settings of the same names in place of `components.<name>`,
  where a value that is JSON, such as `5`, `true` or `[1, 2]`, is taken as
  such, and its Markdown, if it has any, replaces that of the text. The
  component needs no change for it. A setting of a block that the component
  refuses stops the build with the name of the page before the previous
  output is deleted.
- **Books**: the content type `book` publishes each
  Markdown file in `content/<language>/book/` below
  `/<language>/book/`. Each directory is a section whose `index.md` is its
  start page and names it in the navigation; a directory with docs but
  without `index.md` stops the build. The optional template `book.html`
  receives `{{bookNavigation}}`, all docs of the language ordered by the
  new front matter field `order` and by title, `{{bookToc}}`, a table of
  contents of the doc's `##` and `###` headings, and `{{bookPager}}`, the
  links to the previous and the next doc; without it, docs use `page.html`.
  The headings of docs get ids from their text, as on GitHub, numbered where
  the page already uses one. Docs have the kind `book` and the JSON-LD
  type `TechArticle`; the archive, the tags and `{{recentPosts}}` leave them
  out. The new labels `book`, `onThisPage`, `previous` and `next` default
  to English.
- **Several books**: `books` in `blyss.config.js` names the books of a
  website, `["book"]` by default, so a website without the setting keeps its
  one book. Each name is a directory of docs in `_content/<language>/` and
  the start of their URLs, such as `/<language>/guide/`, with a start page,
  a navigation and a pager of its own, which never lead into another book;
  all books share `book.html`, the kind `book` and the JSON-LD type
  `TechArticle`. A name consists of lower-case Latin letters, digits and
  hyphens and is none of `pages`, `posts`, `tags` and `components`.
  `blyss new doc --book <name>` creates a doc in another book than the
  first, and `blyss check` names the option when the translation of such a
  doc is missing.
- **Main navigation**: `mainNavigation` in `blyss.config.js` lists the links
  of the top bar, which `{{mainNavigation}}` in `document.html` shows; the
  starter's template no longer writes them by hand. A link has a
  `translationKey`, which links the page, post, doc or list of that key in
  the language of each page, such as `blyss:posts` for the archive,
  `blyss:tags` for the tags and `blyss:tags/<slug>` for the page of a tag,
  or an `href` to another website. Its `label` names a label of
  `site.languages`; without one, a link to a page shows its title. A
  language without the page, or with a draft of it only, lacks the link, and
  a `translationKey` that no page has, not even a draft, stops the build.
  The link to the current page has `aria-current="page"`, and one to a page
  that holds it, such as the start page of its book, `aria-current="true"`.
  The new label `mainNavigation` names the navigation and defaults to
  English. A website without the setting has no such links, and a template
  that writes them by hand keeps working.
- **Docs as parts of their books, and breadcrumbs**: in the JSON-LD, a doc
  is part (`isPartOf`) of the start page of its section, which is part of
  the start page above it, up to the start page of its book, which is part
  of the website; the graph of a doc names these start pages. A
  `BreadcrumbList` leads from the start page of the book to the doc, as the
  navigation of the book does, from the archive to a post, and from the
  tags to the page of a tag; a further page of a list follows its first
  page, such as Posts › Posts – Page 2. The start page of a book, the
  archive and the tags have none, as a breadcrumb trail needs two items.
  Posts, lists and other pages stay part of the website: a post is listed
  in the archive, not part of it.
- **Formulas**: `$…$` within a text and `$$…$$` on lines of its own are
  LaTeX formulas, which Temml turns into MathML during the build; browsers
  show it without a script. They appear in every Markdown text: in pages,
  posts and docs, in the texts of components, in fragments and in the texts
  of the hero and of the overlay. As in Pandoc, no space follows the first
  dollar sign of a formula within a text or precedes its second one, and no
  digit follows that one; such a formula ends before a code span, and `\$` is
  a dollar sign that starts none. In the description of an image, a formula
  stays as it is written. A formula that is not valid LaTeX stops the build
  with the name of its file before the previous output is deleted.
- **Footnotes**: in pages, posts and docs, `[^name]` refers to the footnote
  that `[^name]: Text` defines on a line of its own; further lines and
  paragraphs of a footnote are indented by four spaces. The footnotes are
  numbered in the order of their first references and follow the text as a
  list, each with a link back to each of its references. A reference stays as
  it is written without a footnote, in the text of a link and in the
  description of an image. Their ids are `fn:1` and `fnref:1`, which no
  heading can have. The new labels `footnotes` and `backToText` name the list
  and the links back for screen readers and default to English.
- **Highlighted code**: highlight.js highlights fenced code in the languages
  it knows during the build; other code stays plain.
- **Code blocks shown by components**: a component's data file can name the
  languages of the fenced code blocks that the component shows, such as
  `export const languages = ["mermaid"]`. A code block in such a language is
  a block of the component with the code as its text, taken as it is, without
  front matter. Such a component takes code instead of Markdown in its
  `{{<name>}}` blocks and in its text file, too: `{{content}}` is the code,
  escaped for HTML. Every data file now also receives `source`, its text as
  it is written. Two components that name the same language stop the build.
- **Diagrams in the starter**: the components `componentMermaid`,
  `componentFlowchart` and `componentVegaLite` show the code blocks in
  `mermaid`, in `flowchart` or `flow` and in `vega-lite` as Mermaid diagrams,
  flowchart.js flowcharts and Vega-Lite charts. The browser draws a diagram
  once it comes near the window and loads its library only then, from the
  URLs in `components.<name>` in `blyss.config.js`: jsDelivr by default, or a
  copy in `static/`, as the starter's README describes. Until then, without
  JavaScript and if a diagram cannot be drawn, its code is shown. A
  `{{<name>}}` block gives one diagram a title and settings of its own, such
  as Mermaid's `theme`; the build stops if the code of a Vega-Lite chart is
  not JSON.
- **Websites below a path**: a website can be hosted below a path of its
  domain, as a GitHub Pages project site is at
  `https://user.github.io/repository/`. With a `site.baseUrl` that has a
  path, the build puts that path before every `href`, `src`, `poster` and
  `action` of a page that starts with a single `/`, so that the content, the
  templates and the components stay as they are, and `blyss serve` serves the
  website below the path, to which `/` redirects. `{{basePath}}` holds the
  path in every template and in the template of a component, whose data file
  receives it as `basePath`, for URLs elsewhere; the starter's diagrams add
  it to their libraries in `static/`. The docs have a workflow for GitHub
  Pages.
- **Help and version**: `blyss --help` lists the commands, and
  `blyss --version` shows the version of Blyss.
- **`blyss init` after `git init`**: a directory that holds nothing but
  `.git` counts as empty, so that a new repository can take the starter.
- **Not-found pages kept out of search engines**: `{{robots}}` in
  `document.html` is `<meta name="robots" content="noindex">` on the
  not-found pages and empty on every other page. Existing websites add the
  placeholder to the head of their `templates/document.html`.
- **Drafts**: `draft: true` in the front matter of a page, a post or a doc
  leaves it out of the build, as if its file did not exist: it has no page of
  its own and appears in no list, on no tag page, in no navigation, not among
  the translations of another page and not in `sitemap.xml`, and the rest of
  its front matter is not checked. `blyss build --drafts` builds the drafts
  as well, for a look at them; the starter has the script
  `npm run build:drafts` for it, which existing websites copy from its
  `package.json`. The build marks each draft that it builds and names each
  one that it leaves out. A doc cannot be built if the start page of its
  section is a draft.
- **Callouts**: as in [MyST](https://mystmd.org/guide/admonitions), a block
  between two fences that names a kind in braces, such as ` ```{note} `, is a
  callout, a note or a warning that stands apart from the text. Its ten kinds
  are `attention`, `caution`, `danger`, `error`, `hint`, `important`, `note`,
  `seealso`, `tip` and `warning`. Its title is the text after its kind, or
  its first block if that is a heading or a paragraph in bold, or else the
  label of its kind in the language of the page: the labels `attention` to
  `warning` have English defaults, and the starter translates them into
  German. Existing websites translate them in `site.languages` and copy the
  rules for `.admonition` and `.admonition-title` from the starter's
  `static/assets/css/main.css`.
- **Images and figures**: as in MyST, the directives `{image}` and `{figure}`
  show an image on lines of its own, whose URL follows their name. Their
  options are `alt`, its description, `width`, such as `50%` or `300px`, and
  `align`, which is `left`, `center` or `right`; the body of a figure is its
  caption. Existing websites copy the rules for `.align-left`,
  `.align-center`, `.align-right`, `figure` and `figcaption`.
- **Formulas without dollar signs**: as in MyST, `` {math}`e = mc^2` `` is a
  formula within a text and the body of a `{math}` directive one on lines of
  its own, like the formulas between dollar signs.
- **Fences of colons and options**: a directive stands between two lines of
  at least three backticks or of at least three colons, as in `:::{note}`
  and `:::`. The closing fence is at least as long as the opening one, so
  that a longer fence, or one of the other kind, holds a directive or a code
  block. Options follow the opening fence as lines of `:key: value`, or as
  lines of `key: value` between two lines of `---`. An option that Blyss does
  not know, a value that an option cannot have, an image without a URL and a
  `{math}` directive without a formula stop the build with a message that
  names the file. Directives work in every Markdown text, also in a list, in
  a quotation and within each other; the block of a component and a diagram
  remain code within a directive, as within a list.
- **Callouts that open, `{admonition}` and alerts**: the class `dropdown`
  makes a callout a `<details>` that opens at a click on its title, and the
  option `open` shows it open from the start. `{admonition}` is a callout
  without a kind of its own, with the title that it is given and the colour
  of the kind that one of its classes names; further classes of the option
  `class` are for the stylesheet of the website. As on GitHub, a quotation
  that starts with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]` or
  `[!CAUTION]` is a callout of that kind. Existing websites copy the rules
  for `details.admonition`.
- **Images side by side**: a `{figure}` without a URL shows the images of
  its body side by side, each with a letter and its description below it,
  and the rest of its body as the caption of them all. Existing websites
  copy the rules for `.subfigures` and `.caption-number`.
- **Labels and numbers**: the option `label`, or `name`, of a directive, a
  line `(label)=` above a heading or any other block, and a label in
  brackets after `$$` or as `\label{…}` within it give an element its `id`,
  to which a link such as `[Figure 1](#fig-harbour)` leads. A figure and a
  formula with a label are numbered, each in the order in which their page
  shows them: the figure before its caption, after the label `figure` of its
  language, and the formula at the end of its line, in one sequence with
  the lines that an environment of LaTeX numbers, such as `align`. The
  option `enumerated`, or `numbered`, numbers one without a label or leaves
  one with a label without a number. Only pages, posts and docs have labels
  and numbers. The label `figure` has an English default, and the starter
  translates it into German: existing websites translate it in
  `site.languages` and copy the rule for `mtd:has(> .tml-tag)`. The doc
  "Labels and numbers" of the starter describes them.
- **References**: as in MyST, a link without a text to a label of its page,
  such as `[](#fig-harbour)`, shows what the label names: "Figure 1" for a
  numbered figure, after the label `figure` of its language, "Figure 1a"
  for one of its images, "(1)" for a numbered formula, the text of a
  heading, the title of a callout and the caption of a figure without a
  number. In the text of a link to a label, `{number}` and `{name}` stand
  for the number and the name of its element, and `%s` for the number as
  well, as in `[Fig. {number}](#fig-harbour)`. The roles `{ref}`, `{numref}`
  and `{eq}` write a reference too, as in `` {ref}`fig-harbour` `` and
  `` {numref}`Fig. %s <fig-harbour>` ``. The build stops at a reference to
  a label that its page lacks, and at one that asks for a number or a name
  that its element lacks, where MyST shows "??" or the label. A reference
  names a label of its own page: a link to a label of another page needs a
  text.

### Changes

- **Options of MyST**: an option that MyST gives a directive but Blyss does
  not use, such as `icon` of a callout, `height` of an image or `typst` of a
  formula, no longer stops the build. Blyss ignores it, and `blyss build` and
  `blyss check` warn of it once for each file, directive and option. An
  option that neither knows, such as a misspelt one, still stops the build.
- **Messages of the live demo**: plain words, without what the renderer or
  Mermaid report.
- **Lists in the starter's book**: the docs list what they enumerate, such as
  the placeholders of the templates, the options of a block and the steps of
  hosting a font, instead of naming it in running text.
- **Task lists in the starter**: a list item that starts with `[ ]` or `[x]`
  shows its checkbox in place of its marker, as large as the text. Existing
  websites copy the rules for `input[type="checkbox"]` and the `--list-indent`
  of the lists from `static/assets/css/main.css`.
- **Order of the starter's book**: after "Markdown and more", the docs serve
  the authors first, with "Authoring", then those who design a website, with
  configuration, templates and components, then those who run it, with
  installation and deployment, and last the contributors, with development.
  "Authoring", in `book/authoring/` and in German "Verfassen" in
  `book/verfassen/`, holds "Pages and posts", then the section "Books" with
  the docs "Docs", the former "Getting started", and "Navigation", then
  the new doc "Translations", "Markdown spice", the former "Formulas,
  footnotes, code and diagrams", the new doc "Agentic co-authoring", which
  holds the turns of humans and agents, and the new doc "Labels and
  numbers". The start page lists the chapters and tells about the
  documentation itself.
- **Tables in the starter**: `static/assets/css/main.css` formats tables as
  GitHub does, with lines around the cells, a bold head and a shade on every
  second row. Existing websites copy the rules for `table`, `th`, `td` and
  `tr` and the two `--table-…` colours.
- **Articles in JSON-LD**: the `BlogPosting` of a post and the `TechArticle`
  of a doc have a `headline`, the title, and an `author`, the publisher of
  the website.
- **Starter home pages**: their title, their slogan and their heading no
  longer end with "(H1)", "(H2)" and "(H3)".
- **Starter posts without `slug`**: the six posts of the starter take their
  URLs from the names of their files, as every page does without a `slug`;
  their `slug` lines, which repeated those names, are gone. The docs describe
  `slug` as the exception, for a URL that differs from the name of the file.
- **Underscored building blocks**: the starter keeps its components and
  templates in `_components/` and `_templates/`: the leading underscore sets
  these building blocks apart from content and static files.
- **Engine-only repository**: the repository's own website (root `content/`,
  `static/` and the production deploy workflow) was removed. The root
  `blyss.config.js` now previews `starters/lean/` in place: `npm run build`
  renders it into `public/` and `npm start` serves it.
- **Starter**: adds `static/robots.txt` with a `Sitemap` line, navigation
  links to the archive and tag index, the optional labels `posts`, `tags` and
  `tag`, and sample tags. It also adds English and German not-found pages,
  `static/staticwebapp.config.json`, pagination labels and
  `pagination: { pageSize: 10 }`.
- **Starter design**: a new stylesheet modelled on philippschaffner.ch, with
  the font Titillium Web from Google Fonts and a `70ch` text column. The home
  pages start with the site's title and slogan. Below the page follows the
  hero with a slider, a gallery, a flower and the texts of `heroTexts.md`,
  which slides up over the page on large screens and fades it out. The hero
  is as tall as its content with `layout.paddingHero` above and below it; if
  it is shorter than the window, it stops below the top bar while the footer
  follows it. On all other pages, the overlay is a bar at the bottom of the
  window that opens a panel with a slider, a gallery and the texts of
  `overlayTexts.md`. `blyss.config.js` lists its settings in the order of
  their sections, which its first lines name. Each language has two more
  sample posts. `<main>` moved from `document.html` into the content
  templates, and the footer follows the hero and the overlay.
- **Top bar**: the starter's navigation bar stays at the top of the window on
  every page. It shows a placeholder logo, `static/assets/img/logo.svg`, next
  to the navigation and a search field without a function yet, whose text is
  the new label `search`.
- **Starter slider**: the component `componentSlider` follows its
  heading, the `title` of `components/componentSlider.md`, with its value
  above it and its steps and the text of that file below it. It runs from 1
  to 1000 with four described steps, set as `components.componentSlider`
  in `blyss.config.js`, and its script highlights the last step reached. The
  post “Templates and styles” shows a second slider in its text and a third
  in a block, with a title, a range and a text of its own. All headings
  in the hero and in the overlay are `<h3>`, so that they rank below each
  page's own `<h1>` and `<h2>`.
- **Starter gallery**: the component `componentGallery` shows the images
  listed in `components/componentGallery.md` in a strip that its arrows,
  the arrow keys, swiping and scrolling move sideways, and enlarges the image
  in its centre. It starts with its middle image in the centre, so that
  images fill the strip on both sides. A click or a touch on the image in the
  centre, or the Enter or the space key, expands it above the page to 70% of
  the height of the screen, or less if the screen is too narrow for that, so
  that it never outgrows the screen. `components.componentGallery` sets
  `heightOverall`, `heightCenter` (`"130%"` of it by default),
  `heightExpanded` (`"70%"` of the screen by default),
  `animationSpeedScrolling` and `animationSpeedImgEnlargement`. Images load
  lazily, and seven placeholder images come with the starter.
- **Starter flower**: the component `componentFlower` draws a flower with a
  short stem on a transparent background. A click, a touch or the Enter or
  the space key plucks a petal: it twirls around its own axis, a little
  askew, falls to the ground, the bottom of the component, and fades there to
  `opacityFallen`, while its text comes down like a falling leaf. The texts
  are those that the `###` headings of `components/componentFlower.md` start:
  the first belongs to the first petal, and so on.
  `components.componentFlower` sets `petals` (`8`), `colourSystem`
  (`"triadic"` or `"complementary"`), `colourBaseHue` (`202`),
  `animationSpeedFalling` (`"3s"`), `animationSpeedText` (`"3s"`),
  `animationSpeedFading` (`"4s"`), `opacityFallen` (`"30%"`) and
  `fontSizeText` (`"60%"`).
- **Starter layout**: `blyss.config.js` sets `layout.margin` to `"2vmin"`,
  which now applies on every side, replacing the fixed `3vmin` at the top and
  `1.5vmin` and `2vmin` at the sides. The home pages are centered and all
  other pages left-aligned, each with its footer; `"centerLeft"` centers the
  text column but keeps its text left-aligned. The hero and the overlay are
  centered except for their texts, which stay left-aligned with their
  headings (`"centerExtra"`).
- **Starter documentation**: the starter documents the docs in its own
  English and German docs in `content/<language>/book/`, rendered by
  `_templates/book.html` with the navigation beside the doc on wide screens
  and above it otherwise. The top bar links to the documentation, and
  `blyss.config.js` translates its labels.
- **Build**: content is read, validated and rendered before the previous
  output is deleted, and files are processed in sorted order for reproducible
  output.
  Two content files with the same URL stop the build with an error instead of
  one silently overwriting the other. Generated list pages use the JSON-LD
  type `CollectionPage`.
- **Server**: `blyss serve` sends AVIF images as `image/avif`, `.woff2` fonts
  as `font/woff2` and `.mjs` modules as JavaScript, which browsers require of
  modules such as a copy of Mermaid in `static/`.
- **Language order**: the language switcher and the `hreflang` alternates
  list the languages in the order of `site.languages` instead of the
  alphabetical order of their directories, so the starter's switcher now
  shows English before Deutsch.
- **Default labels**: the labels of what Blyss generates (`language`,
  `recentPosts`, `posts`, `tags`, `tag`, `page`, `pagination`, `newerPosts`,
  `olderPosts`, `book`, `onThisPage`, `previous`, `next`, `footnotes` and
  `backToText`) default to English for every use, including their
  `{{<key>Label}}` placeholders; previously only `{{postsLabel}}` and
  `{{tagsLabel}}` had defaults, and the language switcher had none.
- **Starter formulas, footnotes and code**: `templates/document.html` links
  Temml's stylesheet, `static/assets/temml/Temml-Local.css`, which the
  starter ships with its font and its licence, in the version of Temml that
  Blyss uses. `static/assets/css/main.css` styles formulas on lines of their
  own, which scroll sideways if they are wider than the text, footnotes and
  highlighted code, in colours with a contrast of at least 4.5 to 1.
  `blyss.config.js` translates the labels `footnotes` and `backToText` and
  holds the settings of the diagrams. The new doc “Formulas, footnotes, code
  and diagrams” shows all of them in English and in German.
- **Tests**: recent posts are checked to be the three newest of each language,
  ordered by `datePublished`; the archive, tags, sitemap, JSON-LD escaping and
  build errors are covered too, as are pagination, not-found pages, the Azure
  configuration, refused output directories, the home template and its
  fallback, page kinds, the hero and the overlay with their switches, their
  texts and their synchronisation, fragments, components and their blocks,
  the layout and component settings and the language settings: a third
  language, a default language other than the first, a hidden language
  switcher and refused values. Further tests cover the docs: their
  navigation, order, links to the previous and the next doc, heading ids,
  table of contents, JSON-LD, the fallback to `page.html` and refused docs;
  and formulas, footnotes, highlighted code, code blocks shown by components
  and the starter's diagrams, with a check that the starter ships the
  stylesheet and the font of the installed version of Temml.
- **Licence**: `package.json` names the licence of the `LICENSE` file, the
  GNU General Public License v3.0 (`GPL-3.0-only`), instead of MIT, and the
  README states it. It covers the starter as well.
- **Package**: `package.json` has a `repository`, a `homepage`, `bugs` and
  `keywords`, describes Blyss as multilingual, and publishes the scoped
  package publicly (`publishConfig.access`).
- **Tests**: the tests of the starter read its titles, headings and layout
  from the starter, so that a change of its wording no longer fails them, and
  the workflow runs them for `main` and for pull requests to it.
- **Node.js 24 and marked 18**: Blyss runs on Node.js 24 and newer instead
  of 25 and newer, and is tested on the LTS versions 24 and 26. It uses
  `marked` 18.
- **Accessibility of the starter**: the grey of the footer, the dates and the
  captions and the dimmed bar of the overlay have a contrast of at least
  4.5 to 1. A code block has `tabindex="0"`, so that the keyboard can reach
  and scroll it, as has the code of a diagram. Existing websites copy
  `--color202grey` and the `opacity` of `.overlay` from
  `static/assets/css/main.css`.
- **Optional `static/`**: a website without a static directory builds; it
  has no files to copy.
- **Docs**: the docs name `npx @blooniverse/blyss` for `init`, since
  `npx blyss` outside a website fetches an unrelated package of that name.
  The starter's texts and comments name `_content/` and the docs of the book.

### Fixes

- **Home pages on narrow screens**: the background of the starter's home
  pages reached beyond the window on a narrow screen, so that the page
  scrolled sideways. It no longer widens the page.
- **Directories without their final slash**: `blyss serve` answered a
  request such as `/en` with 404. Like static hosts, it now leads to `/en/`
  with a redirect, which keeps the query and never names another host.
- **Files outside `public/` on Windows**: for a request path that names
  another drive, such as `/D:/notes.txt`, `blyss serve` served that file. It
  now answers every path that leaves `public/` with the "not found" page.
- **Server crashes**: `blyss serve` ended with an error if a request met a
  file that a build was just replacing or that it could not read. Such a
  request is now answered with the "not found" page. A port that is in use is
  named in a message instead of a stack trace.
- **Docs wider than the window**: with `layout.alignOther` set to
  `"centerLeft"` or `"center"`, a doc with a long line of code, a wide table
  or a diagram was wider than its column and the page scrolled sideways. In
  the starter's stylesheet, the doc is now as wide as its column, a wide
  table scrolls sideways like code, and a long word breaks. Existing
  websites copy the rules for `main`, `table` and `.book > main` of
  `static/assets/css/main.css`.
- **Front matter**: a byte order mark at the start of a file no longer hides
  its front matter, the closing `---` may end the file, and a front matter
  without its closing `---` stops the build with the name of its file
  instead of a stack trace.
- **Missing settings and directories**: a website without `site.name`,
  `site.baseUrl`, `site.publisher` or one of its `directories`, without its
  content directory or without `document.html`, `page.html` or `post.html`
  stops the build with a message that names what is missing, before the
  previous output is deleted, instead of a stack trace or of pages titled
  "undefined". Without `server.fallbackPort`, `blyss serve` uses port 3000.
- **Build without `static/`**: the build deleted the previous output and
  then failed.
- **Unbuilt website**: `blyss serve` says in the terminal and in its answer
  that there is no `public/` yet and how to build it, instead of only
  "404 Not Found".
- **Languages**: a language without `labels` no longer crashes the build, a
  missing `site.defaultLanguage` no longer yields `x-default` URLs ending in
  `/undefined/`, and content in a directory that is not a language, such as
  `content/fr/` without `site.languages.fr`, stops the build with an
  actionable message instead of a stack trace.
- **Content sections**: a file in a directory of a language other than
  `pages/`, `posts/`, `book/` and `components/`, such as
  `content/en/docs/`, stops the build with a message that names the file and
  the sections instead of a stack trace after `Unknown content section`.
- **JSON-LD escaping**: `<`, `>` and `&` are now written as `\u003c`,
  `\u003e` and `\u0026`. The previous replacement was a no-op, so a title
  containing `</script>` could end the JSON-LD script element.
- **Empty front matter**: a front matter without fields, `---` followed at
  once by `---`, no longer stops the build as if it lacked its closing
  delimiter.
- **Recent posts**: a `$` in the title of a post, as in `$&`, `$$` or `"$"`,
  no longer corrupts the list of `{{recentPosts}}`; the title is shown as it
  is instead of `{{recentPosts}}`, a single `$` or the text before the list.
- **Files of the operating system**: the Finder of macOS writes `.DS_Store`
  into each folder that it shows, and `._<name>` beside a file on a volume
  without extended attributes; Windows writes `Thumbs.db` and `desktop.ini`.
  `blyss build` published them from `static/` and read a `._<name>.md` in
  `_content/` as a page, `blyss init` copied them from a clone of Blyss, and
  `blyss serve --watch` rebuilt the website after each of them. Blyss now
  leaves them out; other names that start with a dot, such as
  `.well-known/` in `static/`, are still published.
- **Tests in a terminal with colours**: `node --test` sets `FORCE_COLOR` for
  the test files there, which coloured a truth value that a test compared as
  text, so that the test failed.

## 0.9.1 — 2026-10-29

### Breaking changes

- `src/build/paths.js` no longer exports path constants. It now exports
  `resolvePaths(projectDir, config)` which resolves all directories relative
  to `projectDir`.
- `src/build/build.js` no longer runs on import. Export `build(projectDir,
  configPath)` and call it explicitly (e.g. from `bin/blyss.js`).
- `src/server/server.js` no longer starts a server on import. Export
  `serve(projectDir, config)` and call it explicitly.

### New features

- **CLI**: `bin/blyss.js` provides the `blyss build` and `blyss serve`
  commands; `projectDir` defaults to `process.cwd()`.
- **`package.json`**: `bin`, `files`, and `name` fields set for publishing.
- **`.gitignore`**: `node_modules/` and `public/` excluded from version
  control.
- README updated with installation instructions and site-structure examples.

## 0.9.0

Initial release.
