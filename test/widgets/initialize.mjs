let seen;
export default {
  async initialize({ model }) {
    seen = (globalThis.afm ??= {}).initialize = [];
    await null;
    model.set("value", 4);
    seen.push("initialize");
    return () => seen.push("cleaned");
  },
  render({ model }) { seen.push("render", model.get("value")); }
};
