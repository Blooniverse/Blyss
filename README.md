# BLYSS SSG
## ↪︎ Small source. Big expression.
[![Last commit on main](https://img.shields.io/github/last-commit/Blooniverse/Blyss/main)](https://github.com/Blooniverse/Blyss/commits/main/)
[![Build & test](https://github.com/Blooniverse/Blyss/actions/workflows/ci-dev-build-test.yml/badge.svg?branch=main&event=push)](https://github.com/Blooniverse/Blyss/actions/workflows/ci-dev-build-test.yml)
[![Codeql](https://github.com/Blooniverse/Blyss/actions/workflows/github-code-scanning/codeql/badge.svg?branch=main)](https://github.com/Blooniverse/Blyss/actions/workflows/github-code-scanning/codeql)
[![npm](https://img.shields.io/npm/v/blyss-ssg)](https://www.npmjs.com/package/blyss-ssg)

**Write in Markdown. Add interactive components & widgets — without mixing code into content.**

Blyss builds multilingual static sites from composable, MyST-oriented Markdown++. Most authors can stay entirely in Markdown. When you need custom behavior, embed JS/MJS-widgets or even JSX/TS-widgets – all via `{anywidget}` directive; optional `esbuild` bundles JSX at build time. On top, Blyss provides native MD-components! **Clear separation | No MDX.**

Build and preview locally, then publish the static site:
The Blyss SSG (static site generator) ships with a versatile and dependency-free Node.js server!

### Terms
- *Markdown++*: A superset of CommonMark — strongly MyST oriented (for scientific and technical publishing)!
- *Lean*: A few lines of Javascript only on a regular webpage! No framework ~~browser-overload & attack surface~~!
- *Local-first*: You [can] build and preview your website on your local computer first – in realtime!

### Outline
**↪︎ Scientific writing & data visualisation**
<br>
Rich texts, charts & diagrams, LaTeX maths, MyST directives, MyST roles, automatic references and more.

**↪︎ Creative story telling**
<br>Multimedia player for visual and textual storytelling: text, graphics & videos all in one playlist.

![Blyss illustrative overview: local Markdown becomes charts, diagrams and mathematical notation.](starters/lean/static/assets/img/blyss/blyss-showcase-github.svg)


## Features
**Markdown++**: Ready for AI and for knowledge management systems.
- **Data visualisation**: Extensive charting — via [Flowchart.js](https://flowchart.js.org/), [Mermaid](https://mermaid.js.org/), even [Vega-Lite](https://vega.github.io/vega-lite/).
- **Formulae**: LaTeX in Markdown to MathML in HTML — via [Temml.org](https://temml.org/).
- **Code highlighting**: Supports nearly 200 languages — via [Highlight.js](https://highlightjs.org/).
- **Callouts, figures**: Admonitions, images, figures (as [Myst](https://mystmd.org/guide) directives), plus Github alerts.
- **Grid & cards**: Layout grids and cards – as [Myst](https://mystmd.org/guide) directives.
- **Task lists**: `- [x]` and `- [ ]` as checkboxes.
- **Inline text roles**: `{abbr}`, `{kbd}`, `{sub}`, `{sup}`, `{del}`, `{strike}`, `{u}` & `{sc}` – as in [Myst](https://mystmd.org/guide).
- **Citations**: `` {cite}`key` `` – as in [Myst](https://mystmd.org/guide), with the sources from `.bib` files listed below the text.
- **Labels, numbers & references**: Numbered figures & formulae, plus refs that fill in their own text.
- **Footnotes**: `[^footnote]`

**Components & widgets**: native and not-native.
- **Components**: Native Markdown components as plug-ins – engine-decoupled & transferable between websites.
    - **Multimedia player**: Video, audio, graphics & texts in 1 playlist — local & remote files, streams, Youtube.
    - **Gallery**: Interactive image gallery – fully controllable via keyboard and touchscreen.
- **Widgets**: Interactive Javascript modules, as in [Myst](https://mystmd.org/guide/widgets) and Jupyter Book 2 — via [anywidget](https://anywidget.dev/) ([supported part](starters/lean/_content/en/books/blyss/components/index.md#what-a-widget-can-rely-on)); optionally in JSX & Typescript.

**Authoring with 3 content types**: doc, page, post.
- `draft: true` in Frontmatter.
- **Books**: Any number of books in `_content/<language>/books/`, each with its own navigation.
- **AI co-authoring**: Human and agent turns as attributed, dated `{contribution}` blocks.
  - `AGENTS.md` and `_authoring/` in the starter.
- **Multilingual**: EN/DE are defaults — they can be extended.
- **Themeable**: Own templates, styles and native MD-components; a lean starter included — see [your own theme](starters/lean/_content/en/books/blyss/templates.md#your-own-theme).
- **AIO & SEO**: Semantic RDF graph as JSON-LD, plus a classic sitemap.xml.
- **Search**: In the browser, without a service; forgives typos.
- **RSS feeds**: RSS XML feeds of the posts of each language and of the docs of each book.
- **AI agents**: The Markdown of each page at its own URL, listed in `/llms.txt`, and one RDF graph per language.
- [ In-browser content editing via: [Decap CMS](https://decapcms.org/) or [Tina](https://tina.io/). ]

> [!IMPORTANT]
> - **Local-first**: Full control for devs & authors. Ideal for Git-based workflows.
> - **Cybersecurity**:
>     - 0 (ZERO) dependencies in the Node.js server!
>     - 3 (THREE) dependencies in the build engine: `highlight.js`, `marked`, `temml` (nor any further dependencies)!
>     - Optional and experimental: `myst-parser` (with dependencies of its own) reads the Markdown in place of `marked`. See [Reading with myst-parser](starters/lean/_content/en/books/blyss/markdown-and-more.md#reading-with-myst-parser).
>     - Optional: `esbuild` builds widgets from JSX, Typescript & npm packages, only if a website installs it – see [Widgets with packages and React](starters/lean/_content/en/books/blyss/components/widgets-with-packages.md).
- **Configurable**: Via blyss.config.js and component Markdown.
- **Library API**: `import { build, check, createContent } from "blyss-ssg"`.
- **Server**: Live preview & checks: 
    - Rebuild and reload on changes – automatically.
    - Content checks including drafts – with JSON reports for agents and scripts.

## Workflow: simple & local
```text
Authoring (local)
  ▼
Blyss SSG (local)
  ▼
Static website (local)
  ▼
Publishing (optional)
```


## Workflow: Git & automation
```text
Authoring
  ▼
Git Client (CLI, GUI, CMS)
  ▼
Git Repository
  ├────────────────┐
  ▼                │
Blyss SSG          │
  ▼                │
Website            │
                   ▼
            Automation Platform
        (Activepieces, Windmill, N8n)
```


## Quick start (from scratch)
Requirements: Node.js 24 or newer and npm.
```bash
npx blyss-ssg init my-site                   # copy the bundled starter into my-site/
cd my-site
npm install                                  # install Blyss into the new website
npm run build                                # generate public/
npm run start                                # serve public/ on localhost:3000
```

### What each step does

Think of a kitchen:

![A crate of ingredients for init, an oven for npm install, and a web page on a plate for npm run build](starters/lean/static/assets/img/blyss/books/blyss/first-steps.svg)

| Step | Gives you | What you can do then |
| --- | --- | --- |
| 1. `npx blyss-ssg init my-site` | the ingredients: a folder with your files | write and change everything, but not see it yet |
| 2. `npm install` in that folder | the oven: the program Blyss | build, check and preview the website |
| 3. `npm run build` | the meal: the finished website in `public/` | look at it with `npm run start`, and publish it |
| Only if needed: [esbuild](starters/lean/_content/en/books/blyss/components/widgets-with-packages.md) | an extra appliance | use widgets in JSX or Typescript, or with packages such as React |

- **How often**: step 1 once for each website; step 2 once for each copy of it; step 3 after each change. `npm run dev` repeats step 3 by itself while you write.
- **What you can change**: everything in the folder – texts, images, design, settings, components and widgets. A component of your own and a widget in plain Javascript need nothing further. Only `node_modules/`, which holds Blyss, and `public/` are not for editing.
- **What visitors need**: a browser, nothing else.

See also the [common misunderstandings](starters/lean/_content/en/books/blyss/installation.md#common-misunderstandings).

`npx` fetches the newest release, unless Blyss is installed in the current project or globally. In that case, it runs the installed version; `npx blyss-ssg@latest` fetches the newest. The new website depends on the version that created it, as `^1.2.3` in its `package.json`.


## Installation

A new website is best started with `blyss init` (see above).

Don't fork or clone this repository to build a website! It holds the engine, its tests and its CI – with the *starter* only as an example.

To add Blyss to an existing website instead, that website must already contain the files of a blyssful website (`blyss init`). Next to its `package.json`, it has:

- `blyss.config.js`, the settings – incl. the web host's configuration, eg Azure SWA;
- `_content/`, the pages, posts, docs and texts;
- `templates/` and `components/`, the layout;
- `widgets/`, the modules of widgets, if it has some;
- `static/`, the images, stylesheets and other files copied unchanged.

The command below adds none of these: it is the oven without any ingredients. It only installs the Blyss engine into `node_modules/` and lists it under `dependencies` in `package.json`:

```bash
npm install blyss-ssg
```

Then add the scripts `"build": "blyss build"` and `"start": "blyss serve"` to `package.json` by hand, so that `npm run build` and `npm run start` work.

> [!WARNING]
> Run the commands either through `npm run` or `npx blyss` **inside** a website that has Blyss installed. Elsewhere, `npx blyss` runs `blyss`, an unrelated npm package; the package's name, `npx blyss-ssg`, always runs Blyss.


## Commands

These are examples, not a sequence to run. After creating and installing a website as in Quick start, run the `npx blyss` commands from its root:

```bash
npx blyss-ssg init my-site                  # copy the starter
npx blyss-ssg init --starter ./site my-site # copy a website of your own
npx blyss new post --lang en "A title"      # create a draft page, post or doc
npx blyss check                             # check content, incl. drafts; also: npm run check
npx blyss check --json                      # report results as JSON
npx blyss build                             # generate public/; also: npm run build
npx blyss build --drafts                    # include drafts; also: npm run build:drafts
npx blyss serve                             # serve public/; also: npm run start
npx blyss serve --watch                     # rebuild and reload on changes
npx blyss serve --watch --drafts            # include drafts; also: npm run dev
npx blyss serve --watch --poll              # poll for changes, as in a container on macOS
npx blyss --help                            # list commands
npx blyss --version                         # show the Blyss version
```

The `npm` scripts shown are included in the starter.
- For `new`, use `page`, `post` or `doc`; `--book`, `--lang`, `--slug` and `--key` customise the draft.
- With `serve`, `--drafts` and `--poll` require `--watch`. `BLYSS_POLL=1` turns polling on as well. A container on Macos or Windows needs it: no watcher in it is told of the changes that the host makes to the files.
- See [installation and commands](starters/lean/_content/en/books/blyss/installation.md) for details.


## Development (contributors)

Working on Blyss itself requires Node.js 24 or newer.

```bash
git clone https://github.com/Blooniverse/Blyss.git
cd Blyss
npm clean-install
npm run build   # render starters/lean/ into public/
npm run start   # preview public/ locally at http://localhost:3000 - via `blyss serve`
```

- Run `npm run test` to rebuild the starter and execute the test suite.
- Run the Bash script `scripts/local-testing-package.sh [path/to/website]` to pack Blyss and 
    1) *Test A*: Build a temporary website with that package – as users get it.
    2) *Test B (opt)*: Build a copy of an existing website with that package.
- Treat `public/` as generated output; make changes in the source or starter.
- Working with an AI agent: [`AGENTS.md`](AGENTS.md) tells it how to work on Blyss. [The starter's](starters/lean/AGENTS.md) tells it how to work on the content of a website.


## Documentation

- [The Myst Compass](starters/lean/_content/en/books/myst/index.md) ([Deutsch](starters/lean/_content/de/books/myst/index.md)): why and how Blyss follows Myst & Jupyter Book, with roadmap & tables.
- [Documentation book](starters/lean/_content/en/books/blyss/index.md) ([Deutsch](starters/lean/_content/de/books/blyss/index.md)): setup, authoring & deployment.
> [!TIP]
> In a built starter, visit `/en/books/blyss/` or `/de/books/blyss/`.


## Security

Please report a vulnerability in private, never in a public issue: the [security policy](SECURITY.md) says how. It also says what Blyss trusts and what counts as a vulnerability.


---


## Acknowledgements

The widgets of Blyss follow the specification of [anywidget](https://anywidget.dev/) ([source](https://github.com/manzt/anywidget)). If you use them in scientific work, please consider citing its paper:

```bibtex
@article{manz2024anywidget,
  title = {anywidget: reusable widgets for interactive analysis and visualization in computational notebooks},
  volume = {9},
  url = {https://doi.org/10.21105/joss.06939},
  doi = {10.21105/joss.06939},
  number = {102},
  journal = {Journal of Open Source Software},
  author = {Manz, Trevor and Abdennur, Nezar and Gehlenborg, Nils},
  year = {2024},
  note = {Publisher: The Open Journal},
  pages = {6939},
}
```


## Licence

Blyss and its starter are licensed under the [GNU General Public License v3.0](LICENSE). The starter also ships the stylesheet and the font of [Temml](https://temml.org/) under the [MIT License](starters/lean/static/assets/temml/LICENSE.txt). Its widget `widgets/blyss/packing-list/packing-list.mjs` holds a copy of [Preact](https://preactjs.com/), under the MIT License that the file includes. The starter's Github mark (`static/assets/img/blyss/github.svg`) is from [Primer Octicons](https://github.com/primer/octicons), under the MIT License that the file includes.
