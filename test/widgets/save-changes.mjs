export default {
  render({ model }) {
    const seen = (globalThis.afm ??= {})["save-changes"] = [];
    model.set("value", 4);
    try { model.save_changes(); } catch { seen.push("throws"); }
    seen.push(model.get("value"));
  }
};
