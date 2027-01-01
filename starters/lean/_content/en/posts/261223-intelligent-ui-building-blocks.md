---
title: "Intelligent UI: A box of building blocks for the web"
description: What Chatgpt's building blocks inspire for Blyss, which of them you can use today, and why it all began with Myst.
date: 2026-12-23
dateModified: 2026-12-27
authors:
  - name: Blooniverse
    by: organization
translationKey: 261223-intelligent-ui-building-blocks
tags: [blyss, ai, markdown]
---

What if making a page felt less like building a house from scratch and more like playing with Lego? That is the idea behind [Intelligent UI in Chatgpt](https://openai.com/index/how-we-built-intelligent-ui/): small building blocks that can be combined into an answer.

This post first described a plan. By now, Blyss 2.0.0 includes the plan's foundation and the first blocks. You can see them at work below.

## Idea

Chatgpt could once answer with plain text, a ready-made card (such as a weather report) or a custom web page. Text was quick but plain; a card looked good but did one job. A whole page offered freedom, but took longer and could look out of place. Now its blocks can be combined in new ways while keeping a familiar look.

Blyss turns Markdown text into websites and faces a similar choice. Markdown is easy to write, components (such as a slider) are polished, and HTML gives authors freedom. But a new layout can mean a new component or a lot of HTML. A box of smaller blocks closes that gap, for authors and AI agents alike.

![An author writes a grid with two weather cards; a wide view shows them side by side and a phone stacks them. Six blocks are pictured: grid, card, tabs, dropdown, aside and button.](/assets/img/blyss/posts/2026/intelligent-ui-bricks.svg)

The illustration shows the whole box. Grids and cards are ready; tabs, dropdowns, asides and buttons are still planned.

## First, a common language

Blocks are only useful if people and AI agents know how to write them. Blyss therefore invents as little of its own as it can: it follows [Myst](https://mystmd.org/), an extension of Markdown for scientific and technical texts. Jupyter Book 2 builds on it too.

That took some preparation, and everything else rests on it:

- **The main details at the top of a text** (such as date and authors) have the same names in Myst.
- **Components** are written like the blocks of Myst and also work inside lists, grids and cards.
- **Widgets**, small interactive programs, use the same block as in Myst: `{anywidget}`.

Texts can thus travel between Blyss, Myst and Jupyter Book more easily. [The Myst Compass](/en/books/myst/) shows how far that goes today, and where it ends.

## What you can use today

### Grids and cards

Two cards that compare two cities take a few lines:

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

This is what they look like, without any further settings:

::::{grid} 1 2 2 2
:::{card} Seattle
53 °F, fog, then sun
:::
:::{card} Portland
56 °F, mostly sunny
:::
::::

The cards stand side by side where there is room, and one above the other where there is not. [Grids and cards](/en/books/blyss/authoring/markdown-spice/#grids-and-cards) explains the numbers and options.

### Widgets: blocks that react

Grids and cards arrange a text. With `{anywidget}`, a page can also respond to its readers. One example from the article on Chatgpt is a recipe that adapts to the number of bagels. Try it with pancakes, and change the number of servings:

```{anywidget} /widgets/blyss/recipe/recipe.mjs
:css: /widgets/blyss/recipe/recipe.css

{
  "title": "Pancakes",
  "label": "Servings",
  "servings": 4,
  "ingredients": [
    { "name": "flour", "amount": 250, "unit": "g" },
    { "name": "milk", "amount": 0.5, "unit": "l" },
    { "name": "eggs", "amount": 3 },
    { "name": "a pinch of salt" }
  ]
}
```

The text names the program and holds the recipe; [Widgets](/en/books/demo/widgets/) shows the code. A widget can be as small as this one or as large as a [solar system](/en/books/demo/widgets/solar-system/). Developers can build widgets [with packages such as React](/en/books/blyss/components/widgets-with-packages/).

## What Blyss does differently

![Markdown is easy to write, components are polished and HTML is flexible. The proposed blocks combine their strengths. Chatgpt creates answers live; Blyss would build pages ahead of time.](/assets/img/blyss/posts/2026/intelligent-ui-assessment.svg)

Chatgpt creates an answer while you watch. Blyss builds a page ahead of time, then serves the finished page to everyone. Grids and cards are therefore simple HTML and CSS, without a script. A widget needs its program, which loads only on a page that shows it.

Pages made live for each reader and personalised layouts are not part of the plan. Nor is running code that an agent writes for a single visitor.

## What comes next

1. **More blocks**: tabs, dropdowns, asides and buttons. Whether tabs need a little script is still open.
2. **Advice on choosing**: cards can compare a few things, and tabs can show different ways to do a task. Sometimes a paragraph, list or table is better.
3. **HTML that fits in**: a description of the starter's colours and sizes, so that a custom layout can match.
4. **More of Myst**: further ways to write tables, quotations and other useful elements (in small steps).

One idea remains for later: numbers within a sentence that follow a slider, without a program by the author.

The [roadmap](/en/books/myst/roadmap/) shows the current state; the [issue on Github](https://github.com/Blooniverse/Blyss/issues/145) holds the details, open questions and sources. The illustrations come from that issue.
