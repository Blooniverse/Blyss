---
title: Widgets mit Paketen und React
description: Widgets in JSX und Typescript schreiben und mit Paketen von npm, etwa React, Preact, MUI oder Material Web.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: blyss-widgets-packages
tags: [widgets, javascript, komponenten, react, typescript]
---

Ein [Widget](/de/books/blyss/komponenten/#widgets) in einfachem Javascript braucht kein Werkzeug: Blyss veröffentlicht es unverändert. Dieses Dokument ist für Widgets, die ein Browser nicht von selbst ausführen kann. Der Grund: Sie sind in JSX oder Typescript geschrieben oder verwenden Pakete von npm. Blyss macht daraus fertige Module mit [esbuild](https://esbuild.github.io/), einem schnellen *Bundler*. Er fügt eine Quelle mit allem zusammen, was sie importiert.

## Einrichten

1. Installieren Sie esbuild in der Website, in der Version, die Blyss kennt:

   ```bash
   npm install --save-exact esbuild@0.28.2
   ```

2. Legen Sie die Quelle in `widgets/` ab, etwa `widgets/counter.jsx`.
3. Nennen Sie im Text das fertige Modul, mit der Endung `.js`:

   ````markdown
   ```{anywidget} /widgets/counter.js
   { "label": "Tassen", "value": 1 }
   ```
   ````

Den Rest erledigen `npx blyss build` und `npm run dev`. Eine Website ohne solche Quellen braucht kein esbuild.

## Welche Datei was tut

| Datei in `widgets/` | Was Blyss damit macht |
| --- | --- |
| `counter.jsx`, `counter.tsx` oder `counter.ts` | macht daraus das Modul `/widgets/counter.js` |
| `counter/counter.jsx`, benannt wie ihr Verzeichnis | macht daraus das Modul `/widgets/counter/counter.js` |
| `counter/label.ts`, anders benannt als ihr Verzeichnis | für sich nichts: Sie ist da, damit andere Quellen sie importieren |
| `recipe.mjs` oder `recipe.js` | veröffentlicht sie unverändert, wie Myst: Javascript ist ein fertiges Modul |
| `counter.css` | veröffentlicht sie unverändert oder, wenn `counter.jsx` sie importiert, mit allem, was sie importiert |
| `types.d.ts` | nichts: Sie enthält nur Typen |

- **Javascript mit Paketen**: Lassen Sie den Namen der Datei auf `.jsx` enden, auch wenn sie kein JSX enthält. Ein Browser findet ein Paket nicht über seinen Namen. Der Build warnt vor einem fertigen Modul, das eines importiert. Der Text nennt in beiden Fällen `/widgets/counter.js`.
- **Hilfsdateien**: Eine *Hilfsdatei* ist eine Quelle, die nur andere Quellen importieren. Die eines einzelnen Widgets gehört in dessen eigenes Verzeichnis, etwa `widgets/counter/format.ts`. Die mehrerer Widgets gehören in `widgets/_shared/`: Aus einem Verzeichnis, dessen Name mit `_` beginnt, veröffentlicht Blyss nichts. Anderswo würde Blyss zwei Arten von Hilfsdateien wie Widgets veröffentlichen: solche direkt in `widgets/` und solche mit dem Namen ihres Verzeichnisses, etwa `parts/parts.ts`.
- **Gemeinsame Pakete**: Was mehrere Widgets verwenden, etwa React, wird einmal in `/widgets/blyss-shared/` veröffentlicht und einmal geladen.
- **Fehler**: Bei einem Fehler in einer Quelle hält der Build an und nennt ihre Datei und Zeile, ebenso `npx blyss check`. Fehlt ein Paket, nennt er den Befehl, der es installiert.
- **Typen**: esbuild entfernt sie, ohne sie zu prüfen; siehe [Die Typen prüfen](#die-typen-prüfen).
- **Stile**: Nennen Sie das Stylesheet in `:css:`, wie in `:css: /widgets/counter.css`, auch wenn die Quelle es importiert.
- **Bilder**: Bewahren Sie sie in `static/` auf und nennen Sie sie mit ihrer URL, in einem Stylesheet etwa mit `url(../assets/img/cup.svg)`. Für eine Website [unterhalb eines Pfads](/de/books/blyss/bereitstellung/#unterhalb-eines-pfads) ist eine solche relative URL nötig. Nennt das Stylesheet eines Pakets Bilder, werden sie mit ihm veröffentlicht.
- **Schriften**: Deklarieren Sie sie mit `@font-face` im Stylesheet der Website, denn in dem eines Widgets beachten Browser es nicht.

## Mit Paketen, aber ohne React

Viele Bibliotheken bieten *Webkomponenten*: eigene HTML-Elemente, die kein Framework brauchen. Das ist `widgets/drinks.jsx` mit zweien von [Material Web](https://material-web.dev/), nach `npm install @material/web`:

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

Seine Daten sind ein `label` und ein `value`. Material Web wird von seinen Entwicklerinnen und Entwicklern derzeit nur gepflegt; andere Bibliotheken von Webkomponenten funktionieren genauso.

## Mit React

Installieren Sie React und das kleine Paket, das es mit Widgets verbindet:

```bash
npm install react react-dom @anywidget/react
```

Das ist die ganze Datei `widgets/counter.jsx`:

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

- **Daten**: `useModel` liefert die Daten des Textes. Bewahren Sie in `useState` auf, was sich ändert, wie der Zähler es tut: Eine Seite speichert ohnehin keine Änderung, und das Widget läuft dann auch in Myst.
- **Fehler**: React gibt einen Fehler nicht weiter, sodass ein Widget wortlos verschwinden würde. Die Klasse `Boundary` zeigt stattdessen seine Meldung.
- **Stile**: Ein Widget steht in einem *Shadow Root*, den die Stile der Seite nicht erreichen. Das gilt auch für Bibliotheken, die ihre Stile in die Seite schreiben; siehe [MUI](#eine-bibliothek-die-ihre-stile-mitbringt-mui).

### Kleiner mit Preact

[Preact](https://preactjs.com/) leistet für die meisten Widgets dasselbe wie React, mit rund 8 statt 70 Kilobyte (komprimiert). Die Quelle bleibt, wie sie ist; nur die Pakete sind andere:

```bash
npm install preact react@npm:@preact/compat react-dom@npm:@preact/compat @anywidget/react
```

### Eine Bibliothek, die ihre Stile mitbringt: MUI

[MUI](https://mui.com/) schreibt seine Stile in den Kopf der Seite und öffnet seine Menüs an deren Ende. Beides liegt außerhalb des Widgets, doch wenige Zeilen halten es darin. Das ist `widgets/sizes.jsx`, nach `npm install @mui/material @emotion/react @emotion/styled @emotion/cache`, mit einer Liste `sizes` und einem `label` als Daten:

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

Die Variable `styles` enthält das Element für die Stile und `menus` das für die Menüs. MUI fügt React rund 70 Kilobyte hinzu (komprimiert). Sehen Sie sich zuerst eine kleinere Bibliothek an, oder ein paar Zeilen HTML.

## Die Typen prüfen

Die Typen prüft Typescript selbst, getrennt vom Build:

1. Installieren Sie es, für React mit den Typen von React: `npm install --save-dev typescript @types/react @types/react-dom`.
2. Speichern Sie das als `tsconfig.json` im Ordner der Website:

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

3. Wenn eine Quelle ein Stylesheet importiert, legen Sie die Datei `widgets/types.d.ts` mit der Zeile `declare module "*.css";` an.
4. Führen Sie `npx tsc` aus. Der Befehl schreibt nichts und nennt jeden Fehler mit Datei und Zeile.

Auch der Build liest `tsconfig.json`. Ihre kurzen Namen unter `paths` funktionieren deshalb auch in Widgets. Behalten Sie aber den Wert von `jsx` bei: Mit `react` fehlt einem Widget React, und es lässt sich nicht anzeigen.

## Ein Widget für Blyss und Myst

Myst veröffentlicht nur fertige Module. Ein Widget für beide Werkzeuge wird deshalb einmal von Hand gemacht, und sein Name endet auf `.mjs`:

1. Bewahren Sie die Quelle in einem Verzeichnis mit anderem Namen auf, etwa `widgets/sources/counter.jsx`. Dort macht Blyss nichts daraus.
2. Machen Sie das fertige Modul:

   ```bash
   npx esbuild widgets/sources/counter.jsx --bundle --format=esm --jsx=automatic --minify \
     --define:process.env.NODE_ENV='"production"' --outfile=widgets/counter.mjs
   ```

3. Nennen Sie im Text `/widgets/counter.mjs`.

Der Starter zeigt ein so gemachtes Widget: eine [Packliste mit Preact](/de/books/demo/widgets/packliste/). Seine Quelle liegt in `widgets/blyss/sources/`.

Wiederholen Sie den zweiten Schritt nach jeder Änderung der Quelle. Ein solches Modul enthält alles, was es braucht, auch React. Zwei davon auf einer Seite laden React deshalb zweimal. Ein Browser nimmt jeden Namen nur einmal an, deshalb können zwei Module mit derselben Webkomponente nicht auf einer Seite stehen.
