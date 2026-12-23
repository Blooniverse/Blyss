# Changelog

## 1.0.1 — unreleased

### Breaking changes

- **Cards**: a `#` or `##` heading in `heroCards.md` or `overlayCards.md`
  stops the build, as a `###` heading does, instead of becoming a heading
  of the card before it; so does a `#`, `##` or `###` heading in a
  quotation or a list of a card. Write `####` to start a card, or `#####` for a
  heading within one.
- **Books**: each book is a directory of `_content/<language>/books/`, its
  docs published below `/<language>/books/<book>/`: those in
  `_content/en/books/guide/` below `/en/books/guide/`. `books` in
  `blyss.config.js` no longer names the books, only orders them, in the
  menu of the books and for `blyss new doc`: those it names come first, in
  its order, the others follow by name. A book may now be named `pages`,
  `posts`, `tags` or `components`. `blyss new doc --book <name> --slug index
  "<title>"` starts a book with its start page, whose `translationKey` is
  the name of the book. The starter's book is `blyss`, at
  `/<language>/books/blyss/`, its `translationKey`s `blyss` and `blyss-…`.
  To update a website, move `_content/<language>/book/` to
  `_content/<language>/books/book/` in each language, as the build tells, or
  under another name; then update the links to its docs, and redirect the
  old URLs at the host, as Apache does with
  `RedirectMatch 301 "^/(en|de)/book/(.*)$" "/$1/books/book/$2"`. The file
  that `hosting` makes the build write takes no such rule: add it to the
  configuration of the server, or remove the host from `hosting` and keep a
  file of your own in `static/`.
- **Components**: `components/shared/` holds the browser files that several
  components share and is no component: a component named `shared` stops
  the build. Rename it.

### New features

- **Post authors**: `author` in the front matter of a post names who wrote
  it: one name, as in `author: Ada Lovelace`, or a list, as in
  `author: [Ada Lovelace, Grace Hopper]`. The post's JSON-LD names each as
  a `Person` in place of the publisher, its RSS feeds as `dc:creator`, and
  the new placeholder `{{author}}` of `post.html` shows them as
  `<p class="author">`. The starter puts them beside the date, as in
  `2026-12-19 | Ada Lovelace`. To show them, add `{{author}}` to
  `templates/post.html` below `{{dateBlock}}`, and copy from the starter's
  `static/assets/css/main.css` the rule
  `body[data-kind] article > header p`, in place of
  `article > header p`, and the three rules below it.
- **Date of a change**: `{{dateBlock}}` shows the `dateModified` of a page
  or post after its `datePublished`, unless they are the same, as in
  `2026-11-10 (updated 2026-11-12)`. The new label `updated` names it,
  "updated" unless translated: add it to the labels of each language, such
  as `updated: "aktualisiert am"`. The starter's stylesheet sets the whole
  line in the grey of the date with
  `article > header p:has(> time)`.

- **RSS feeds**: the build writes an RSS 2.0 feed of the posts of each language,
  `/<language>/feed.xml`, and one of the docs of each book, `feed.xml` at the URL of
  its start page, such as `/<language>/books/blyss/feed.xml`, newest first by `datePublished`.
  `feeds: { enabled, maxItems }` in `blyss.config.js` turns them off or sets
  their length, 20 by default. `{{feedLinks}}` links each page to the feed of
  the posts, and a doc to that of its book: add it to the `<head>` of your
  `templates/document.html`, after `{{alternateLinks}}`, as the starter has it.
- **Menu of the books**: the link `{ translationKey: "blyss:books", label: "book" }`
  of `mainNavigation`, which the starter now has instead of its link to
  `book`, is a dropdown menu of the start pages of the books of a language,
  in the order of the books; with one book, it is a link to its start page.
  The starter's `static/assets/js/menu.js` closes the menu at a click
  elsewhere and at Escape.
- **Polling**: `blyss serve --watch --poll`, or the environment variable
  `BLYSS_POLL=1`, looks at the sources every half second instead of
  waiting to be told of their changes. In a container of Docker or Podman
  on macOS or Windows, a change that an editor on the host saves tells no
  watcher in the container, so the website was not rebuilt.
