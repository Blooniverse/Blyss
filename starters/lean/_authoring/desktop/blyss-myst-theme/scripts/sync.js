#!/usr/bin/env node
// Copies what this theme shares with the website around it, unchanged: the stylesheet, the scripts, the components and the
// words of the interface. Change these files in the website, then run this, so that the theme looks like the website:
//
//   node _authoring/desktop/blyss-myst-theme/scripts/sync.js [path/to/website]
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const website = resolve(process.argv[2] ?? join(root, "../../.."));
if (!existsSync(join(website, "blyss.config.js"))) {
  console.error(`There is no website of Blyss in ${website}: name its folder, as in "sync.js path/to/website".`);
  process.exit(1);
}

const scripts = ["book-navigation", "copy-markdown", "menu", "page-outline", "post-stream", "search", "zoom"];
const components = ["_shared", "shared", "componentAnywidget", "componentAudioPlayer", "componentGallery", "componentMediaPlayer",
  "componentMermaid", "componentSlider", "componentVideoPlayer"];

// What the website no longer has stays as it is here, as the theme needs all of it.
function copy(source, target) {
  if (!existsSync(source)) return;
  rmSync(target, { recursive: true, force: true });
  mkdirSync(dirname(target), { recursive: true });
  cpSync(source, target, { recursive: true });
}
for (const name of components) copy(join(website, "components", name), join(root, "components", name));
for (const name of scripts) copy(join(website, `static/assets/js/${name}.js`), join(root, `assets/js/${name}.js`));
copy(join(website, "static/assets/css/main.css"), join(root, "assets/css/main.css"));

// The front matter of the text of a component holds its words, one "name: text" on each line.
const wordsOf = file => Object.fromEntries((readFileSync(file, "utf8").split(/^---\r?$/m)[1] ?? "").split(/\r?\n/).filter(line => line.includes(":"))
  .map(line => [line.slice(0, line.indexOf(":")), line.slice(line.indexOf(":") + 1).trim().replace(/^"(.*)"$/, "$1")]));
const { default: config } = await import(pathToFileURL(join(website, "blyss.config.js")));
mkdirSync(join(root, "src/labels"), { recursive: true });
for (const [key, { labels }] of Object.entries(config.site.languages)) {
  const folder = join(website, "_content", key, "components");
  const names = existsSync(folder) ? readdirSync(folder).map(file => file.replace(/\.md$/, "")).filter(name => components.includes(name)).sort() : [];
  const file = join(root, `src/labels/${key}.json`);
  // A word that the website no longer has stays too.
  const before = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  const texts = Object.fromEntries(names.map(name => [name, { ...before.components?.[name], ...wordsOf(join(folder, `${name}.md`)) }]));
  writeFileSync(file, `${JSON.stringify({ ...before, ...labels, components: { ...before.components, ...texts } }, null, 2)}\n`);
}
console.log(`Copied the shared parts from ${website}`);
