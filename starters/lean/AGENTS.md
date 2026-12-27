# Working on this website as an agent

This website is built with [Blyss](https://github.com/Blooniverse/Blyss), a static site generator that turns Markdown into HTML. You write content with a human: each of you adds to it in turns, and every turn stays visible on the page. These rules keep the build passing and the co-authoring visible.

## Where things are

| Path | Holds | You may |
| --- | --- | --- |
| `_content/<language>/pages/`, `posts/` and `books/<book>/` | Pages, posts and docs, one Markdown file each | Write |
| `_content/<language>/*.md`, `components/` | The hero and the overlay, `hero.md` and `overlay.md`, in Markdown as a page; fragments of the templates, such as the footer, `footer.md`, and the content after the hero, `heroAfter.md`; and texts of components | Write if asked |
| `_authoring/` | Briefs, the style guide and the glossary; never published | Read; write briefs if asked |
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

Run `npx blyss check --json` after every change and fix each entry in `errors`; each names its `file` and, for a front matter or the source of a widget, its `line`. The `warnings`, which do not stop the build, list missing translations, each field of a front matter that Blyss does not know, such as a misspelt one, and each `#` heading in a text, whose title is already its heading: correct such a field, and change such a heading to `##` or deeper. Create files with `blyss new` rather than by hand: it chooses the file name, the URL and the `translationKey`, and never replaces a file.

## Front matter

Each file starts with a front matter between two lines of `---`. Blyss reads a strict subset of YAML:

- One field per line as `key: value`, its value on that line. `>`, `|` and texts of several lines stop the build.
- Put a value in double quotes if it contains `: ` or ` #`, or starts with a character such as `"`, `[`, `{`, `-` or `#`: `title: "Blyss: an introduction"`.
- Lists are `tags: [Blyss, Markdown]` or items that start with `- `, indented with spaces, never with tabs.
- No field may appear twice.

| Field | For | Value |
| --- | --- | --- |
| `title` | all | The heading of the page. Do not repeat it as `# Heading` in the text. |
| `description` | all | One sentence for search engines, link previews and the RSS feeds; on a post, also its teaser in the archive and on the tag pages. |
| `subtitle` | home pages mostly | A short line that `home.html` shows below the title in place of the description. |
| `translationKey` | all | The same key in every language links the translations. Unique per language. |
| `date`, `dateModified` | posts mostly | `2026-11-26` or `2026-11-26T09:30:00+01:00` |
| `tags` | posts | `[Tag one, Tag two]`, always a list |
| `authors` | posts | `Ada Lovelace` or `[Ada Lovelace, Grace Hopper]`. Without it, the publisher wrote the post. |
| `order` | docs | A number that places the doc in the navigation. |
| `slug` | all | Only for a URL other than the file name: lower-case letters, digits, hyphens. |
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

- `:by:` is required: `human` or `agent`. Always write `:by: agent` for your own turns, with your name as `:author:` and today's `:date:`, such as `2026-11-27`, or with the time and its time zone, such as `2026-11-27T09:30:00+01:00`.
- Add your turn below the last one. Never change, shorten or reorder another author's contribution, and never write a turn as `:by: human`.
- Reply to a particular turn by giving it a label on the line above, `(reply-1)=`, and linking to it: `[the question above](#reply-1)`.
- Keep a new post or page as `draft: true` until the human publishes it. Leave publishing to the human.
- Text outside contributions belongs to the human who owns the page. Change it only if asked.

## Markdown

Blyss reads Github Flavored Markdown with a few additions; the starter's book documents them in `_content/en/books/blyss/authoring/`:

- Callouts: `:::{note}` … `:::`, also `tip`, `warning`, `important`, `caution` and the other kinds of Myst, or `> [!NOTE]`.
- Images and figures: `:::{figure} /assets/img/name.jpg` with `:alt:` and a caption as the body. Files lie in `static/`, linked from `/`.
- Grids and cards: `:::{card} Title` … `:::` blocks within `::::{grid} 1 1 3` … `::::`, whose numbers give the columns from the narrowest grid to the widest. `:link:` makes a whole card a link to a URL, never to a label, so `:link-type:` can only be `url`; `:header:` and `:footer:` add a line above and below.
- Roles: `` {kbd}`Ctrl` `` for a key, `` {abbr}`HTML (HyperText Markup Language)` `` for an abbreviation with its meaning, and `{sub}`, `{sup}`, `{del}`, `{u}` and `{sc}` (small capitals), whose backticks can hold Markdown.
- Formulas: `$…$` within a line, `$$…$$` on lines of their own.
- Diagrams: code blocks in `mermaid`, `flowchart` or `vega-lite`.
- Widgets: `{anywidget} /widgets/name.mjs` between fences of backticks, with `:css:` for a stylesheet and an object in plain JSON as its body, without comments. The module lies in `widgets/`, or beside the text as `./name.mjs`; a missing file stops the build. Javascript, `.mjs` or `.js`, is published as it is. Of a source, `widgets/name.jsx`, `.tsx` or `.ts`, Blyss makes the module that the text names as `/widgets/name.js`, with esbuild, which the website has to install. Only a source can import packages of npm: `blyss check` warns of a `.js` file that does, which needs the ending `.jsx`.
- Components: a directive of the component's name, such as `{componentSlider}` between fences of backticks, empty or with settings of its own as its options and a text of its own as its body. `{recentPosts}` lists the newest posts. Neither may stand in a card with a `:link:`.
- Footnotes `[^1]`, labels `(name)=` and references `[](#name)`.

An unknown option of a directive, a link without a text and an invalid date stop the build, and the message tells what to change. So does a component's name in double curly braces, its old form in Markdown, which only the templates still use. A component ignores a setting whose name it does not know, so check the spelling of its settings.

## Before you finish

1. `npx blyss check --json` reports `"ok": true`.
2. Every new page has a `translationKey`; translations share it.
3. Your turns are `{contribution}` blocks with `:by: agent`, and no other author's turn has changed.
4. Nothing in `public/` was edited by hand.
