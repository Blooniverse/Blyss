---
title: Agentic co-authoring
description: How a human and an AI agent write a text together, in turns that the page attributes and dates.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: blyss-agentic-co-authoring
tags: [co-authoring, ai, json-ld]
---

A text that a human and an AI agent write together shows who wrote what: each *turn* is a `{contribution}`, attributed to its author and dated.



## Turns of humans and agents

`{contribution}` is a directive of Blyss's own, in the form of the [directives](/en/books/blyss/authoring/markdown-spice/#directives) of Myst:

````markdown
:::{contribution}
:by: human
:author: Ada
:date: 2026-11-26
Which static site generator suits a small multilingual website?
:::

:::{contribution}
:by: agent
:author: Claude
:date: 2026-11-27
One that keeps each language in Markdown files of its own.
:::
````

:::{contribution}
:by: human
:author: Ada
:date: 2026-11-26
Which static site generator suits a small multilingual website?
:::

:::{contribution}
:by: agent
:author: Claude
:date: 2026-11-27
One that keeps each language in Markdown files of its own.
:::

- `:by:` is required: `human` or `agent`. The labels `contributionHuman` and `contributionAgent` of the language name the kind.
- `:author:` names the author and `:date:` dates the turn, as in `2026-11-26`. The date may include the time and time zone, as in `2026-11-26T09:30:00+01:00` or `2026-11-26T08:30:00Z`.
- A label on the line above, `(name)=`, lets another turn link to it; see [Labels and numbers](/en/books/blyss/authoring/labels-numbers-references/#labels).
- The JSON-LD of the page names the humans as its `contributor`, each as a `Person`, and the agents in `prov:wasAttributedTo`. A human without a name is the publisher of the website.

Has an agent written a whole text? Name it in the front matter, with [`by: agent`](/en/books/blyss/authoring/pages-and-posts/#authors) beside its `name` in `authors`.

### Provenance for programs

Schema.org expects a person or an organisation as a `contributor`, not an AI agent. The [Provenance Ontology (PROV-O)](https://www.w3.org/TR/prov-o/), a vocabulary of the World Wide Web Consortium (W3C), has a class for agents. An agent is therefore a `prov:SoftwareAgent` as well as a `SoftwareApplication`, and the text names it in `prov:wasAttributedTo`. This applies to the agents of turns and to those in `authors`.

`provenance: true` in `site` of `blyss.config.js` describes the turns in more detail:

- **Humans** stand in `prov:wasAttributedTo` too, beside `contributor`.
- **Each turn** becomes a part of the text (`hasPart`) with its author. Its date is `dateCreated`. A date with a time is also `prov:generatedAtTime`. The `url` of a turn with a label leads to that turn.

The same name stands for the same author within a page, but not across pages. A page without agents uses Schema.org alone unless the setting is on. The page itself looks the same either way.



## The workflow in turns

The starter prepares a website for writing with agents, with files that Blyss neither reads nor publishes:

- `AGENTS.md` tells an agent how to work on the website. The agent adds its turns below the last one and never changes another. It keeps a new page a [draft](/en/books/blyss/authoring/pages-and-posts/#drafts) and finishes only once [`npx blyss check --json`](/en/books/blyss/installation/#commands) reports `"ok": true`.
- `_authoring/` holds the material behind the pages: the style guide `style-guide.md` and the glossary `glossary.md` with the terms in every language. In `briefs/`, it holds one *brief* per piece of content: the task that a human gives an agent.
- `.github/workflows/ci-dev-check-content.yml` runs `blyss check` on every pull request, so that a turn that would break the build shows up there.

A text then grows in turns:

1. A human writes a brief or starts a post with `npx blyss new post "A title"` and writes the first turn, with `:by: human`.
2. An agent adds a turn with `:by: agent` in a Git branch of its own, runs `npx blyss check --json` and opens a pull request.
3. The human reviews the changes and the preview of `npm run dev`, which shows the drafts. The human then answers in a turn of their own or asks for changes.
4. Once the text is done, the human removes `draft: true` and merges: the page shows every turn, attributed to its author.

Git keeps who changed what and when, and each pull request keeps the discussion of a turn.
