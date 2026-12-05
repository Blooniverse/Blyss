# Blyss Development Instructions

Blyss is a lean multilingual (bilingual per default) SSG (static site generator), in essence a Markdown transformer and static-site server.

## Principles

- Keep the implementation small and understandable.
- Prefer built-in Node.js APIs.
- Do not introduce dependencies without a demonstrated requirement.
- Preserve compatibility with Node.js 24 and newer.
- Keep authored content, static assets, source code, templates, and generated output separate; only a component in components/<name>/ keeps its template, stylesheet and script together, while its texts stay in _content/.
- Keep every component configurable per instance: a block in the Markdown of a page, post or doc gives a component a text and settings of its own, without a change to the component or to blyss.config.js.
- Treat public/ as disposable generated output.
- Preserve English and German language support.
- Keep the engine open to any number of languages: take them, their order and the default language from blyss.config.js, never from hard-coded language keys.
- Preserve clean localized URLs.
- Preserve translation relationships through translationKey.
- Preserve Schema.org JSON-LD using @graph.
- Do not generate public/index.html.
- The server must redirect / to the configured default language with HTTP 302.
- Prevent filesystem access outside public/.
- `blyss init` must never overwrite or delete files that existed before it ran.
- Keep the starter in starters/lean/ buildable and free of unreplaced tokens.
- Keep this repository engine-only: website content, static assets, templates and components belong in starters/lean/; the root blyss.config.js only previews the starter.

## Validation

For every code change (apart from small edits, for instance an SVG file revision or a README update):

1. Run `node --check` on all JavaScript files, including the browser scripts of starters/lean/.

2. Run `npm test` – it builds starters/lean/ into public/, then its tests check the JSON-LD and its @graph, the English and German routes, the root 302 redirect, the 404 of a missing route, the order of recent posts by datePublished, that no template placeholders remain, and that public/sitemap.xml lists every page but the 404 pages.

3. Run it as a user other than root: as root, the tests that need an unreadable file skip.

4. Before pushing a non-trivial change, have a code-review sub-agent (where available) review the diff, and fix what it finds. Test a generated file that another program reads, such as .htaccess, against that program, for instance in Docker.

A change to one of these guarantees comes with a test that checks it, rather than a step here.
