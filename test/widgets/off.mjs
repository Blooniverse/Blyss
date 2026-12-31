export default {
  render({ model }) {
    const seen = (globalThis.afm ??= {}).off = [];
    const listener = () => seen.push("change");
    model.on("change:value", listener);
    try { model.off("change:value", listener); } catch { seen.push("throws"); }
    model.set("value", 4);
    seen.push("set");
  }
};
