---
title: Live demo
description: Let visitors edit Markdown in the page and see what Blyss makes of it at once, with examples you choose.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 9
translationKey: demo-components-live-demo
tags: [visualisation, components, markdown, interactive]
---

Show, don't tell: the live demo puts an editor beside its result. Visitors try Markdown for themselves and watch the page change as they type. You choose the examples it offers, and what visitors write stays in their browser.

## See it

````{componentLiveDemo}
---
title: Try a recipe
rows: 8
---

Pick an example, change it and see the result. **Reset** brings the example back.

### Recipe

```markdown
## Lemonade

- 3 lemons
- 1 litre of water
- 2 spoons of *honey*

1. Squeeze the lemons.
2. Stir in the water and the honey.
```

### Shopping list

```markdown
- [x] Lemons
- [ ] Honey
- [ ] Ice cubes
```

### Callout

```markdown
> [!TIP]
> Serve it cold, with a sprig of mint.
```
````

## The code

The block holds a short note, followed by one example per `###` heading (each in a fenced code block). The block itself contains fenced code, so its own fence is longer and has four backticks:

`````markdown
````{componentLiveDemo}
---
title: Try a recipe
rows: 8
---

Pick an example, change it and see the result. **Reset** brings the example back.

### Recipe

```markdown
## Lemonade

- 3 lemons
- 1 litre of water
- 2 spoons of *honey*

1. Squeeze the lemons.
2. Stir in the water and the honey.
```

### Shopping list

```markdown
- [x] Lemons
- [ ] Honey
- [ ] Ice cubes
```

### Callout

```markdown
> [!TIP]
> Serve it cold, with a sprig of mint.
```
````
`````

## How to

- Write a block named `{componentLiveDemo}` with a fence longer than those of its examples.
- Start with a note, if you like. Then give each example a `###` heading and a fenced code block with its Markdown.
- Set `rows` for the height of the editor, from 2 to 40 lines.
- The demo reads what a page reads: tables, task lists, code, formulae, callouts, footnotes and Mermaid diagrams. Other components, citations and front matter stay as written.

## Learn more

- [Markdown in the browser in the Documentation](/en/books/blyss/components/#markdown-in-the-browser)
