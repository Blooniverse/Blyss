// The libraries that read Markdown: marked for Markdown itself, Temml for formulas and highlight.js for code. Only
// this module names them, so that a browser can load the modules that read Markdown as they are: the build publishes
// them with a module of this name that names its copies of the libraries (see browser.js).
export { default as hljs } from "highlight.js";
export { Marked } from "marked";
export { default as temml } from "temml";

// A spike (see issue #159): with BLYSS_MARKDOWN=myst, myst-parser reads the Markdown in place of marked (see myst.js).
// The browser's module of this name lacks it, so that marked reads there.
export const readMyst = process.env.BLYSS_MARKDOWN === "myst" ? (await import("./myst.js")).readMyst : undefined;
