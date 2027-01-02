# Working on Blyss as an agent

Blyss is a lean multilingual (bilingual by default) static site generator for Node.js 24 and newer: in essence, it is a Markdown transformer and a static-site server. This repository holds the engine, its tests and its CI. Its only website is the lean starter in `starters/lean/`, which `blyss init` copies and the tests build. For the content of a website, see [Websites: the content workflow](#websites-the-content-workflow).

## Where things are

| Path | Holds |
| --- | --- |
| `bin/blyss.js` | The CLI: `init`, `new`, `check`, `build` and `serve` |
| `src/index.js` | The library API, which `exports` in `package.json` names |
| `src/build/` | The build and `blyss check`: Markdown, front matter, templates, components, JSON-LD, the sitemap and the files of the hosts |
| `src/server/` | `blyss serve` and its `--watch` |
| `src/init/`, `src/new/` | `blyss init` and `blyss new` |
| `starters/lean/` | The bundled starter, a complete website; its book in `_content/<language>/books/blyss/` documents Blyss, and the one in `books/myst/` its way to Myst |
| `starters/lean/static/assets/img/blyss/`, `…/media/blyss/` | All images and media of the starter: those of a book in `books/<book>/`, of a page in `pages/` and of a post in `posts/<year of its date>/`; what several of them share lies in `blyss/` itself. The folders beside `blyss/` belong to the authors of websites |
| `starters/lean/widgets/blyss/` | All widgets of the starter, each in a directory of its name with its stylesheet. `sources/` holds what finished modules are made of; Blyss builds nothing there. What lies beside `blyss/` belongs to the authors of websites, as does `_shared/` for the helpers of their widgets: the starter puts only a `README.md` there |
| `test/` | The tests, run with `node:test` |
| `test/content/` | The texts of the website that the tests build, in place of those of the starter; `test/site.js` puts them there |
| `scripts/local-testing-package.sh` | A test of the packed npm package, as its users get it |
| `scripts/compare-markdown.sh` | Builds a website with marked and with the experimental myst-parser, and compares the output; `--test` takes the texts of `test/content/`, as the CI does |
| `scripts/compare-widgets.js` | Runs the widgets of `test/widgets/` in Blyss and in Myst with Chrome, and compares the results with `expected.js` there |
| `scripts/test-myst-theme.sh` | Tests the theme for Myst, `starters/lean/_authoring/desktop/myst-theme/`, with the website in `test/myst-theme/` and the real `mystmd` and Jupyter Book 2 |
| `scripts/pack-myst-theme.sh` | Packs the theme for Myst and its plugin for websites of Myst without Blyss |
| `scripts/lighthouse-model/` | The source of the 3D model in the Demo Book: a script for Blender, which builds and exports it |
| `scripts/showcase/` | The source of the starter's showcase illustration, with texts, and `outline.js`, which turns them into outlines |
| `scripts/hero-media/` | The source of the media of the starter's player "Blyss in under a minute": scenes in HTML, and `render.js`. This script renders them as videos and images with Chrome and ffmpeg |
| `blyss.config.js` | Only a preview of the starter: it builds `starters/lean/` into `public/` |
| `public/` | The output of the last build: never edit it, each build replaces it |

## Commands

```bash
npm ci          # install the three dependencies
npm run build   # build starters/lean/ into public/
npm run dev     # build with the drafts, serve on http://localhost:3000, rebuild and reload on each change
npm run test    # build, then run test/*.test.js
scripts/local-testing-package.sh [path/to/website]   # pack Blyss, then build websites with the package
```

## Principles

### Engine

- Keep the implementation small and understandable.
- Prefer built-in Node.js APIs.
- Do not introduce dependencies without a demonstrated requirement.
- Preserve compatibility with Node.js 24 and newer.
- Keep this repository engine-only: website content, static assets, templates and components belong in `starters/lean/`; the root `blyss.config.js` only previews the starter.
- Keep authored content, static assets, source code, templates, and generated output separate. There are only two exceptions: a component in `components/<name>/` keeps its template, stylesheet and script together (its texts stay in `_content/`). A widget in `widgets/` keeps its module and stylesheet together (its data stay in the Markdown).
- Keep every component configurable per instance: a block in the Markdown of a text gives a component a text and settings of its own. This takes no change to the component or to `blyss.config.js`.
- Trust the authors: their HTML passes through unsanitised. Code that reads it handles valid HTML and common mistakes; HTML malformed on purpose is out of scope.
- Treat `public/` as disposable generated output.

### Alignment with Myst

Blyss follows [Myst](https://mystmd.org/) and [Jupyter Book 2](https://jupyterbook.org/), which builds on it. Authors can thus carry their texts and knowledge from one to the other:

- Read how the two do it before you design syntax, a directive, a role, an option, a front-matter field or an extension point. The sources are the [guide of Myst](https://mystmd.org/guide), its [Javascript plugins](https://mystmd.org/guide/javascript-plugins) and [widgets](https://mystmd.org/guide/widgets), and the [plugins of Jupyter Book](https://jupyterbook.org/stable/plugins). Read also the [packages of mystmd](https://github.com/jupyter-book/mystmd/tree/main/packages) and the community's [myst-plugins](https://github.com/myst-contrib/myst-plugins). Before you extend `{anywidget}` or the widgets, read also the [docs](https://anywidget.dev/), the [specification](https://anywidget.dev/en/afm/) and the [source](https://github.com/manzt/anywidget) of anywidget. Where the docs and the source differ, the source counts.
- Take their names, options and behaviour. Give Blyss a form of its own only where they have none, or where a limit below rules theirs out.
- Move existing syntax of Blyss that differs to theirs, even if that breaks websites: one subject per pull request, never as a side effect of another change. Move the starter, its docs and the tests along. Its entry under `### Breaking changes` gives the steps to update.
- Keep to these limits: Myst is a source of ideas and syntax, not a dependency. The other principles here take precedence, such as those on a small engine, dependencies, languages, URLs and static output. Skip what serves only notebooks, kernels or print, unless the maintainer asks for it.
- Warn of an option that Myst knows but Blyss does not use, and stop the build at an unknown one.
- Document each deliberate difference from Myst with its reason, in the starter's book where authors meet it.
- Keep the starter's book on Myst, `starters/lean/_content/en/books/myst/` and `de/books/myst/`, true in both languages alike:
  - **A pull request** that changes what Blyss reads of Myst or how far a text carries over updates the book itself. It changes the status in `specs.md` and moves the step in `roadmap.md` from "What comes next" to "What is done" (with its version and pull request). Where they are concerned, it also updates `to-myst-and-back.md` and `differences.md`. Try what the book says about Myst with the real `mystmd`. `test/myst-book.test.js` fails if the tables of directives, roles and fields do not match Blyss.
  - **An issue** that plans, changes or drops a part of Myst gets its line in `roadmap.md` and its status in `specs.md`. This happens in the pull request that works on the issue. If none is due, it takes a small one of its own; whoever writes the issue opens it or proposes it to the maintainer.
  - **The status**: such a change sets the date after "Status" in `index.md`, `specs.md` and `roadmap.md` to its own.
  - **Before a release**, compare the roadmap with the issues (`gh issue list --state all --search "myst in:title,body"`). Compare it also with the merged pull requests since the last version.

### Languages

- Preserve English and German language support.
- Keep the engine open to any number of languages: take the languages, their order and the default from `blyss.config.js`; never hard-code language keys.
- Preserve clean localised URLs.
- Preserve translation relationships through `translationKey`.

### Output and server

- Preserve Schema.org JSON-LD using `@graph`.
- Do not generate `public/index.html`.
- The server must redirect `/` to the configured default language with HTTP 302.
- Prevent filesystem access outside `public/`.

### Init and the starter

- `blyss init` must never overwrite or delete files that existed before it ran.
- Keep the starter in `starters/lean/` buildable and free of unreplaced tokens.

## Code

- Follow the style of the surrounding code: ES modules, `node:…` for built-in modules, double quotes and semicolons. No linter or formatter runs.
- Comment only what the code does not say itself, such as a reason or a limit of a platform.
- Throw `BlyssError` from `src/errors.js` for an error that the user can fix: the CLI prints only its message. `BlyssErrors` reports several at once, as a build does for every broken file.
- `src/errors.js` and `src/build/{citations,dates,directives,front-matter,html,markdown,settings}.js` run in the browser too: `src/build/browser.js` publishes them. They import other modules only by a relative path, never `node:…` or a package; `markdown.js` reaches the packages through `./libraries.js`. In these files, `test/live-demo.test.js` takes a line for an import if it starts with `import` or `export` and ends in a quoted string. Write such a string as a template literal.
- Skip the files of the operating system (such as `.DS_Store`) in all code that lists, copies, publishes or watches the files of a website. Use `isSystemFile` from `src/build/paths.js`.
- `src/index.js` is the public API: removing or renaming one of its exports is a breaking change.

## Validation

For every code change (apart from small edits, for instance an SVG file revision or a README update):

1. Run `node --check` on all Javascript files, including the browser scripts of `starters/lean/`: `git ls-files -z --cached --others --exclude-standard '*.js' | xargs -0 -n1 node --check` (`--others` adds the new files that git does not track yet).

2. Run `npm run test`. It builds `starters/lean/` into `public/`, then runs its tests. They check the JSON-LD and its `@graph`, the English and German routes, the root 302 redirect and the 404 of a missing route. They also check the order of recent posts by `date` and that no template placeholders remain. `public/sitemap.xml` has to list every page but the 404 pages.

3. Run it as a user other than root: as root, the tests that need an unreadable file skip. In a container that runs as root: `npm run build && setpriv --reuid=nobody --regid=nogroup --clear-groups node --test test/*.test.js`.

4. Before pushing a non-trivial change, have a code-review sub-agent (where available) review the diff, and fix what it finds. Test a generated file that another program reads, such as `.htaccess`, against that program, for instance in Docker.

A change only to Markdown needs only these checks:

- Vale, for the texts that [Writing](#writing) covers.
- Steps 2 and 3 if the build reads the Markdown, as it reads `starters/lean/_content/`.
- Step 4 if the change adds or changes commands or procedures, such as the assessment under [Dependencies](#dependencies). Review it again only if a fix rewrites one.

A change to one of these guarantees comes with a test that checks it, rather than a step here. A change to the starter's texts must never break a test, unless the texts themselves are broken:

- A test that needs texts takes them from `test/content/` or writes its own. After `blyss init`, `useTestContent` from `test/site.js` puts them in place of the starter's.
- `books/demo/syntax.md` in `test/content/` holds the Markdown that Blyss reads, in both languages, so that the CI compares its two readers. Add new syntax there; a test looks for each directive and role.
- A new component of the starter needs a block in a text of `test/content/`, in both languages. If it has a text of its own, add that to `components/` there too. A test names the components that no page of the test website shows. It finds each by the element of its name, such as `<component-slider>`.
- A test of the starter itself checks only what holds for any texts, such as its JSON-LD. It expects no wording, no component, no widget and no number of them.
- `test/myst-book.test.js` is the exception: it compares what the book on Myst states with what Blyss reads. The wording and the order of the tables are free. Only the first two rows of the table of statuses keep their place, as they stand for what Blyss reads. A book without these tables fails nothing.

CI tests the newest Node.js 24 and 26. To test the oldest supported version: `N=$(npx -y node@24.0.0 -p process.execPath); "$N" bin/blyss.js build && "$N" --test test/*.test.js`.

Before a release, run `scripts/compare-markdown.sh` without `--test`: the texts of the starter can show a difference between the two readers that the CI does not. Add such a case to `books/demo/syntax.md`.

Run `node scripts/compare-widgets.js` before a release and after a change to `componentAnywidget.js`, `test/widgets/` or the version of `mystmd` in the script. It needs Chrome and the internet. If Myst has changed, correct `test/widgets/expected.js`. Correct with it "What a widget can rely on" in the starter's book and the rows on widgets in the book on Myst, in both languages.

## Dependencies

Blyss depends on marked, Temml and highlight.js – none of which has dependencies of its own, as `README.md` and the starter promise. The experimental option `markdown: "myst"` needs myst-parser and markdown-it-dollarmath. These two are optional peer dependencies, pinned to exact versions and installed here as development dependencies: npm leaves them out of a website that does not install them. The same goes for esbuild, which makes the modules of widgets from their sources. Assess it in a browser with the websites of "Widgets with packages and React" in the starter's book, as no test here holds React. A change to the version of a dependency in `package.json` requires an assessment of its compatibility with Blyss. The pull request reports it:

- **Release notes**: read those of every version after the current one, up to and including the new one. Name each change that concerns Blyss; breaking changes and deprecations come first.
- **Node.js**: the `engines` of the new version allow Node.js 24.0.0 and every later version.
- **Dependencies of its own**: `npm ls --all --omit=dev` lists the three and nothing below them.
- **Licence**: it stays compatible with the GNU General Public License v3.0 of Blyss; `src/build/browser.js` publishes it beside the library's copy for the browser.
- **Output**: build the starter with the current versions in a worktree outside the repository; its build then cannot use the repository's `node_modules/`. Run `git worktree add --detach ../blyss-main origin/main`, then `npm ci && npm run build` in it. Build the starter with the new versions in the repository. Compare the two with `diff -r -x libraries ../blyss-main/public public`. This leaves out the copies of the libraries for the browser, as they always differ. Explain each remaining difference, then remove the worktree: `git worktree remove ../blyss-main`.
- **Tests**: run them as under [Validation](#validation), also on Node.js 24.0.0. Run `npm audit --omit=dev` too, which audits what a website installs. `npm audit` adds the advisories of the optional peer dependencies; they concern only websites that install these.
- **Temml**: it stays pinned to an exact version, as the starter ships its stylesheet and font. Copy `Temml-Local.css` and `Temml.woff2` from `node_modules/temml/dist/`, and `node_modules/temml/LICENSE` as `LICENSE.txt`, into `starters/lean/static/assets/temml/`. If one of them changes, the changelog tells websites to replace their copies.
- **Preact**: it is no dependency, but the starter's widget `starters/lean/widgets/blyss/packing-list/packing-list.mjs` holds a copy. The source of the widget is `starters/lean/widgets/blyss/sources/packing-list.jsx`. For a new version or after a change to the source, run the commands in that file in a new website. Then copy the finished module back. The version stands in the source and in the docs of the widget, in both languages.
- **Changelog and docs**: the entry in `CHANGELOG.md` says what users notice and whether websites need to act. Update each doc that names the version in both languages, such as "Developing Blyss" in the starter's book.

## Docs and changelog

- Document a change that users notice in the starter's book, in both languages alike (`starters/lean/_content/en/books/blyss/` and `de/books/blyss/`). Document it also in `README.md` where that covers the subject.
- Keep the dates of the docs in the starter's books, in each language whose text you add or change:
  - **A new doc** gets the day of its addition as its `date`. It also gets the `authors` of the other docs: a group with `name: Blooniverse`, `by: organization`, `url: https://blooniverse.com` and `github: Blooniverse`.
  - **A changed doc** keeps its `date` and gets the day of the change as its `dateModified`, below `date`. It needs none while its `date` is still to come, or if readers do not see the change (such as a new `order` alone).
  - **A doc that shows its own front matter, byline or JSON-LD** as an example, such as `search-engines-and-ai.md` in the demo book, gets the new date there too.
- Keep the two Marktext themes in `starters/lean/_authoring/desktop/marktext-theme/` in line with the starter's `static/assets/css/main.css`. They repeat the look of the texts for [Marktext](https://marktext.me/docs/export-themes): `blyss.css` for its exports and `blyss-editor.css` for its window:
  - **Update them** in the same pull request as a medium or large change to that look. Examples are a new palette, other fonts or restyled headings. The same goes for a change to the architecture of the stylesheet, such as renamed custom properties or a split into several files.
  - **Leave them** for small corrections. Leave them also for what Marktext does not show (such as the top bar, the overlay or the components).
  - **Before a release**, compare the themes with `main.css`: small corrections can add up.
  - **Test them** in Marktext: export a text as HTML and as PDF with the theme "Blyss". Paste `blyss-editor.css` into the field "Custom CSS" of the preferences.
- Keep the theme for Myst in `starters/lean/_authoring/desktop/myst-theme/` in line with the starter. It holds copies of `main.css`, of scripts, of components and of labels. Change the originals, then run `node starters/lean/_authoring/desktop/myst-theme/scripts/sync.js`; `test/myst-theme.test.js` fails until then. After a change to the theme itself or to the version of `mystmd`, run `scripts/test-myst-theme.sh`. Nobody has to add the theme to a release: `cd-prod-publish-npm.yml` attaches it to each one, as `blyss-myst-theme.zip` and `blyss-myst-plugin.mjs`. Keep these two names, as websites link them.
- Add an entry to `CHANGELOG.md`, in the section of the unreleased version: `- **Topic**: what changed`. It goes under `### Breaking changes`, `### New features`, `### Changes` or `### Fixes`; these headings keep this order, so add a missing one in its place.
- Leave `version` in `package.json`, the date of a version in `CHANGELOG.md` and the releases to the maintainer: `cd-prod-publish-npm.yml` publishes a Github release to npm.

## Writing

These rules apply to the texts of `README.md`, `AGENTS.md` and the starter, `starters/lean/`; `CHANGELOG.md` keeps its past entries as they were written. Where they say nothing, follow the [Google developer documentation style guide](https://developers.google.com/style); for German, follow the [Microsoft German style guide](https://learn.microsoft.com/globalization/reference/microsoft-style-guides).

- Write English in British spelling, with -ise: colour, licence as the noun, organise.
- Write no word in mixed case, brands included: "Github", "Powershell", "Javascript". Only a technical or scientific term whose meaning depends on its case keeps it, such as `translationKey`, pH or mRNA. "ReStructuredText" keeps it too, with a capital R: readers could otherwise take the name for plain words.
- Write tags in lower case in every language, such as `tags: [blyss, ai, lessons learned]`.
- Keep an official spelling where changing it could create ambiguity, a factual error or technical confusion. This concerns commands, file names and identifiers, for example.
- Set a technical or scientific term in italics where a text first defines it, and nowhere else. Brands and names stay upright; code stays in backticks.
- Name each concept by one term in each language (such as doc and Dokument). Keep the pairs in `starters/lean/_authoring/glossary.md`.
- Use straight quotation marks in both languages: "…" for a quotation, '…' only within one, and ' as the apostrophe.
- In German, address all readers with pair forms (such as Leserinnen und Leser) or neutral ones (such as Besuchende). Use no gender star, colon or capital I.
- Write English headings in sentence case.
- Never translate code: commands, options, keys, paths and identifiers stay as they are; translate only the texts of examples.
- Let a link's text name its target, never "here" or "hier", and link a page in its own language.
- Spell out an abbreviation where a text first uses it, followed by the abbreviation in parentheses: "Azure Static Web Apps (Azure SWA)". Later mentions use the abbreviation. It needs neither if every reader knows it, such as HTML or URL. The same goes for a compact list whose items each sum up a subject in a few words, such as the features in `README.md`: "AIO & SEO: Semantic RDF graph as JSON-LD".
- Keep punctuation simple: write "eg" and "ie" without full stops and without a comma after them, never `e.g.` or `i.e.,`.
- Keep sentences short in both languages: aim for 20 words at most. This applies to regular prose and, as far as feasible, to technical and scientific prose.
  - Up to about 25 words are fine if the sentence reads better whole. A longer one is a rare, deliberate exception. Vale suggests a change from 26 words on.
  - A colon that a full stop could replace ends a sentence for this count: each side counts separately. Use only one such colon per sentence.
  - Keep the colon before a list or an explanation; don't start a new sentence with "This is" or "Das sind" instead.
  - Keep a semicolon between two clauses that belong together, such as a rule and its constraint, condition or exception.
  - Attach a short afterthought with an en dash, at most one per sentence: "Blyss depends on three packages – none of which has dependencies of its own". A pair of dashes around an insertion counts as one.
  - Avoid runs of short sentences, and don't start an English sentence with "So". In German, "So" is fine.
  - Keep the meaning when you split a sentence. Add no emphasis, leave no unclear "it" or "them", and let nothing sound like a fault.
- Try to avoid several commas in one sentence, except in a short list. Use parentheses, a semicolon, an en dash or a new sentence instead:
  - **Before**: "Today is a wonderful day, and I am going to do this and that, but without a hat, and that's how I like it!"
  - **After**: "Today is a wonderful day, and I am going to do this and that; but without a hat – and that's how I like it!"
  - This applies to both languages: varied punctuation shows the parts of a sentence at a glance. Use it in moderation. In German, keep the commas that the grammar requires.
- Check a text with [Vale](https://vale.sh/): `vale sync` once, then `vale README.md AGENTS.md starters/lean`. `.vale.ini` and the style in `.github/styles/Blyss/` check most of these rules; `ci-dev-lint-prose.yml` annotates the lines that a pull request adds. Check yourself what Vale cannot:
  - It cannot judge a term or a gender form without a star. Nor can it judge a translated piece of code or a link into the other language.
  - It checks that a paragraph spells out an abbreviation but not that it does so before the first use. It skips the abbreviations in lists.
  - It counts the words of a sentence, up to a colon and from there on. It does not notice choppy runs, a second colon or dash, or a changed meaning.
  - It suggests fewer commas only where five or more words stand between two of them. It does not know which commas German grammar requires. A suggestion may stay if the sentence reads best as it is.
  - It skips the texts inside a fenced directive such as `{contribution}`, in the settings of a component and in `blyss.config.js`.

## Release posts

Each version of Blyss gets a post in the starter. The posts on all versions stay in `_content/`: `blyss init` copies them into every new website. The maintainer asks for the post on a version, as the steps of a release in `cd-prod-publish-npm.yml` say. Then:

- Work on the version's release branch, `release/<version>`; its `CHANGELOG.md` holds the version's section and date. Check it out, or create it from `main` if it doesn't exist yet.
- Take the post's content from the version's section of `CHANGELOG.md` and the docs that it concerns, nothing else. Open with what the version brings its users. Then explain each breaking change with the steps to update, and sum up the rest. Link those docs in the starter's book, `CHANGELOG.md` on Github and the release, `https://github.com/Blooniverse/Blyss/releases/tag/v<version>`.
- Write it in each language of the starter. Each text is for its own readers, as `starters/lean/_authoring/style-guide.md` asks. Give it a title that names the version and what it brings most. In every language, the slug is `blyss-release-v<version>` with hyphens for the dots. Run `node bin/blyss.js new post --slug blyss-release-v1-0-1 "<title>"`, and add `--lang <language> --key <its translationKey>` for each further language. Then remove `draft: true`, so that the post ships with the version. `cd-prod-publish-npm.yml` publishes nothing while a language lacks the post or has it as a draft.
- Date it with the date of the version in `CHANGELOG.md`, or today while the version has none. The date stands in `date` and at the start of its file names and its `translationKey`. `blyss new` dates it today: if the version's date differs, change all three in every language.
- Keep the posts on the versions before, `*-blyss-release-v*.md`, in every language: never remove one.
- Run `node bin/blyss.js check --json` and `npm run test`. Then commit the post to the release branch, and open a pull request for that branch if it has none.

## Pull requests and CI

- Name a branch after its kind: `feat/…`, `fix/…`, `docs/…`, `test/…` or `release/…`. A release branch, such as `release/2.0.0`, holds what a version needs before its Github release: its `version` in `package.json`, its date in `CHANGELOG.md` and its post. The title of a pull request says what it does, such as "Add blyss init --starter and document own themes".
- `ci-dev-build-test.yml` runs `npm ci`, the build and `npm run test` on Node.js 24.x and 26.x. `main` takes changes only through pull requests. Their checks `build (24.x)` and `build (26.x)` have to pass on a branch that is up to date with `main`.
- Never add `paths` or `paths-ignore` to its `pull_request` trigger. Never end a pull request with a `[skip ci]` commit either. In both cases, the required checks would stay pending and block the merge.
- Name a workflow `<ci|cd>-<env>-<action>-<target>.yml`. The badge in `README.md` reads the push runs of `ci-dev-build-test.yml`: renaming the workflow or removing its push trigger needs the badge changed.
- Copilot reviews every push to a pull request that is not a draft. Address or answer its comments before calling a pull request ready. Fix a bug that real content can meet, a broken guarantee or a regression. Answer a finding that needs input malformed on purpose as won't-fix, with the reason. Ask the maintainer before a fix that grows the change well beyond its purpose.
- Give a pull request with commits by Github Copilot the label `copilot`. Copilot opens its pull requests under the maintainer's account, so the list of pull requests shows only the label.
- Name yourself at the top of each text that you post on Github under a person's account, such as through `gh`. One line in italics, set as a quotation, gives the product, the model, where you run and your session (if there is one): ``> *GH Copilot (Claude Opus 5.6), CLI – via session `bd-...-f27a03103bfc`*``. There, "CLI" stands for the command-line interface and "CA" for the cloud agent. Shorten the ID of the session to its first two characters and its last group; never post the full ID or a link to the session. The line opens the description of a pull request or an issue, a comment, a reply and the summary of a review. A reply in the thread of an inline comment needs it too. Give each review that you submit a summary, if only the line. When you edit a text, keep the line of its original author, if it has one. Add yours directly below, unless it is there already: ``> *[Edit] GH Copilot (Claude Opus 5.6), CA: changes following #153 & #161 – via session `bd-...-f27a03103bfc`*``. Keep at most 1 such line; a 2nd replaces the older one. Readers can then tell your texts from the maintainer's, and the maintainer knows which session to ask about them.
- Review summaries: Keep concise; however, keep legibility for humans (in difficult cases: add a short eli5 explanation and/or a comparison table or the like).
- PR bodies: Keep concise; but keep legibility for humans for all non-trivial PRs (ie add a short eli5 explanation with the heading "Eli5 (Humans)" below the body's main explanation and, where appliccable and suitable, add a comparison table).

## Chat sessions

- Put results into the closing message of a task (including small and dynamically occuring tasks), complete and in plain words. The chat can collapse earlier messages, so a result that stands only there gets lost.
- Name in it what the maintainer has to do or decide, and what stays open.
- Stay active while a long command runs, such as the full validation: wait for its result before you end your turn. A cloud container can stop while the session is idle, which kills the command without an error. If a result is missing, check `uptime` first: after a restart, run only the missing steps again.
- Be aware that your pop-up questionaires might get answered wrong or not at all if the user is currently typing in data. Make sure that after the end of such a questionaire you present the made decisions in a non-collapsible closing message in tabular form; if the questionaire is long, present the progressing decision-table in between.

## Websites: the content workflow

`starters/lean/AGENTS.md` is the content workflow that `blyss init` gives every new website, beside `_authoring/` and the book's doc "Agentic co-authoring". Update it with each change to a command, a front-matter field, a directive or the report of `blyss check`.

It is written for the agents of a website. In this repository:

- Write the starter's content directly, as its maintainer. Its rules on `{contribution}` turns and `draft: true` apply to the websites, not to this work.
- Run its commands from the root of the repository, whose `blyss.config.js` points them at the starter. Use `node bin/blyss.js` in place of `npx blyss`, for instance `node bin/blyss.js check --json`. `npm run dev` stays the same. In `starters/lean/`, no Blyss is installed: `npx blyss` there fetches an unrelated npm package named `blyss`.
