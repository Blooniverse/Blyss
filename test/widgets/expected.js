// What each widget beside this file records in globalThis.afm, by its name, in Blyss and in the theme of Myst, with the
// data { "value": 3 } and once it has gone from the page. Each covers one part of the specification of anywidget
// (https://anywidget.dev/en/afm/) as of anywidget 0.11, and runs unchanged in both: test/widgets.test.js runs them in
// the host of Blyss, scripts/compare-widgets.js in both hosts with Chrome. The docs of the starter state the same in
// "What a widget can rely on", in each language.
export const data = { value: 3 };

export const expected = {
  render: { blyss: [true, 3, undefined, "cleaned"], myst: [true, 3, undefined, "cleaned"] },
  model: { blyss: [4, "set"], myst: [4, "set"] },
  arguments: { blyss: [0], myst: [1] },
  unchanged: { blyss: ["set"], myst: ["set", "change"] },
  initialize: { blyss: ["initialize", "render", 4, "cleaned"], myst: ["initialize", "render", 4, "cleaned"] },
  factory: { blyss: ["render"], myst: [] },
  signal: { blyss: ["object", "aborted"], myst: ["undefined"] },
  off: { blyss: ["set"], myst: ["throws", "change", "set"] },
  "save-changes": { blyss: [4], myst: ["throws", 4] },
  send: { blyss: ["sent"], myst: ["throws", "sent"] },
  composition: { blyss: ["object", "rejects", "rejects"], myst: ["undefined"] },
  exports: { blyss: ["render", false], myst: ["render", false] }
};

// The errors on the page with all of these widgets that none of them catches; one from a widget starts with its name.
// Myst calls what initialize has returned once the widget goes, even if it is an object, as that of exports.mjs.
export const errors = { blyss: [], myst: ["TypeError: it is not a function"] };
