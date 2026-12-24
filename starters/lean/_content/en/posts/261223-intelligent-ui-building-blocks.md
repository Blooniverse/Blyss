---
title: "Intelligent UI: A box of building blocks for the web"
description: What Chatgpt's building blocks inspire for Blyss, and how they could make pages easier to create and read.
datePublished: 2026-12-23
author: Blyss SSG
translationKey: 261223-intelligent-ui-building-blocks
tags: [Blyss, AI, Markdown]
---

## Idea

What if making a page felt less like building a house from scratch and more like playing with Lego? That is the idea behind [Intelligent UI in Chatgpt](https://openai.com/index/how-we-built-intelligent-ui/): small building blocks that can be combined into an answer.

Before, Chatgpt could answer with plain text, a ready-made card such as a weather report, or a web page of its own. Text was quick but plain; a card looked good but did one job; a whole page offered freedom but took longer and could look out of place. Now its blocks can be combined in new ways while keeping a familiar look.

Blyss, which turns Markdown text into websites, faces a similar choice. Markdown is easy to write, components such as a slider are polished, and HTML gives authors freedom. But a new layout can mean a new component or a lot of HTML. What if authors and AI agents had a box of smaller blocks instead?

For example, an author could write two weather cards:

```markdown
::::{grid} 1 2 2 2
:::{card} Seattle
53 °F, fog, then sun
:::
:::{card} Portland
56 °F, mostly sunny
:::
::::
```

The cards could sit side by side where there is room and one above the other where there is not. The original illustration shows that idea and the proposed box of blocks:

![An author writes a grid with two weather cards; a wide view shows them side by side and a phone stacks them. Six blocks are pictured: grid, card, tabs, dropdown, aside and button.](/assets/img/intelligent-ui-bricks.svg)

The illustration is a proposal, not a list of finished features. The first two blocks, grids and cards, are being developed in [pull request #153](https://github.com/Blooniverse/Blyss/pull/153); they are not yet in a released version. Its grids respond to the width available to the grid, not simply the screen size.

## Assessment

![Markdown is easy to write, components are polished and HTML is flexible. The proposed blocks combine their strengths. Chatgpt creates answers live; Blyss would build pages ahead of time.](/assets/img/intelligent-ui-assessment.svg)

### What Chatgpt's lesson means for Blyss

Use a language people already know, make a few blocks easy to combine, and give each a good look without extra settings. Blyss takes inspiration from [Myst](https://mystmd.org/guide/dropdowns-cards-and-tabs), an extension of Markdown: familiar names can help texts travel between tools. Authors who need more freedom can still write HTML.

### What does not carry over

Chatgpt creates an answer while you watch. Blyss builds a page ahead of time, then serves the finished page to everyone. It trusts its authors, so it does not need the same machinery to run generated code. The goal is simple HTML and CSS; whether tabs need a little script is still an open question.

## Proposal

Each phase can be useful on its own:

1. **Build the blocks.** Grids and cards come first. Tabs, expandable details, side notes and buttons are proposed next. They should fit the starter's design and be easy to combine.
2. **Choose the right block.** Cards can compare a few things; tabs can show different ways to do a task. Sometimes a paragraph, list or table is better.
3. **Make HTML fit in.** Document the starter's colours and sizes so that a custom layout can match.
4. **Read more of Myst.** Add more ways to write tables, quotations and other useful elements in small steps.

Later, a recipe might have a slider that changes its quantities as you move it. That is an idea for separate work, not a promise of this first phase.

## Notes

Blyss aims to use Myst as a source of names and ideas, not add its parser as a dependency. Pages made live for each reader, personalised layouts and running code written by an agent are outside this proposal.

The [original issue](https://github.com/Blooniverse/Blyss/issues/145) holds the details, open questions and sources. The illustrations come from that issue.