- **Footer**: `_content/<language>/footer.md` fills the starter's footer,
  each `####` heading starting a column, from left to right. Every
  fragment gives the templates `{{<name>Sections}}`, its text in sections,
  each a `<div>` from one `####` heading to the next.
  The starter's footer links its about page, its new privacy page, which
  tells what Blyss does not collect, and blyss-ssg.dev, all from
  `footer.md`.
- **Links to other websites**: a link that leads away from `site.baseUrl`
  opens in a new tab, with `target=_blank` and `rel=noopener`, on every
  page: in the content, the templates, the navigation and the components,
  and in the live demo. A link with a `target` of its own keeps it, and one
  with a `rel` of its own gets `noopener` in it. The renderer for the
  browser exports `withExternalLinks`, and the template of a component
  gets `{{baseUrl}}`, the URL of the website.
- **Icons in the main navigation**: a link of `mainNavigation` takes an
  `icon`, the path of an image of the website, which it shows instead of its
  text, its alternative text then. The starter links its GitHub repository
  this way, with GitHub's mark, beside "About".
- **Commands**: the starter's stylesheet shows a dropdown with the class
  `commands` as a code block whose title, the first command, stands alone
  until a click shows the others. The starter's home pages show the quick
  start this way, from `init` to `npm start`.
- **Slogan**: a page's `slogan` in its front matter fills `{{slogan}}`,
  which is its description if it has none. The starter's `home.html` shows
  it below the title, so that the home page's description can be a sentence
  for search engines and link previews. The starter's home pages get a new
  description and a new subheading.
- **Files of the hosts**: the setting `hosting` in `blyss.config.js` lists
  hosts, `"azureStaticWebApps"`, `"apache"`, `"netlify"` and
  `"cloudflarePages"`, and the build writes their files into `public/`:
  `staticwebapp.config.json`, `.htaccess` and `_redirects`. Each redirects `/`
  to the default language with HTTP 302 and answers a missing route with
  `/404.html`, and follows `site.defaultLanguage` and the path of
  `site.baseUrl` by itself: below a path, `.htaccess` matches it, and the
  others, whose hosts serve `public/` behind a proxy that adds the path,
  redirect to it. A file or link of the same name in `static/` stops the
  build. The starter lists `"azureStaticWebApps"` instead of keeping
  `static/staticwebapp.config.json`. A website made with 1.0.0 keeps its
  file in `static/` and works as before; to let the build write it, delete
  the file and add `hosting: ["azureStaticWebApps"]`.

- **Starters**: `blyss init --starter <name|path>` copies a starter bundled
  with Blyss by its name, `lean` by default, or a directory of your own that
  has a `blyss.config.js`, such as a website with its own theme, without its
  `.git/`, `node_modules/`, `public/` and links. Without a `package.json`, it
  gets that of the lean starter. The library's `init` takes the same as
  `{ starter }`. The book explains how to adapt, replace or switch a theme.

- **Deploy workflows**: `blyss init` gives every new website two disabled
  workflows that build it with Node.js 24 or newer, as the book describes:
  one uploads `public/` to Azure Static Web Apps, with a preview
  environment for each same-repository pull request, built from its head
  commit (forks are skipped).
  Its build runs separately from deployment, which uploads only the static
  artifact without building Azure Functions; the other copies it over SSH with
  `rsync` to shared web hosting, and stops if `SRV_DEPLOY_PATH` is empty,
  as `rsync --delete` would then empty the root directory of the server.
  Their runs take turns, and a run deploys only while its commit is still
  the newest of `main` or of its open pull request, so that a run that
  starts late, or an older one that is re-run, can neither roll the website
  back nor recreate the preview of a closed pull request.
  They move from the repository's `.github/workflows/` into the starter's,
  and their comments list what to set before removing `.disabled` from a
  name.
- **Template of the lists**: `templates/list.html`, optional like
  `home.html` and `book.html`, renders the archive of the posts, the tag
  index and the pages of each tag; without it, they keep `page.html`. The
  starter's `list.html` puts the list directly into `<main>`, without an
  `<article>` around it, since a list is no article of its own. With
  `alignOther: "centerLeft"`, the heading of a list lies where that of any
  other page does, at the start of the text column. To give a website the
  template, copy the starter's `templates/list.html` and the rules of its
  `static/assets/css/main.css` on
  `:is(article, body[data-kind="list"] main) > header` and on
  `body[data-kind="list"][data-align="centerLeft"] main > header`.
