// Shows the widget of each component-anywidget once it comes near the window: only then does the browser load its
// module, from the URL of data-module, and its stylesheet, from that of data-css. The module follows the specification
// of anywidget (https://anywidget.dev/en/afm/) as of anywidget 0.11, and this script is its host, for all but widgets
// that use other widgets: it gives the module a model with the data of the widget and an element to fill, in a shadow
// root, so that the styles of the widget and those of the website stay apart. If the widget cannot be shown, the text of
// data-error tells why.

// The state of a widget. Nothing beyond the page keeps it: save_changes and send, which reach Python in a notebook, do
// nothing here.
class Model {
  #state;
  #listeners = new Map();

  constructor(state) { this.#state = state; }

  get(key) { return this.#state[key]; }

  set(key, value) {
    if (Object.is(this.#state[key], value)) return;
    this.#state[key] = value;
    for (const name of [`change:${key}`, "change"]) {
      for (const listener of [...this.#listeners.get(name) ?? []]) {
        try {
          listener();
        } catch (error) {
          reportError(error); // the others still learn of the change
        }
      }
    }
  }

  on(name, listener) {
    if (!this.#listeners.has(name)) this.#listeners.set(name, new Set());
    this.#listeners.get(name).add(listener);
  }

  // Without a listener, all of a name go, and without a name, those of every name.
  off(name, listener) {
    for (const key of name ? [name] : [...this.#listeners.keys()]) {
      if (listener) this.#listeners.get(key)?.delete(listener);
      else this.#listeners.delete(key);
    }
  }

  save_changes() {}

  send() {}
}

// A widget can ask its host for other widgets, which a notebook knows by an id, but no page does. The specification asks
// a host without them to refuse, rather than to give no host.
const refuse = async reference => {
  if (typeof reference !== "string" || !reference.startsWith("anywidget:")) throw new Error(`${JSON.stringify(reference)} is no reference to a widget, such as "anywidget:<id>".`);
  throw new Error(`Blyss does not support widgets that use other widgets, such as ${reference}.`);
};
const host = { getWidget: refuse, getModel: refuse };

// Runs a hook of a module. The function that it may return cleans up after it, once signal aborts.
async function run(hook, props, signal) {
  const result = await hook({ ...props, signal });
  if (typeof result !== "function") return;
  const cleanUp = async () => {
    try {
      await result();
    } catch (error) {
      reportError(error);
    }
  };
  if (signal.aborted) await cleanUp();
  else signal.addEventListener("abort", cleanUp, { once: true });
}

customElements.define("component-anywidget", class extends HTMLElement {
  #life; // aborts once the widget has gone from the page, or has failed

  connectedCallback() {
    // Without a module, there is nothing to show, and a widget that moves within the page is already set up.
    if (!this.dataset.module || this.#life) return;
    const life = this.#life = new AbortController();
    // The browser may report several changes at once, the oldest first.
    const observer = new IntersectionObserver(entries => {
      if (life.signal.aborted || !entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      this.#show(life.signal).catch(error => this.#fail(error, life));
    }, { rootMargin: "50%" });
    observer.observe(this);
    life.signal.addEventListener("abort", () => observer.disconnect());
  }

  disconnectedCallback() {
    // An element that moves is back at once.
    queueMicrotask(() => {
      if (this.isConnected || !this.#life) return;
      const life = this.#life;
      this.#life = undefined;
      life.abort();
    });
  }

  async #show(signal) {
    const { module, css, class: names } = this.dataset;
    this.querySelector('[role="alert"]')?.remove();
    const root = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    const element = Object.assign(document.createElement("div"), { className: names });
    root.replaceChildren(element);
    // The widget waits for its stylesheet, but shows without it if it cannot be loaded, as the page itself would.
    let styled;
    if (css) {
      const link = Object.assign(document.createElement("link"), { rel: "stylesheet", href: css });
      styled = new Promise(done => { for (const event of ["load", "error"]) link.addEventListener(event, done); });
      root.prepend(link);
    }
    const { default: exported } = await import(module);
    if (signal.aborted) return;
    const widget = typeof exported === "function" ? await exported() : exported;
    if (typeof widget?.render !== "function") throw new Error(`${module} exports no widget, whose default export has a function render.`);
    if (signal.aborted) return;
    const model = new Model(JSON.parse(this.querySelector("script").textContent));
    // What render has set up goes before what initialize has.
    const view = new AbortController();
    signal.addEventListener("abort", () => view.abort(signal.reason));
    await run(props => widget.initialize?.(props), { model }, signal);
    await styled;
    if (signal.aborted) return;
    await run(props => widget.render(props), { model, el: element, host }, view.signal);
  }

  #fail(error, life) {
    console.error(error);
    if (life.signal.aborted) return; // it has gone meanwhile
    life.abort();
    const alert = Object.assign(document.createElement("p"), { textContent: `${this.dataset.error} ${error?.message ?? error}`.trim() });
    alert.setAttribute("role", "alert");
    // The alert stands beside the shadow root, where the styles of the website reach it, and shows in its slot.
    this.shadowRoot.replaceChildren(document.createElement("slot"));
    this.append(alert);
  }
});
