export default {
  render({ model }) {
    const seen = (globalThis.afm ??= {}).model = [];
    model.on("change:value", () => seen.push(model.get("value")));
    model.on("change:other", () => seen.push("other"));
    model.set("value", 4);
    seen.push("set");
  }
};
