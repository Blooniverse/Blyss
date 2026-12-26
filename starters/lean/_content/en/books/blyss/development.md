---
title: Developing Blyss
description: Work on the engine and bundled starter.
order: 9
translationKey: blyss-development
---

## Repository

The Blyss repository contains:

- `bin/` and `src/`: the engine.
- `starters/lean/`: the bundled starter, which `blyss init` copies into new websites.
- `test/`: the tests.

The repository's `blyss.config.js` renders the starter as a preview; content, static files, templates and components belong in `starters/lean/`, not in the root of the repository.

With Node.js 24 or newer:

```bash
npm ci
npm run build
npm run start
npm run dev
npm run test
```

- `npm ci` installs the engine's dependencies, as `package-lock.json` names them, and creates no website.
- `npm run build` renders the starter into `public/`, which Git ignores.
- `npm run start` serves this output, on port 3000 by default.
- `npm run dev` builds with the drafts, serves the output and rebuilds and reloads on each change.
- `npm run test` builds it anew, then runs the tests.

`public/` is generated: never edit it by hand.

## Markdown dependencies

`src/build/markdown.js` reads Markdown, and `src/build/directives.js` the directives of Myst. The engine has three dependencies:

- `marked` for Markdown. It is tested with `marked` 18; versions before 16.3.0 lack the hooks that protect formulae from Markdown's emphasis.
- `temml` for MathML. It is pinned to an exact version because the starter ships its stylesheet and font. When updating Temml, copy `Temml-Local.css` and `Temml.woff2` from `node_modules/temml/dist/`, and `node_modules/temml/LICENSE` as `LICENSE.txt`, into `starters/lean/static/assets/temml/`; a test checks that the stylesheet and the font match.
- `highlight.js` for code.

`myst-parser` and `markdown-it-dollarmath` are optional peer dependencies, pinned to exact versions: npm installs them only in a website that asks for them, and in this repository as development dependencies. With them, the experimental option `markdown: "myst"` lets `myst-parser` read the Markdown; `src/build/myst.js` turns its tree into the tokens of `marked`, and only a build with the option loads it. `scripts/compare-markdown.sh [path/to/website]` builds a website with both and compares the output; the job `build-myst` of the CI runs it and the tests with `myst-parser`, and is not required, so that a fault of the option blocks no merge.

`esbuild` is an optional peer dependency as well, pinned because its minor versions can break. `src/build/widgets.js` makes the modules of the [widgets with sources](/en/books/blyss/components/widgets-with-packages/) with it, and only a build of a website that has some loads it.

Only `src/build/libraries.js` names the three dependencies. For a component that reads Markdown in the browser, `src/build/browser.js` publishes `markdown.js` and the modules that it imports as they are, with a `libraries.js` that names copies of the libraries. These modules must therefore use nothing that only Node.js has; a test checks their imports.

Check a change to the engine with the starter in both languages. How to maintain a website that Blyss created is in [Installation](/en/books/blyss/installation/) and [Deployment](/en/books/blyss/deployment/).

Blyss was initially developed with assistance from Microsoft 365 Copilot in August 2026 and is co-developed by Blooniverse and Github Copilot.
