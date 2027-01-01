# Shared helpers

A place for the sources (`.ts`, `.tsx` or `.jsx`) that several of your widgets import. A widget such as `widgets/counter/counter.tsx` imports `widgets/_shared/format.ts` in this way:

```ts
import { format } from "../_shared/format";
```

- Blyss publishes nothing of this directory, as its name starts with `_`. Blyss bundles what a source imports from it into the finished module. If several widgets import the same helper, they share one file in `/widgets/blyss-shared/`.
- Finished modules (`.mjs` or `.js`) cannot import from here: a browser would not find the file.
- A helper of a single widget lies beside it in the widget's own directory, such as `widgets/counter/format.ts`. Directly in `widgets/`, Blyss would publish it as if it were a widget.
- Keep images in `static/`.

You can delete this directory if you don't need it. The book on Blyss explains more: [Widgets with packages and React](../../_content/en/books/blyss/components/widgets-with-packages.md).
