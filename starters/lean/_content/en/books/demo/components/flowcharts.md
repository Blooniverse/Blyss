---
title: Flowcharts
description: Draw decisions and steps as a classic flowchart with flowchart.js, from a short list of boxes and arrows.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 7
translationKey: demo-components-flowcharts
tags: [visualisation, components, diagrams]
---

Make a decision easy to follow: list the boxes first, then the arrows between them. From your list, flowchart.js draws a classic flowchart with yes and no on its branches.

## See it

```{componentFlowchart}
---
title: Do I need an umbrella?
lineWidth: 3
---
start=>start: Leaving the house
clouds=>condition: Is it cloudy?
rain=>condition: Is rain forecast?
umbrella=>operation: Take the umbrella
go=>end: Off you go

start->clouds
clouds(yes)->rain
clouds(no)->go
rain(yes)->umbrella->go
rain(no)->go
```

## The code

````markdown
```{componentFlowchart}
---
title: Do I need an umbrella?
lineWidth: 3
---
start=>start: Leaving the house
clouds=>condition: Is it cloudy?
rain=>condition: Is rain forecast?
umbrella=>operation: Take the umbrella
go=>end: Off you go

start->clouds
clouds(yes)->rain
clouds(no)->go
rain(yes)->umbrella->go
rain(no)->go
```
````

## How to

- Write the flowchart in a fenced code block in the language `flowchart` or `flow`.
- First name each box: `name=>start:`, `operation:`, `condition:` or `end:`, followed by its text.
- Then connect the boxes with `->`; a condition branches with `(yes)` and `(no)`, which the page labels in its language.
- Name the block `{componentFlowchart}` to add a `title` or a `lineWidth` of its own, as above.
- flowchart.js comes from a content delivery network by default; you can also [host the diagram libraries yourself](/en/books/blyss/components/#host-diagram-libraries-yourself).

## Learn more

- [Flowcharts in the Documentation](/en/books/blyss/authoring/markdown-spice/#flowcharts)
