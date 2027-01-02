# Authoring

What you and the agents you work with need to write the content of this website. Blyss neither reads nor publishes this directory: it holds no pages, only the material behind them.

- [`style-guide.md`](style-guide.md): the voice, the tone and the conventions of the website in every language.
- [`glossary.md`](glossary.md): the terms of the website and their translations.
- [`briefs/`](briefs/): one brief per piece of content, the task that a human gives an agent. Copy [`briefs/_template.md`](briefs/_template.md) to start one.
- [`desktop/marktext-theme/blyss-editor.css`](desktop/marktext-theme/blyss-editor.css): the look of the starter for the window of Marktext. Paste it into the field "Custom CSS" of its preferences.
- [`desktop/marktext-theme/blyss.css`](desktop/marktext-theme/blyss.css): a theme for the exports of Marktext, in the look of the starter. Copy it into `themes/export/` in Marktext's data folder.
- [`desktop/myst-theme/`](desktop/myst-theme/README.md): a theme with which Myst and Jupyter Book 2 show the texts in the look of the starter. Delete it if you don't use them.

[`AGENTS.md`](../AGENTS.md) tells an agent how to work on this website, and points it here.

## The workflow in turns

1. A human writes a brief, or starts a post with `npx blyss new post "A title"` and writes the first `{contribution}` block with `:by: human`.
2. In its own Git branch, an agent adds a turn as a `{contribution}` block with `:by: agent`. It runs `npx blyss check --json` and opens a pull request.
3. The human reviews the diff and the preview of `npm run dev`, which shows the drafts. Then the human answers in a turn of their own or asks for changes.
4. Once the text is done, the human removes `draft: true` and merges: the pages show every turn, attributed to its author.

The Git history shows who changed what and when, and the pull requests keep the discussion of each turn. The agent's turn can start when a pull request or an issue gets a label. This takes a tool such as n8n, Activepieces or Windmill, or a Github Actions workflow. The `blyss check` workflow in `.github/workflows/` checks every pull request.
