import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { escapeHtml } from "./html.js";

// The components are those of Blyss (see scripts/sync.js): each folder holds a template, a module that fills
// it from its settings and its text, and what the browser loads.
const directory = join(dirname(fileURLToPath(import.meta.url)), "../components");
const names = ["componentAnywidget", "componentAudioPlayer", "componentGallery", "componentMediaPlayer", "componentMermaid", "componentSlider",
  "componentVideoPlayer"];
const loaded = new Map(await Promise.all(names.map(async name => [name, {
  template: readFileSync(join(directory, name, `${name}.html`), "utf8").replaceAll('="/components/', '="/blyss-theme/components/'),
  // That of the widgets reads files of a website of Blyss, so widgetSettings below takes its place.
  fill: name === "componentAnywidget" ? ({ settings }) => settings : (await import(`../components/${name}/${name}.data.js`)).default
}])));

export const isComponent = name => loaded.has(name);

// The HTML of a component. content is its text in HTML, and words are those of its language for its buttons.
export function renderComponent(name, { settings = {}, content = "", words = {}, language, id, file }) {
  const { template, fill } = loaded.get(name);
  const { title, ...rest } = settings;
  const refuse = (setting, value, expected) => new Error(`${file}: {${name}} cannot use ${setting} ${JSON.stringify(value)}, which must be ${expected}.`);
  const values = {
    ...Object.fromEntries(Object.entries(words).map(([key, text]) => [key, escapeHtml(text)])), id, content,
    ...fill({ settings: title === undefined ? rest : { ...rest, title }, content, frontMatter: { ...words, ...(title === undefined ? {} : { title }) },
      languageKey: language, escapeHtml, refuse, basePath: "" })
  };
  return `${template.replace(/\{\{(\w+)\}\}/g, (marker, key) => String(values[key] ?? ""))}\n`;
}

// Myst has already read a widget: its module, its stylesheet and its data are files and values of the page.
export const widgetSettings = ({ esm, css, model, class: names }) => ({
  module: escapeHtml(esm), css: escapeHtml(css ?? ""), class: escapeHtml(names ?? ""),
  // The data lie in a script element, which "</script>" would end.
  data: JSON.stringify(model ?? {}).replaceAll("<", "\\u003c")
});