- **Lists in JSON-LD**: the `CollectionPage` of the archive, of the tag
  index and of the page of each tag has an `ItemList` as its `mainEntity`,
  which lists the posts that the page shows, newest first and numbered
  across the pages of the list, or the tags in alphabetical order, each with
  its URL.
- **Players**: the starter has a video, an audio and a media player,
  `componentVideoPlayer`, `componentAudioPlayer` and `componentMediaPlayer`.
  Each plays the list of its block: files of the website or of others, HLS
  and DASH streams, through hls.js and dash.js from Jsdelivr, and, in the
  video and the media player, videos on Youtube and Vimeo once a visitor
  agrees to load their player. The media player shows images and texts too.
  `mode: modal` opens a player in an overlay, and `width` and `height` size
  it in the page or in the overlay. To use them in your website, copy the
  players' directories in `components/` with `components/_shared/media.js`
  and `components/shared/`, their texts in
  `_content/<language>/components/` and their settings in `blyss.config.js`,
  and give them media of your own or copy the demo's from
  `static/assets/media/demo/` and `static/assets/img/demo/components/`.
- **Shared browser files of components**: the build publishes
  `components/shared/` under `/components/shared/`, for the scripts and the
  stylesheets that several components share, as the players do.
- **Media in `blyss serve`**: the server sends audio, video, stream and
  Webvtt files with their content types, and answers a request for a range
  of a file with that range, so that a browser can seek in a video.

### Changes

- **Starter books**: the starter has a second book, the Demo Book in
  `_content/<language>/books/demo/`, so that its top bar shows the menu of
  the books, now titled by the new label `books` ("Books", "Bücher"). The
  Demo Book shows authors and users what Blyss can do: each aspect and each
  component has a doc of its own, with a live demonstration, its code, a
  short how-to and a link to the documentation, in seven chapters on
  writing, rich texts, components, agentic co-authoring, the look,
  languages and the reach of a website. Its images are in
  `static/assets/img/demo/`. Replace or delete the book in your website.
  Both books follow nearly the same order: in the Blyss book, "Agentic
  co-authoring" is a chapter of its own after "Authoring", at
  `/<language>/books/blyss/agentic-co-authoring/`, components come before
  templates and configuration, and "Markdown spice" starts with task lists,
  callouts and code.
- **Starter texts**: the starter's texts and the README follow the
  editorial rules of `AGENTS.md`: British spelling, brands without mixed
  case, such as Github and Myst, straight quotation marks, German pair or
  neutral forms in place of the masculine for everyone, abbreviations
  spelt out where first used, with the abbreviation in parentheses, and the terms of the Blyss book in italics
  where a doc first defines them.
- **Starter links**: the links of the top bar, of the footer, of the tag
  cloud and of the list pages, but the titles of the post cards, are no
  longer underlined; while hovered, they show their dotted underline barely,
  almost transparent, on the list pages a little more visibly.
- **Starter headings**: on pages, posts and list pages, a brush-like stroke
  tinted from yellow to blue like the frame bends from below the logo down to
  the first letter of the heading, behind it, fine at both ends. It shows only
  where the heading stands away from the logo, so neither with
  `alignOther: "left"` nor on a phone.
- **Tag cloud**: the tag index, `/<language>/tags/`, is a tag cloud across
  the whole width of the page: each tag keeps its post count and is the
  larger the more posts it has, by its `data-weight` from 1 to 9 on a
  logarithmic scale, which the starter's stylesheet turns into font sizes.
  The starter draws it as a ragged cloud, tinted from yellow to blue like the
  frame of the page, with its tags higher or lower, wider apart or slightly
  tilted. To give a website the cloud, copy the `.tag-cloud` rules of the starter's
  `static/assets/css/main.css` into its stylesheet.
