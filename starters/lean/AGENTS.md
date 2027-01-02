# Working on this website as an agent

This website is built with [Blyss](https://github.com/Blooniverse/Blyss), a static site generator. It turns Markdown into HTML. You write content with a human: each of you adds to it in turns, and every turn stays visible on the page. These rules keep the build passing and the co-authoring visible.

## Where things are

| Path | Holds | You may |
| --- | --- | --- |
| `_content/<language>/pages/`, `posts/` and `books/<book>/` | Pages, posts and docs, one Markdown file each | Write |
| `_content/<language>/*.md`, `components/` | The hero (`hero.md`) and the overlay (`overlay.md`), in Markdown as a page; fragments of the templates, such as the footer (`footer.md`) and the content after the hero (`heroAfter.md`). Texts of components | Write if asked |
| `_content/bib/` | The sources of the citations, in `.bib` files; never published | Write |
| `_authoring/` | Briefs, the style guide, the glossary and themes for Marktext and Myst; never published | Read; write briefs if asked |
| `templates/`, `components/`, `static/`, `widgets/`, `blyss.config.js` | The design, the widgets and the settings | Change only if asked |
| `public/` | The output of the last build | Never edit: each build replaces it |

The languages are the keys of `site.languages` in `blyss.config.js`, such as `en` and `de`. Read `_authoring/style-guide.md` and `_authoring/glossary.md` before you write.

## Commands

```bash
npx blyss new post --lang en "A title"   # also page or doc; creates a draft with a valid front matter
npx blyss new post --lang de --key <translationKey> "Ein Titel"   # the translation of a page in another language
npx blyss new doc --book <name> "A title"   # a doc in another book than the first, in the order of books in blyss.config.js
npx blyss new doc --book <name> --slug index "A title"   # the start page of a book, in _content/<language>/books/<name>/, before its other docs in that language
npx blyss check --json                   # check everything, drafts included, without writing; exit code 1 on problems
npm run dev                              # serve with drafts on http://localhost:3000, rebuild and reload on each change
```

Run `npx blyss check --json` after every change and fix each entry in `errors`. Each names its `file` and (for a front matter, a `.bib` file or the source of a widget) its `line`. The `warnings` do not stop the build. They list missing translations and each field of a front matter that Blyss does not know. Correct such a field, which may be misspelt. Remove an `order` or a `slug` that a warning names, as it changes nothing there. They also list each `#` heading in a text, as the title is already its heading. Change such a heading to `##` or deeper. Create files with `blyss new` rather than by hand: it chooses the file name, the URL and the `translationKey`, and never replaces a file.

## Front matter

Each file starts with a front matter between two lines of `---`. Blyss reads a strict subset of YAML:

- One field per line as `key: value`, its value on that line. `>`, `|` and texts of several lines stop the build.
- Put a value in double quotes if it contains `: ` or ` #`. Do the same if it starts with a character such as `"`, `[`, `{`, `-` or `#`: `title: "Blyss: an introduction"`.
- Lists are `tags: [blyss, markdown]` or items that start with `- `, indented with spaces, never with tabs.
- No field may appear twice.

| Field | For | Value |
| --- | --- | --- |
| `title` | all | The heading of the page. Do not repeat it as `# Heading` in the text. |
| `description` | all | One sentence for search engines, link previews, the RSS feeds and `/llms.txt`. On a post, it is also the teaser in the archive and on the tag pages. |
| `subtitle` | all | A short line below the title. A home page without it shows its description there. |
| `translationKey` | all | The same key in every language links the translations. Unique per language. |
| `date`, `dateModified` | all | `2026-11-26` or `2026-11-26T09:30:00+01:00`. The page shows them behind its button "Details". |
| `tags` | all | `[tag one, tag two]`, always a list. The page of a tag lists its pages, posts and docs. `tags.order` in `blyss.config.js` decides in which order a text shows them. |
| `authors` | all | `Ada Lovelace` or `[Ada Lovelace, Grace Hopper]`. An author can also be an `id` of `site.authors` in `blyss.config.js` or a group with `name` and optionally `id`, `orcid`, `url`, `github` and `affiliations`. In such a group, `by: organization` marks an organisation and `by: agent` an AI agent; neither has an `orcid` or `affiliations`. Without `authors`, the publisher wrote a post or a doc. Never invent such details. |
| `affiliations` | all | The institutions that the authors name by their `id`: groups with `id`, `name` and `url`. |
| `license` | all | The URL of a licence or an identifier such as `CC-BY-4.0`. Without it, `site.license` applies. Only a human decides on it. |
| `thumbnail` | all | The image for search engines, such as `/assets/img/engine.jpg`. |
| `statements` | all | A group of facts for the JSON-LD, one per line, such as `about: https://example.com/topic`. A prefix, as in `dcterms:subject`, must stand in `site.vocabularies` of `blyss.config.js`. Never invent such facts, and add them only if asked. |
| `order` | docs | A number that places the doc in the navigation. |
| `slug` | all but `index.md` and `404.md` | Only for a URL other than the file name: lower-case letters, digits, hyphens. |
| `draft` | all | `true` keeps the page out of the build. Only `true` or `false`. |

## Co-authoring in turns

A text that a human and an agent write together consists of contributions, one per turn:

```markdown
:::{contribution}
:by: human
:author: Ada
:date: 2026-11-26
The human's text, in Markdown.
:::

:::{contribution}
:by: agent
:author: Claude
:date: 2026-11-27
Your text, in Markdown.
:::
```

- `:by:` is required: `human` or `agent`. Always write `:by: agent` for your own turns, with your name as `:author:` and today's `:date:` (such as `2026-11-27`). The date can also have the time and its time zone, such as `2026-11-27T09:30:00+01:00`.
- Add your turn below the last one. Never change, shorten or reorder another author's contribution, and never write a turn as `:by: human`.
- Reply to a particular turn by giving it a label on the line above, `(reply-1)=`, and linking to it: `[the question above](#reply-1)`.
- Keep a new post or page as `draft: true` until the human publishes it. Leave publishing to the human.
- Text outside contributions belongs to the human who owns the page. Change it only if asked.

## Markdown

Blyss reads Github Flavored Markdown with a few additions; the starter's book documents them in `_content/en/books/blyss/authoring/`:

- Callouts: `:::{note}` … `:::` or `> [!NOTE]`. The `:::` form also takes `tip`, `warning`, `important`, `caution` and the other kinds of Myst.
- Images and figures: `:::{figure} /assets/img/name.jpg` with `:alt:` and a caption as the body. Files lie in `static/`, linked from `/`. Put new ones into `books/<book>/`, `pages/` or `posts/<year>/` of `static/assets/img/` or `static/assets/media/`, unless the website has its own order. The `blyss/` folder in both holds the files of the starter; add none there.
- Grids and cards: `:::{card} Title` … `:::` blocks within `::::{grid} 1 1 3` … `::::`. The numbers give the columns from the narrowest grid to the widest. `:link:` makes a whole card a link to a URL, never to a label; `:link-type:` can thus only be `url`. `:header:` and `:footer:` add a line above and below.
- Roles: `` {kbd}`Ctrl` `` for a key, `` {abbr}`HTML (HyperText Markup Language)` `` for an abbreviation with its meaning, and `{sub}`, `{sup}`, `{del}`, `{u}` and `{sc}` (small capitals), whose backticks can hold Markdown.
- Formulas: `$…$` within a line, `$$…$$` on lines of their own.
- Diagrams: code blocks in `mermaid`, `flowchart` or `vega-lite`.
- Widgets: `{anywidget} /widgets/name.mjs` between fences of backticks. `:css:` names a stylesheet, and the body is an object in plain JSON without comments. The module lies in `widgets/` or, as `./name.mjs`, beside the text; a missing file stops the build. A widget can have a directory of its own, such as `widgets/name/name.mjs`, named as `/widgets/name/name.mjs`. `widgets/blyss/` holds the widgets of the starter; keep new ones out of it. Javascript (`.mjs` or `.js`) is published as it is. A source is `widgets/name.jsx`, `.tsx` or `.ts`. Blyss makes a module of it, which the text names as `/widgets/name.js`. In a directory, Blyss does so only if the source is named after it: `widgets/name/name.jsx` becomes `/widgets/name/name.js`. Other sources there are helpers to import; put those of several widgets into `widgets/_shared/`, which is not published. This takes esbuild, which the website has to install. Only a source can import packages of npm. `blyss check` warns of a `.js` file that does: it needs the ending `.jsx`. A widget cannot use other widgets. For one that also runs in Myst, export an object with `render`, return a function that cleans up, and call neither `off`, `save_changes` nor `send`.
- Components, the native Markdown components of Blyss: a directive of the component's name between fences of backticks, such as `{componentSlider}`. It is empty, or it has settings of its own as its options and a text of its own as its body. Where Myst has a directive, write that one: `{anywidget}`, not `{componentAnywidget}`, and `{mermaid}`, not `{componentMermaid}`. `{recentPosts}` lists the newest posts. None of these may stand in a card with a `:link:`.
- Footnotes `[^1]`, labels `(name)=` and references `[](#name)`.
- Citations: `` {cite}`key` `` within a sentence, `` {cite:p}`{see}key{p. 7}; other` `` in brackets. The keys are those of the entries in the `.bib` files in `_content/bib/`, which all languages share; add new entries there. An unknown key stops the build. Blyss lists the sources below the text: write no such list yourself, and never invent a source or its details.

An unknown option of a directive, a link without a text and an invalid date stop the build. The message tells what to change. A component's name in double curly braces stops the build too. This is its old form in Markdown, which only the templates still use. A component ignores a setting whose name it does not know: check the spelling of its settings.

## Before you finish

1. `npx blyss check --json` reports `"ok": true`.
2. Every new page has a `translationKey`; translations share it.
3. Your turns are `{contribution}` blocks with `:by: agent`, and no other author's turn has changed.
4. Nothing in `public/` was edited by hand.
