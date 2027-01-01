/** @jsxImportSource preact */
/*! This file holds Preact 11.3.0, https://preactjs.com/, under the MIT License:
The MIT License (MIT)

Copyright (c) 2015-present Jason Miller

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
// The source of the widget in ../packing-list/packing-list.mjs: a list of things to pack, which visitors tick off,
// add and remove.
// Blyss makes nothing of a source in this directory, so that a website needs neither Preact nor esbuild to show the
// widget. After a change here, make the finished module anew, in the folder of the website:
//   npm install --no-save preact@11.3.0 esbuild@0.28.2
//   npx esbuild widgets/blyss/sources/packing-list.jsx --bundle --format=esm --jsx=automatic --minify --outfile=widgets/blyss/packing-list/packing-list.mjs
// The data of the widget are
// - title and items: the text above the list, and the names of the things on it;
// - packed and done: how many are packed, with {count} and {total}, and what stands there once all are;
// - add and button: the texts of the field for a further thing and of its button;
// - remove: what a screen reader calls the button that removes a thing, with {item}.
// Each can be left out: signs and numbers then take the place of the texts, and the title names the field.
import { render } from "preact";
import { useRef, useState } from "preact/hooks";

const fill = (text, values) => text.replace(/\{(\w+)\}/g, (all, name) => values[name] ?? all);

function PackingList({ title, items = [], packed = "{count} / {total}", done = packed, add, button = "+", remove = "× {item}" }) {
  const [things, setThings] = useState(() => items.map((name, id) => ({ id, name, isPacked: false })));
  const nextId = useRef(items.length);
  const field = useRef();
  const count = things.filter(({ isPacked }) => isPacked).length;
  const total = things.length;

  const toggle = id => setThings(things.map(thing => (thing.id === id ? { ...thing, isPacked: !thing.isPacked } : thing)));
  const removeThing = id => {
    setThings(things.filter(thing => thing.id !== id));
    field.current.focus(); // the button that had the focus has gone
  };
  const addThing = event => {
    event.preventDefault();
    const name = field.current.value.trim();
    if (name) setThings([...things, { id: nextId.current++, name, isPacked: false }]);
    field.current.value = "";
  };

  return <>
    <p class="title">{title}</p>
    <ul>
      {things.map(({ id, name, isPacked }) => <li key={id}>
        <label><input type="checkbox" checked={isPacked} onChange={() => toggle(id)} /> <span>{name}</span></label>
        <button type="button" class="remove" aria-label={fill(remove, { item: name })} onClick={() => removeThing(id)}>×</button>
      </li>)}
    </ul>
    <form onSubmit={addThing}>
      <label>{add} <input ref={field} aria-label={add ? undefined : title ?? "+"} maxLength={60} autocomplete="off" /></label>
      <button>{button}</button>
    </form>
    <progress value={count} max={total || 1} aria-hidden="true" />
    <p role="status">{fill(total > 0 && count === total ? done : packed, { count, total })}</p>
  </>;
}

export default {
  render({ model, el }) {
    const data = Object.fromEntries(["title", "items", "packed", "done", "add", "button", "remove"].map(name => [name, model.get(name)]));
    render(<PackingList {...data} />, el);
    return () => render(null, el);
  }
};
