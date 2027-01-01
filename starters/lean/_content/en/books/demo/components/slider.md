---
title: Slider
description: Let visitors slide through a range of values with steps that you name, such as the stages of a project.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-components-slider
tags: [components, interactive, storytelling]
---

Turn a sequence into something visitors can touch: the slider runs from a start to an end. It marks the steps on the way, each with a name of yours. The slider suits the stages of a project, the levels of a course or the phases of a plan.

## See it

```{componentSlider}
---
title: Our website in twelve weeks
start: 0
end: 12
steps:
  - value: 0
    description: Kick-off
  - value: 3
    description: First drafts
  - value: 6
    description: Review
  - value: 9
    description: Translation
  - value: 12
    description: Launch
---

Drag the slider through the weeks of the project: the number shows the week, and the marks below name its stages.
```

## The code

````markdown
```{componentSlider}
---
title: Our website in twelve weeks
start: 0
end: 12
steps:
  - value: 0
    description: Kick-off
  - value: 3
    description: First drafts
  - value: 6
    description: Review
  - value: 9
    description: Translation
  - value: 12
    description: Launch
---

Drag the slider through the weeks of the project: the number shows the week, and the marks below name its stages.
```
````

## How to

- Write a block named `{componentSlider}` where the slider belongs.
- Set `start` and `end` as whole numbers: the slider starts halfway between them.
- List the `steps`, each with a `value` from `start` to `end` and a `description`.
- Write the text below the second `---`: it stands below the slider.

## Learn more

- [Blocks in the Documentation](/en/books/blyss/components/#blocks)