- **Archive and tag pages**: each page of a list shows its posts as cards, with
  the date, the `description` as the teaser, the tags and a "Read more" link,
  and beside them an index of every post of the list, folded by year, with
  every year closed at first. The
  starter's `static/assets/js/post-stream.js` adds the cards of the older pages
  as one scrolls; the pager remains for readers without JavaScript. New
  labels: `readMore`, `allPosts`, `undated` and `loadingPosts`, English by
  default. To update a website, add the labels in each language, copy the
  script, add it to `templates/document.html` as the starter does, and copy
  the rules of `.post-card`, `.post-stream`, `.post-index` and `.post-list`
  from the starter's `static/assets/css/main.css`.
- **Banner**: at a terminal, `blyss init` and `blyss serve` (so also
  `npm start` and `npm run dev`) greet with BLYSS in large letters and the
  name and version of its npm package, in a frame, above their messages; a
  pipe or a log gets the messages alone.
- **Check**: `blyss check` warns of each `#` heading in the text of a page,
  a post or a doc, whose title the templates already show as its heading.
- **Starter**: a favicon, `static/assets/img/favicon.svg`, shows the
  mark of the placeholder logo in the browser's tab; `document.html` links it.
- **Starter**: in centered text, such as the home page, a code block is as
  wide as its code and centered, as a table is; its lines still start at the
  left. A code block in a component keeps its own layout.
- **Starter**: the text font is Fira Sans Condensed instead of Titillium
  Web. It sets text about as wide, and adds Greek, Cyrillic and Vietnamese
  to the Latin script of Titillium Web, so that the browser no longer takes
  their letters from another font. The text column is `75ch` instead of
  `70ch`, as its zeros are narrower, so that it stays as wide. The logo
  keeps its glyphs.
- **Starter**: the footer is flat, tinted like the overlay and reaches
  from frame to frame at the bottom of the page, also of a page shorter
  than the window. It starts on the left whatever `layout.alignHome` and
  `layout.alignOther` say, and is not sticky. Its last line lies behind the
  bar of the closed overlay, through which its links stay clickable, and
  the bar fades into the footer as the footer comes into view, leaving
  only its button. A short, flat `footer.md`, a single paragraph or
  sections of a `####` heading and one paragraph each, fills that line,
  so that the whole footer lies behind the bar. The footer leaves the frame visible.
- **Starter**: the about page invites authors, users and developers to
  contribute, and links the repository on GitHub with its mark.
- **Starter**: code is set in Fira Mono, also from Google Fonts, in place
  of the monospaced font of each system, so that it looks the same
  everywhere and matches Fira Sans Condensed. The system fonts remain its
  fallback.
- **Starter**: a post, "One apostrophe, six shells", tells of a day of work
  on Blyss with an AI agent, and of the quotes that a suggested command
  needs so that POSIX shells and PowerShell read it alike.
- **Renderer**: in the browser, code in nginx is highlighted too, beside
  the languages that highlight.js calls common.
- **Docs**: the README, the book and the starter's home page create a
  website with `npx @blooniverse/blyss@latest init`, so that `npx` fetches
  the newest release instead of running an older one that is installed in
  the current project or globally.
- **Agents**: `AGENTS.md` at the root of the repository replaces
  `.github/copilot-instructions.md`, so that every agent that reads it,
  Copilot included, gets the instructions for working on Blyss. It points
  to the starter's `AGENTS.md` for the content of a website. It says that
  Blyss trusts its authors, so that a review finding that needs input
  malformed on purpose is answered as won't-fix.
- **Compatibility of dependencies**: `AGENTS.md` requires an assessment of
  compatibility with each change to the version of a dependency in
  `package.json`: its release notes, the versions of Node.js that it
  supports, its own dependencies, its licence, the output of the starter
  and the tests. The pull request reports it, and its template asks for it.
- **Validation of Markdown**: a change only to Markdown needs Vale where the
  writing rules apply, `npm test` only if the build reads it, and a review
  by a code-review sub-agent only if it adds or changes commands or
  procedures. The pull request template says which checks a change needs.
- **Abbreviations in compact lists**: `AGENTS.md` lets a compact list, such
  as the features in the README, use abbreviations without spelling them
  out, so that its items stay short. Vale no longer checks the
  abbreviations in lists.
