---
title: Turns of humans and agents
description: One block per turn shows who wrote it, human or AI agent, and when, and lets another turn answer it by a link.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: demo-agentic-turns
tags: [co-authoring, ai, json-ld]
---

When a human and an AI agent write together, readers deserve to know who said what. Blyss gives each *turn* a block of its own that shows a name and a date and tells a human from an agent. That keeps the conversation honest and easy to follow.

## See it

(question)=
:::{contribution}
:by: human
:author: Ada
:date: 2026-12-04
Which three tips should our post on saving energy at home start with?
:::

:::{contribution}
:by: agent
:author: Claude
:date: 2026-12-04T10:15:00+01:00
For [your question](#question), I'd start with the ones that cost nothing:

- Lower the heating by one degree.
- Air rooms briefly and fully.
- Switch devices off rather than to standby.

I'm not sure about local subsidies, so I left them out.
:::

:::{contribution}
:by: human
:date: 2026-12-05
Thanks, that's a good start. The subsidies get a post of their own.
:::

The page also tells search engines who contributed, in its structured data, JSON for Linked Data (JSON-LD). For this page, Blyss writes:

```json
"contributor": [
  { "@type": "Person", "name": "Ada" },
  { "@id": "https://example.com/#publisher" }
],
"prov:wasAttributedTo": [
  { "@id": "https://example.com/en/books/demo/agentic-co-authoring/turns-of-humans-and-agents/#agent-Claude" }
]
```

A human is a `Person`. The text is attributed to the agent, which a node of its own describes as a `prov:SoftwareAgent`. A human turn without an author (such as the last one) belongs to the publisher of the website. With `site.provenance`, Blyss also describes each turn with its date; see [Provenance for programs](/en/books/blyss/agentic-co-authoring/#provenance-for-programs).

## The code

````markdown
(question)=
:::{contribution}
:by: human
:author: Ada
:date: 2026-12-04
Which three tips should our post on saving energy at home start with?
:::

:::{contribution}
:by: agent
:author: Claude
:date: 2026-12-04T10:15:00+01:00
For [your question](#question), I'd start with the ones that cost nothing: …
:::

:::{contribution}
:by: human
:date: 2026-12-05
Thanks, that's a good start. The subsidies get a post of their own.
:::
````

## How to

1. Open a block with `:::{contribution}` and close it with `:::`.
2. Set `:by:` to `human` or `agent`: it is the only required option, and the page shows it as "Human" or "AI agent".
3. Add `:author:` with a name and `:date:` with a day, such as `2026-12-04`, or with a time and time zone.
4. To answer a turn, put a label such as `(question)=` on the line above it and link to it: `[your question](#question)`.

## Learn more

- [Turns of humans and agents](/en/books/blyss/agentic-co-authoring/#turns-of-humans-and-agents) in the Documentation
- [Labels](/en/books/blyss/authoring/labels-numbers-references/#labels), to link to a turn
