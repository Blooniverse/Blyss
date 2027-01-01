---
title: Widgets with packages and React
description: Write widgets in JSX and Typescript, and with packages of npm, such as React, Preact, MUI or Material Web.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: blyss-widgets-packages
tags: [widgets, javascript, components, react, typescript]
---

A [widget](/en/books/blyss/components/#widgets) in plain Javascript needs no tools: Blyss publishes it as it is. This doc is for widgets that a browser cannot run by itself. The reason: they are written in JSX or Typescript, or use packages of npm. Blyss makes finished modules of them with [esbuild](https://esbuild.github.io/), a fast *bundler*. It puts a source together with all that it imports.

## Set it up

1. Install esbuild in the website, in the version that Blyss knows:

   ```bash
   npm install --save-exact esbuild@0.28.2
   ```

2. Put the source into `widgets/`, such as `widgets/counter.jsx`.
3. Name the finished module in the text, with the ending `.js`:

   ````markdown
   ```{anywidget} /widgets/counter.js
   { "label": "Cups", "value": 1 }
   ```
   ````

`npx blyss build` and `npm run dev` do the rest. A website without such sources needs no esbuild.

## Which files do what

| File in `widgets/` | What Blyss does with it |
| --- | --- |
| `counter.jsx`, `counter.tsx` or `counter.ts` | makes the module `/widgets/counter.js` of it |
| `counter/counter.jsx`, named after its directory | makes the module `/widgets/counter/counter.js` of it |
| `counter/label.ts`, with another name than its directory | nothing by itself: it is there for other sources to import |
| `recipe.mjs` or `recipe.js` | publishes it as it is, as Myst does: Javascript is a finished module |
| `counter.css` | publishes it as it is or, if `counter.jsx` imports it, with all that it imports |
| `types.d.ts` | nothing: it holds only types |

- **Javascript with packages**: let the name of its file end in `.jsx`, also if it holds no JSX. A browser cannot find a package by its name, and the build warns of a finished module that imports one. The text names `/widgets/counter.js` in both cases.
- **Helpers**: a *helper* is a source that only other sources import. Keep that of a single widget in the widget's own directory, such as `widgets/counter/format.ts`. Those of several widgets belong in `widgets/_shared/`: Blyss publishes nothing of a directory whose name starts with `_`. Elsewhere, Blyss would publish two kinds of helpers as if they were widgets: those directly in `widgets/` and those with the name of their directory, such as `parts/parts.ts`.
- **Shared packages**: what several widgets use, such as React, is published once, in `/widgets/blyss-shared/`, and loaded once.
- **Mistakes**: the build stops at an error in a source and names its file and its line, as does `npx blyss check`. A package that is missing is named with the command that installs it.
- **Types**: esbuild removes them without checking them; see [Check the types](#check-the-types).
- **Styles**: name the stylesheet in `:css:`, as in `:css: /widgets/counter.css`, also if the source imports it.
- **Images**: keep them in `static/` and name them by their URL, as in `url(../assets/img/cup.svg)` in a stylesheet. For a website [below a path](/en/books/blyss/deployment/#below-a-path), a relative URL such as this one is needed. Images that the stylesheet of a package names are published with it.
- **Fonts**: declare them with `@font-face` in the stylesheet of the website, as browsers ignore it in that of a widget.

## With packages, but without React

Many libraries offer *web components*: HTML elements of their own, which need no framework. This is `widgets/drinks.jsx` with two of [Material Web](https://material-web.dev/), after `npm install @material/web`:

```js
import "@material/web/button/filled-button.js";
import "@material/web/slider/slider.js";

export default {
  render({ model, el, signal }) {
    const slider = Object.assign(document.createElement("md-slider"), { min: 0, max: 10, labeled: true, value: model.get("value") });
    const button = document.createElement("md-filled-button");
    const show = () => { button.textContent = `${model.get("label")}: ${model.get("value")}`; };
    slider.addEventListener("input", () => model.set("value", slider.value), { signal });
    model.on("change:value", show);
    show();
    el.append(slider, button);
  }
};
```

Its data are a `label` and a `value`. The makers of Material Web only maintain it at present; other libraries of web components work in the same way.

## With React

Install React and the small package that connects it to widgets:

```bash
npm install react react-dom @anywidget/react
```

This is the whole of `widgets/counter.jsx`:

```jsx
import { Component, useState } from "react";
import { createRender, useModel } from "@anywidget/react";

function Counter() {
  const model = useModel();
  const [value, setValue] = useState(model.get("value"));
  if (value > 9) throw new Error("This widget counts to nine only.");
  return <button onClick={() => setValue(value + 1)}>{model.get("label")}: {value}</button>;
}

class Boundary extends Component {
  state = {};
  static getDerivedStateFromError(error) { return { error }; }
  render() { return this.state.error ? <p role="alert">{this.state.error.message}</p> : this.props.children; }
}

export default { render: createRender(() => <Boundary><Counter /></Boundary>) };
```

- **Data**: `useModel` gives the data of the text. Keep what changes in `useState`, as the counter does: a page saves no change anyway, and the widget then runs in Myst as well.
- **Errors**: React does not pass an error on, so that a widget would vanish without a word. The class `Boundary` shows its message instead.
- **Styles**: a widget stands in a *shadow root*, which the styles of the page do not reach. This also holds for libraries that write their styles into the page; see [MUI](#a-library-that-brings-its-styles-mui).

### Smaller with Preact

[Preact](https://preactjs.com/) does the same as React for most widgets, with about 8 kilobytes instead of 70 (compressed). The source stays as it is; only the packages differ:

```bash
npm install preact react@npm:@preact/compat react-dom@npm:@preact/compat @anywidget/react
```

### A library that brings its styles: MUI

[MUI](https://mui.com/) writes its styles into the head of the page and opens its menus at the page's end. Both lie outside the widget, but a few lines keep them within. This is `widgets/sizes.jsx`, after `npm install @mui/material @emotion/react @emotion/styled @emotion/cache`, with a list `sizes` and a `label` as its data:

```jsx
import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { createRender, useModel } from "@anywidget/react";
import { Button, MenuItem, Select } from "@mui/material";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { useState } from "react";

function Order() {
  const model = useModel();
  const sizes = model.get("sizes");
  const [size, setSize] = useState(sizes[0]);
  const [count, setCount] = useState(1);
  return <>
    <Select size="small" value={size} onChange={event => setSize(event.target.value)} inputProps={{ "aria-label": model.get("label") }}>
      {sizes.map(name => <MenuItem key={name} value={name}>{name}</MenuItem>)}
    </Select>
    <Button variant="contained" onClick={() => setCount(count + 1)}>{count} × {size}</Button>
  </>;
}

export default {
  render(props) {
    const [styles, root, menus] = ["div", "div", "div"].map(name => document.createElement(name));
    props.el.append(styles, root, menus);
    const cache = createCache({ key: "mui", container: styles });
    const inside = { defaultProps: { container: menus } };
    const theme = createTheme({ components: { MuiPopover: inside, MuiPopper: inside, MuiModal: inside } });
    return createRender(() => <CacheProvider value={cache}><ThemeProvider theme={theme}><Order /></ThemeProvider></CacheProvider>)({ ...props, el: root });
  }
};
```

The variable `styles` holds the element for the styles, and `menus` the one for the menus. MUI adds about 70 kilobytes (compressed) to React. Look at a smaller library first, or at a few lines of HTML.

## Check the types

Typescript itself checks the types, apart from the build:

1. Install it, for React with the types of React: `npm install --save-dev typescript @types/react @types/react-dom`.
2. Save this as `tsconfig.json` in the folder of the website:

   ```json
   {
     "compilerOptions": {
       "jsx": "react-jsx",
       "module": "esnext",
       "moduleResolution": "bundler",
       "target": "es2022",
       "strict": true,
       "noEmit": true
     },
     "include": ["widgets"]
   }
   ```

3. If a source imports a stylesheet, add the file `widgets/types.d.ts` with the line `declare module "*.css";`.
4. Run `npx tsc`. It writes nothing, and tells each mistake with its file and line.

The build reads `tsconfig.json` as well. Short names that you set in its `paths` therefore work in widgets too. Keep the value of `jsx`, however: with `react`, a widget lacks React and cannot be shown.

## One widget for Blyss and Myst

Myst publishes finished modules only. A widget for both tools is therefore made once by hand, and its name ends in `.mjs`:

1. Keep the source in a directory of another name, such as `widgets/sources/counter.jsx`. Blyss makes nothing of it there.
2. Make the finished module:

   ```bash
   npx esbuild widgets/sources/counter.jsx --bundle --format=esm --jsx=automatic --minify \
     --define:process.env.NODE_ENV='"production"' --outfile=widgets/counter.mjs
   ```

3. Name `/widgets/counter.mjs` in the text.

The starter shows a widget made in this way: a [packing list with Preact](/en/books/demo/widgets/packing-list/). Its source is in `widgets/blyss/sources/`.

Repeat the second step after each change of the source. Such a module holds all that it needs, also React. Two of them on one page therefore load React twice. A browser takes each name only once, so two modules with the same web component cannot stand on one page.
