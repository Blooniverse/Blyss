export default {
  render({ model, el }) {
    const seen = (globalThis.afm ??= {}).render = [];
    el.append(document.createElement("p"));
    seen.push(el instanceof HTMLElement, model.get("value"), model.get("missing"));
    return () => seen.push("cleaned");
  }
};
