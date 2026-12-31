---
title: The authoring kit
description: "AGENTS.md, a style guide, a glossary and briefs: the files that tell an AI agent how to write for your website."
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-agentic-kit
tags: [co-authoring, ai]
---

An AI agent writes better when it knows your rules. Every new Blyss website comes with a small kit of plain files. They tell the agent how to work, which voice to use and what each piece of content needs – and Blyss never publishes them.

## See it

These files lie beside your content:

```text
AGENTS.md              how an agent works on this website
_authoring/
  style-guide.md       the voice, the tone and the conventions
  glossary.md          the terms of the website in every language
  briefs/
    _template.md       copy it to start a brief
```

:::{tip} What AGENTS.md asks of an agent
- Add your turn below the last one, and never change, shorten or reorder another author's turn.
- Keep a new post or page a draft, and leave publishing to the human.
- Finish once `npx blyss check --json` reports `"ok": true`.
:::

## The code

A *brief* is the task that a human gives an agent, one per piece of content. This one, copied from `_authoring/briefs/_template.md`, started the post about the repair café in [the introduction to this chapter](/en/books/demo/agentic-co-authoring/):

```markdown
# Brief: Repair café in December

- **Kind**: post
- **Languages**: en, de
- **File**: _content/en/posts/261201-repair-cafe.md
- **Readers**: neighbours of all ages, no technical knowledge
- **Goal**: a reader knows when the café opens and what to bring

## Key points

1. Saturday, 12 December, with coffee and cake
2. Children are welcome

## The agent's turn

Write a first draft of three sentences and say what you are unsure about.
```

## How to

1. Adapt `_authoring/style-guide.md` to your readers: it says for whom you write and how.
2. Add the terms of your website to `_authoring/glossary.md`, one row per term with its translation in each language.
3. Copy `_authoring/briefs/_template.md` for each new piece of content and fill it in.
4. Point the agent to the brief: `AGENTS.md` tells it to read the style guide and the glossary before it writes.

## Learn more

- [The workflow in turns](/en/books/blyss/agentic-co-authoring/#the-workflow-in-turns), which introduces `AGENTS.md` and `_authoring/`
