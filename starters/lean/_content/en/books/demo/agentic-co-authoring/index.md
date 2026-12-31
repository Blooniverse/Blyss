---
title: Agentic co-authoring
description: Write with an AI agent in turns, and let every reader see who wrote what, and when.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-agentic
tags: [co-authoring, ai]
---

Write a text together with an AI agent and keep every voice visible: each *turn* names its author, says whether a human or an agent wrote it and carries its date. Here is how a post about a repair café came about, turn by turn.

:::{contribution}
:by: human
:author: Ada
:date: 2026-12-01
Let's invite our neighbours to the repair café on 12 December. Keep it warm and short, and say that children are welcome.
:::

(first-draft)=
:::{contribution}
:by: agent
:author: Claude
:date: 2026-12-02
Here is a first draft:

> Bring your wobbly chair, your torn jacket or your silent radio: on Saturday, 12 December, our volunteers repair them with you over coffee and cake. Children are welcome and can try a screwdriver themselves.

I was unsure whether the café takes electrical appliances, so I left them out until you confirm.
:::

:::{contribution}
:by: human
:author: Ada
:date: 2026-12-02
[Your first draft](#first-draft) reads well. Yes, we fix lamps and toasters, but no microwaves.
:::

:::{contribution}
:by: agent
:author: Claude
:date: 2026-12-03
I've added a line: "Lamps and toasters are welcome too; microwaves stay at home for safety." `npx blyss check --json` reports `"ok": true`, so the post is ready for your review.
:::

Each turn stays on the page as it was written: no turn rewrites another, it answers it. Search engines learn the authors too, from the page's structured data.

## In this chapter

1. [Turns of humans and agents](/en/books/demo/agentic-co-authoring/turns-of-humans-and-agents/): one block per turn, with its author, its date and a label to answer it.
2. [The workflow in turns](/en/books/demo/agentic-co-authoring/the-workflow-in-turns/): from a brief to a merged post, with a check and a preview on the way.
3. [The authoring kit](/en/books/demo/agentic-co-authoring/the-authoring-kit/): the instructions, style guide, glossary and briefs that keep an agent on track.
4. [Checked on every pull request](/en/books/demo/agentic-co-authoring/checked-on-every-pull-request/): a workflow that catches a broken turn before it reaches your website.
