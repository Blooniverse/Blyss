export default {
  async render({ host }) {
    const seen = (globalThis.afm ??= {}).composition = [typeof host];
    for (const method of ["getWidget", "getModel"]) await host?.[method]("anywidget:1").then(() => seen.push("found"), () => seen.push("rejects"));
  }
};
