---
title: "Widgets that travel: what a standard promises, and what it takes"
description: The same widget should run in Blyss, in Myst and in Jupyter. We tried twelve small ones and wrote down what holds.
date: 2026-12-31
authors:
  - name: Blooniverse
    by: organization
translationKey: 261231-widgets-that-travel
tags: [blyss, markdown]
---

Write a small interactive program once, and use it everywhere: on a website, in a scientific article, in a notebook. That is the promise behind the *widgets* of [anywidget](https://anywidget.dev/). Blyss shows such widgets with the same directive as [Myst](https://mystmd.org/guide/widgets), `{anywidget}`.

But does the same directive mean the same behaviour? It does not, at least not by itself. This post tells what we checked, what we found, and how to write a widget that travels.

## A plug is not yet power

Think of a travel adapter. If the plug fits the socket, that is a good start. Whether your hairdryer works also depends on what comes out of the wall.

With widgets, it is the same. There are three questions, and only the first is about the plug:

1. **How does a text name a widget?** This is the directive: it holds the path of the module, a stylesheet and the first data.
2. **What does the widget get when it runs?** This is the contract between the module and the page: a model with the data, an element to fill, and a sign when it is time to clean up.
3. **Which part of the contract does a tool keep?** This is the claim, and it should be one that you can check.

Blyss had an answer to the first question and code for the second. The third was open. Our docs said that widgets "follow the specification of anywidget" but not which version, nor what was missing.

## What the contract says

The [specification](https://anywidget.dev/en/afm/) is short and readable. At its heart is a module such as this one:

```js
export default {
  render({ model, el }) {
    const button = document.createElement("button");
    const show = () => { button.textContent = `Guests: ${model.get("value")}`; };
    button.addEventListener("click", () => model.set("value", model.get("value") + 1));
    model.on("change:value", show);
    show();
    el.append(button);
    return () => button.remove();
  }
};
```

It reads a value, changes it, listens to its changes and cleans up at the end. Many widgets never need more.

The specification has grown since. As of anywidget 0.11, a widget also gets a `signal` that tells when it has gone. It can even ask for other widgets and use them, as a dashboard uses its sliders. Older widgets stay valid, but a tool that wants to support everything has more to do.

## Twelve small witnesses

Reading source code tells what should happen. We wanted to see it and therefore wrote twelve tiny widgets, each for one part of the contract. One calls `off`, one waits for `signal`, one asks for another widget. Each writes down what happens to it.

The same files then ran with the same Markdown in a website of Blyss and in one of Myst – in a real Chrome. This is the result:

| Part of the contract | Blyss | Theme of Myst |
| --- | --- | --- |
| Show something, read and change data, listen to changes | yes | yes |
| Prepare with `initialize`, clean up with a returned function | yes | yes |
| Export a function instead of an object | yes | no |
| `signal` | yes | no |
| Stop listening with `off` | yes | no |
| `save_changes` and `send`, which reach Python in a notebook | do nothing | throw an error |
| Use other widgets | no | no |

This is a snapshot of 31 December 2026, with `mystmd` 1.15.0. Myst calls its widgets experimental, and the table may soon look better. [What a widget can rely on](/en/books/blyss/components/#what-a-widget-can-rely-on) has every detail.

### A surprise on the way

In the first run, two results were wrong: in Myst, no widget cleaned up after itself. The source code said that it should.

Both were right. A finished website of Myst loads each page anew when you follow a link. The old page is gone, and nothing is left to clean up. The live server of Myst swaps only the content of the page, and there the widgets do clean up. We had tested the one and read about the other. Without the trial, our table would have been true for only one of the two.

## What Blyss promises now

**Blyss supports the part of anywidget 0.11 that a single widget needs for itself.** That is less than the whole specification, and we say so.

Widgets that use other widgets are the part that is missing. A notebook knows each widget by an id. A page of Markdown has no such ids, and Myst has no way to write them yet. We could invent one, but then a text would work only in Blyss. That is the opposite of what a standard is for. A widget that asks for another one now gets an error that names the reason.

`save_changes` and `send` are a different matter. They carry data to Python, and no Python runs behind a static page. Blyss accepts both calls and does nothing, so that a widget from a notebook does not break.

## Five rules for a widget that travels

1. **Export an object** with `render`, not a function that returns one.
2. **Ask the model** for the new value in a listener. Do not rely on an argument: Blyss gives none, and Myst gives an event.
3. **Return a function that cleans up**. Both tools call it, while `signal` is still missing in Myst.
4. **Protect `save_changes`** if your widget also runs in Jupyter: `try { model.save_changes(); } catch {}`.
5. **Put everything into one file**, as Myst copies only the module that the text names.

The recipe of the starter keeps to these rules. Change the number of servings:

```{anywidget} /widgets/blyss/recipe/recipe.mjs
:css: /widgets/blyss/recipe/recipe.css

{
  "title": "Punch without alcohol for New Year's Eve",
  "label": "Glasses",
  "servings": 6,
  "ingredients": [
    { "name": "apple juice", "amount": 1, "unit": "l" },
    { "name": "black tea", "amount": 0.5, "unit": "l" },
    { "name": "oranges", "amount": 2 },
    { "name": "cinnamon sticks", "amount": 3 },
    { "name": "a few cloves" }
  ]
}
```

React adds one more point: its bridge `@anywidget/react` calls `save_changes` whenever the widget changes a value of the model. In the theme of Myst, this makes the widget vanish. Plain `useState` avoids it, as [Widgets with packages and React](/en/books/blyss/components/widgets-with-packages/) shows.

## How it stays true

A table in a book grows old. Two things keep this one honest:

- **With every change to Blyss**, the twelve widgets run in its tests. A broken promise stops the change.
- **Before every release**, a script runs them in Blyss and in Myst with its newest theme. It reports each difference. If Myst learns something new, we will notice and correct the table.

The [widgets and the expected results](https://github.com/Blooniverse/Blyss/tree/main/test/widgets) are open to all. Do you work on another tool that shows such widgets? Take them and try yours.

## What comes next

Widgets that use other widgets stay [under consideration](/en/books/myst/roadmap/#under-consideration). The step makes sense once there is a common way to write them in Markdown. Until then, a smaller promise that holds is worth more than a large one that nobody has checked.

Would you like to start? [Write a widget](/en/books/blyss/components/#write-a-widget) needs one file and a few lines, and the [Demo Book](/en/books/demo/widgets/) shows what can grow from them.
