// AFM leaves open whether a value that stays the same counts as a change.
export default {
  render({ model }) {
    const seen = (globalThis.afm ??= {}).unchanged = ["set"];
    model.on("change:value", () => seen.push("change"));
    model.set("value", model.get("value"));
  }
};
