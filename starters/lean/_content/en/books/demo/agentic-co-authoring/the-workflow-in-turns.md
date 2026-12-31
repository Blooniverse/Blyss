---
title: The workflow in turns
description: "From a brief to a published post: a human and an AI agent take turns, with a check and a preview before every merge."
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-agentic-workflow
tags: [co-authoring, ai, preview]
---

Working with an AI agent stays relaxed when every step has its place: you set the direction, and the agent proposes in a branch of its own. Nothing reaches your website before you have seen it.

## See it

```{figure} /assets/img/blyss/books/demo/agentic/turns-cycle.svg
:alt: Five round icons in a row, joined by arrows. They are a document, a person, a robot with a tick, a browser window with an eye and two branches that join. A dashed arrow leads from the window back to the robot.
:width: 80%
:align: center

A brief, the human's turn, the agent's checked turn, the review in the preview and the merge – with a way back for changes.
```

The same cycle in words:

```mermaid
flowchart LR
  brief[Brief] --> human[Human's first turn]
  human --> agent[Agent's turn in a branch]
  agent --> check{"npx blyss check --json"}
  check -- ok --> review[Review in the preview]
  check -- errors --> agent
  review -- changes --> agent
  review -- done --> merge[Remove the draft and merge]
```

## The code

````markdown
```{figure} /assets/img/blyss/books/demo/agentic/turns-cycle.svg
:alt: Five round icons in a row, joined by arrows. …
:width: 80%
:align: center

A brief, the human's turn, the agent's checked turn, the review in the preview and the merge – with a way back for changes.
```

```mermaid
flowchart LR
  brief[Brief] --> human[Human's first turn]
  human --> agent[Agent's turn in a branch]
  agent --> check{"npx blyss check --json"}
  check -- ok --> review[Review in the preview]
  check -- errors --> agent
  review -- changes --> agent
  review -- done --> merge[Remove the draft and merge]
```
````

## How to

1. Write a brief, or start a post with `npx blyss new post "A title"` and write the first turn with `:by: human`. The new post is a draft.
2. Let the agent add its turn with `:by: agent` in a Git branch of its own, run `npx blyss check --json` and open a pull request.
3. Review the changes and the preview of `npm run dev`, which shows drafts. Then answer in a turn of your own or ask for changes.
4. Once the text is done, remove `draft: true` and merge: the page shows every turn with its author.

## Learn more

- [The workflow in turns](/en/books/blyss/agentic-co-authoring/#the-workflow-in-turns) in the Documentation
- [Drafts](/en/books/blyss/authoring/pages-and-posts/#drafts), which stay out of the published website
