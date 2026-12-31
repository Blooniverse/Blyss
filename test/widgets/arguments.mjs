// AFM gives a listener no argument.
export default {
  render({ model }) {
    const seen = (globalThis.afm ??= {}).arguments = [];
    model.on("change:value", (...given) => seen.push(given.length));
    model.set("value", 4);
  }
};