- **Release posts**: each version of Blyss gets a post in the starter, in
  every language, and the posts on all earlier versions stay; the first is
  on 1.0.0. `AGENTS.md` tells an agent how to write it from the version's
  section of this changelog, and the steps of a release in
  `cd-prod-publish-npm.yml` have it written before the release is published.
  The workflow publishes nothing while a language lacks the post on the
  version or has it as a draft.
- **Tests**: the tests of the starter expect a further page of its archive
  and of each tag for every `pagination.pageSize` of their posts, so that
  they hold as the starter's posts add up.
- **Workflows**: the starter's content check, the repository's tests and
  its npm publishing use v7 of `actions/checkout` and `actions/setup-node`,
  which run on Node.js 24: GitHub warns that v4 targets Node.js 20, which
  is deprecated.
- **Publishing to npm**: the one-time setup in `cd-prod-publish-npm.yml`
  follows the first release through the workflow step by step. npm lets a
  new trusted publisher expire unless its first publish succeeds within 2
  days: it is added when the GitHub release is the last step left, and
  tokens are disallowed once npmjs.com shows the version with provenance.
- **Release branches**: a branch `release/<version>`, such as
  `release/2.0.0`, holds what a version needs before its GitHub release:
  its `version`, its date in this changelog and its post. `AGENTS.md`, the
  pull request template and the steps of a release in
  `cd-prod-publish-npm.yml` name it.
- **Dependencies**: Blyss needs marked 18.4.2 and highlight.js 11.13.0, or
  a later release of the same major version, and Temml 0.14.1. They fix
  cases of Markdown, highlighted code and formulas, and highlight.js now
  colours the options of shell commands, such as `--lang`. Temml's
  stylesheet and font are unchanged, so websites keep their copies in
  `static/assets/temml/`.

### Fixes

- **Book navigation**: on wide screens, where the navigation of a book
  scrolls on its own beside the doc, each doc no longer opens it at its
  top. The starter's `static/assets/js/book-navigation.js` opens it where
  the doc before in the same book left it, and scrolls it only as far as
  needed to show the current doc. To update a website, copy the script into
  its `static/assets/js/` and add
  `<script src="/assets/js/book-navigation.js" defer></script>` to its
  `templates/book.html`.
- **Starter lines**: a thematic break, `---` in Markdown, has room above
  and below it in the starter's stylesheet, as a soft line in its palette,
  instead of touching the heading that follows it.
- **Output written into during a build**: a build no longer fails with
  `ENOTEMPTY` when another program adds a file to `public/` while the build
  deletes it, as Finder does with `.DS_Store` through the mount of a
  container under `blyss serve --watch --poll`. The build moves the previous
  output aside, to `.blyss.deleting/` beside it, before deleting it. A
  build that is interrupted meanwhile leaves it behind until the next one:
  add `.blyss.deleting/` to the `.gitignore` of an existing website.
  `blyss init --starter` does not copy it.
- **Comments in regions**: text between two HTML comments on one line, such
  as `<!-- a --> text <!-- b -->`, before the first card of
  `heroCards.md` or `overlayCards.md`, or in `hero.md` or `overlay.md`,
  stops the build instead of counting as a comment. A line of many
  comments followed by text no longer makes the build hang.
- **Missing translations**: for the home page, the page "not found" and the
  start page of a book, the `blyss new` command that `blyss check` suggests
  has `--slug index` or `--slug 404`, so that it creates `index.md` or
  `404.md` instead of a file named after the title.
- **Docs without a start page**: `blyss new doc` no longer creates a doc in a
  language that lacks the start page of its book, which `blyss check` and
  builds with drafts refused. It names the command that creates the start
  page, with the `translationKey` of the start page in another language.
- **Translation keys in commands**: the `blyss new` commands that
  `blyss check` and `blyss new` suggest put a `translationKey` that a shell
  would read otherwise in quotes that POSIX shells and PowerShell read alike,
  as in `--key "what's-new"`, so that they run as suggested.
- **Hello-world post**: the starter's post "Hello Blyss" names its own files
  and URLs, such as `_content/en/posts/000000-init-hello-world.md` at
  `/en/posts/000000-init-hello-world/`, instead of names that no file has.
- **Changelog**: the section of 0.9.1 no longer says that it was published
  on npm, where Blyss first appeared with 1.0.0, nor lists the directories
  that 1.0.0 renamed.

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
