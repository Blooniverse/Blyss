import { cp, readdir, readFile, stat } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { pathToFileURL } from "node:url";
import { BlyssError } from "../errors.js";
import { publishRenderer, readRenderer } from "./browser.js";
import { isDirective, recentPosts } from "./directives.js";
import { renderDocument, renderMarkdown, withoutSources } from "./markdown.js";
import { isPublished } from "./paths.js";
import { applyTemplate, escapeHtml, labelValues } from "./render.js";
import { basePathOf, refuse } from "./settings.js";
import { splitTexts } from "./texts.js";

// Texts, numbers and truth values become placeholders; lists and objects are left to the component's data file.
function scalars(values = {}) {
  return Object.fromEntries(Object.entries(values)
    .filter(([, value]) => ["string", "number", "boolean"].includes(typeof value))
    .map(([key, value]) => [key, escapeHtml(value)]));
}

// The options of a directive set settings of its component: a value that is JSON, such as 5, true or [1, 2], is
// taken as such, and any other value as a text, without the quotes around it. So are the values of a list and of a
// group of fields, which hold a setting such as the steps of the slider.
function settingsOf({ written, metadata }) {
  const typed = (value, text) => {
    if (Array.isArray(value)) return value.map((item, index) => typed(item, text[index]));
    if (typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, typed(item, text[key])]));
    try {
      return JSON.parse(value);
    } catch {
      return text;
    }
  };
  return typed(written, metadata);
}

// A component's optional data file checks its settings and returns further values for its template. It can also
// - name the languages of the fenced code blocks that the component shows, with export const languages = ["mermaid"];
// - tell that the text of the component is code or data and no Markdown, with export const code = true, as it is for a
//   component that names languages;
// - name directives that the component serves beside the one of its own name, such as those of MyST, with
//   export const directives = [{ name: "anywidget", arg: "module", options: ["css"], ignores: ["label"] }]: arg is the
//   setting that the text after the name of the directive sets, options are the settings that the directive can have,
//   any without them, and ignores are options of MyST that change nothing, of which the build warns;
// - ask for the renderer of Blyss in the browser, with export const renderer = true (see browser.js).
async function importData(file, location) {
  const url = pathToFileURL(file).href;
  let data;
  let languages;
  let code;
  let directives;
  let renderer;
  try {
    ({ default: data, languages = [], code = languages?.length > 0, directives = [], renderer = false } = await import(url));
  } catch (error) {
    // Only the data file itself may be missing, not a module it imports.
    if (error?.code === "ERR_MODULE_NOT_FOUND" && error.url === url) {
      return { data: () => ({}), languages: [], code: false, directives: [], renderer: false };
    }
    throw error;
  }
  if (typeof data !== "function") {
    throw new BlyssError(`Cannot build ${location}: its default export must be a function that returns values for the template.`);
  }
  if (!Array.isArray(languages) || !languages.every(language => typeof language === "string" && /^\S+$/.test(language))) {
    throw new BlyssError(`Cannot build ${location}: its languages must be a list of the languages of the code blocks that ` +
      'the component shows, each without a space, such as ["mermaid"].');
  }
  if (typeof code !== "boolean" || (languages.length && !code)) {
    throw new BlyssError(`Cannot build ${location}: its code must be true or false, and true with languages. With true, the text ` +
      "of the component is code or data, which it gets as it is written, and no Markdown.");
  }
  const isNames = value => value === undefined || (Array.isArray(value) && value.every(name => typeof name === "string"));
  if (!Array.isArray(directives) || !directives.every(directive => typeof directive?.name === "string" && /^[a-zA-Z][a-zA-Z0-9-]*$/.test(directive.name) &&
    ["undefined", "string"].includes(typeof directive.arg) && isNames(directive.options) && isNames(directive.ignores))) {
    throw new BlyssError(`Cannot build ${location}: its directives must be a list of the directives that the component serves, each with ` +
      'its name and, if it has them, arg, options and ignores, such as [{ name: "anywidget", arg: "module", options: ["css"] }].');
  }
  if (typeof renderer !== "boolean") {
    throw new BlyssError(`Cannot build ${location}: its renderer must be true or false. With true, the build publishes ` +
      "the renderer of Blyss with the website, for a script of the component that reads Markdown in the browser.");
  }
  return { data, languages, code, directives, renderer };
}

// A component is a directory components/<name>/ with a template, <name>.html, which {{<name>}} shows in the templates
// of the website and the directive {<name>} in its Markdown. The placeholders of that template are, each replacing an earlier one of its
// name:
// - {{baseUrl}}: the URL of the website, site.baseUrl, with which a script tells the links to other websites apart
//   (see withExternalLinks in html.js);
// - {{basePath}}: the path below which the website is hosted, for the URLs that the component writes outside href
//   and src, which get that path by themselves (see withBasePath in build.js); the data file receives it as well;
// - {{<key>Label}}: the labels of the page's language;
// - {{<setting>}}: the component's settings, components.<name> in blyss.config.js;
// - {{<field>}} and {{content}}: the front matter and the text of _content/<language>/components/<name>.md;
// - the values that its data file, <name>.data.js, returns for these settings, that front matter, that text and the
//   texts that its ### headings start;
// - {{id}}: unique on the page, for the ids of its elements.
// In Markdown, a directive can give the component a text and settings of its own, its body and its options, in place of
// that file and of blyss.config.js (see valuesOf below). The pages, the fragments and the regions show components in
// this way (see componentsIn in render.js), but not the text of a component.
// A component whose data file names languages shows the fenced code blocks in these languages, each as an instance
// with the code as its text. Its text is code wherever it comes from: {{content}} is that code, escaped for HTML.
// A component whose data file asks for the renderer has it at /components/blyss-renderer/, where a script of the
// component finds the modules that read Markdown, to read in the browser what a visitor writes there.
// Every other file of the directory, such as a stylesheet or a script, is published at /components/<name>/, unless
// its name or that of one of its directories starts with a dot or an underscore (see isPublished above).
// The directory components/shared/ is no component: it needs no template, and its files are published at
// /components/shared/ in the same way, for the scripts and the stylesheets that several components load.
const sharedDirectory = "shared";

// files finds the files that a component's settings name (see files.js).
export async function loadComponents(projectDir, config, directory, texts, files) {
  const location = relative(projectDir, directory);
  const entries = await readdir(directory, { withFileTypes: true }).catch(error => {
    if (error.code === "ENOENT") return [];
    throw error;
  });
  const components = new Map();
  const languages = new Map(); // the component that shows the code blocks of each language
  // What each directive that shows a component or the newest posts in Markdown shows (see component in directives.js).
  const names = new Map([[recentPosts, { component: recentPosts }]]);
  const served = []; // the directives that the components serve beside those of their own names
  let inBrowser = false; // whether a component asks for the renderer of Blyss in the browser
  let shared; // the path of components/shared/, if the website has it
  // Sorted names make the build independent of the file system. A directory whose name starts with a dot or an
  // underscore is no component: it can hold what the data files of several components import.
  for (const name of entries.filter(entry => entry.isDirectory() && isPublished(entry.name)).map(entry => entry.name).sort()) {
    const path = join(directory, name);
    if (name === sharedDirectory) {
      if (await stat(join(path, `${name}.html`)).then(() => true, () => false)) {
        throw new BlyssError(`Cannot build ${join(location, name)}: it holds the files that several components share, so it is ` +
          `no component and its template, ${name}.html, is not used. Give the component another name.`);
      }
      shared = path;
      continue;
    }
    if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(name)) {
      throw new BlyssError(`Cannot build ${join(location, name)}: templates use its name as a placeholder, so it must start with a ` +
        "Latin letter and contain only Latin letters and digits, such as componentSlider.");
    }
    if (isDirective(name) || name === recentPosts) {
      throw new BlyssError(`Cannot build ${join(location, name)}: a component is a directive of its name in Markdown, but {${name}} ` +
        "is one of Blyss already. Give the component another name, such as " +
        `component${name[0].toUpperCase()}${name.slice(1)}.`);
    }
    const template = await readFile(join(path, `${name}.html`), "utf8").catch(error => {
      if (error.code !== "ENOENT") throw error;
      throw new BlyssError(`Cannot build ${join(location, name)}: a component needs a template, ${name}.html.`);
    });
    const { data, languages: shown, code, directives, renderer } = await importData(join(path, `${name}.data.js`), join(location, name, `${name}.data.js`));
    inBrowser ||= renderer;
    for (const language of shown) {
      if (languages.has(language) && languages.get(language) !== name) {
        throw new BlyssError(`Cannot build ${join(location, name)}: ${languages.get(language)} already shows the code blocks in "${language}".`);
      }
      languages.set(language, name);
    }
    components.set(name, { path, template, data, code, values: {} });
    names.set(name, { component: name });
    served.push(...directives.map(directive => ({ ...directive, component: name })));
  }
  for (const directive of served) {
    const { name, component } = directive;
    const owner = isDirective(name) || name === recentPosts ? "Blyss" : names.get(name)?.component;
    if (owner) {
      throw new BlyssError(`Cannot build ${join(location, component, `${component}.data.js`)}: its directives name {${name}}, ` +
        `which is a directive of ${owner} already.`);
    }
    names.set(name, directive);
  }

  // The renderer of Blyss for the browser, if a component asks for it.
  const renderer = inBrowser ? await readRenderer() : undefined;

  // A component used to have a variant for the hero and one for the overlay, <name>Hero and <name>Overlay, which
  // hero.md and overlay.md have replaced: what to write instead of such a name, if name is one.
  function former(name) {
    const [, component] = /^(.+)(?:Hero|Overlay)$/.exec(name) ?? [];
    return components.has(component) && !components.has(name)
      ? `${name} was a variant of ${component}, and components have no variants any more.\nWrite ${component} instead: ` +
        "a block gives it a text and settings of its own, also in hero.md and overlay.md"
      : "";
  }

  // What is wrong with the name of a component, if anything.
  const unknown = name => (components.has(name) ? "" : former(name) || (name === sharedDirectory
    ? `${location}/${name}/ holds the files that several components share and is no component`
    : `there is no component "${name}" in ${location}/`));

  const settings = config.components ?? {};
  const basePath = basePathOf(config);
  for (const name of Object.keys(settings)) {
    if (unknown(name)) throw new BlyssError(`Cannot use components.${name}: ${unknown(name)}.`);
  }
  for (const { sourceFile, name } of texts) {
    if (unknown(name)) throw new BlyssError(`Cannot build ${relative(projectDir, sourceFile)}: ${unknown(name)}.`);
  }

  // The values of a component's template in a language: for the component's text or, given what a directive in the
  // Markdown of file holds, its own (see component in directives.js), for that directive. Its options add to the front
  // matter of the component's text and set settings in place of blyss.config.js, and its body, if it has one, replaces
  // the component's text.
  async function valuesOf(name, languageKey, own, file) {
    const text = texts.find(text => text.name === name && text.languageKey === languageKey);
    const metadata = { ...text?.metadata, ...own?.metadata };
    const [markdown, origin] = own?.markdown.trim() ? [own.markdown, file] : [text?.markdown ?? "", text && relative(projectDir, text.sourceFile)];
    const ownSettings = { ...settings[name], ...(own && settingsOf(own)) };
    const { data, code } = components.get(name);
    const { labels } = config.site.languages[languageKey];
    // Where the relative path in a setting starts: at the text that sets it, or at the folder of the website if
    // blyss.config.js does. If several set it, the value tells whose it is.
    const directoryOf = (setting, value) => {
      const origins = [[own?.metadata, dirname(file ?? "")], [settings[name], "."], [text?.metadata, dirname(text?.sourceFile ?? "")]]
        .filter(([values]) => Object.hasOwn(values ?? {}, setting));
      const [, directory] = origins.find(([values]) => values[setting] === value) ?? origins[0] ?? [undefined, own ? dirname(file) : "."];
      return directory;
    };
    const refuseSetting = (setting, value, requirement) => (own === undefined
      ? refuse(`components.${name}.${setting}`, value, requirement)
      : new BlyssError(`Cannot build ${file}: its {${own.directive ?? name}} block cannot use ${setting} ${JSON.stringify(value)}, ` +
        `which must be ${requirement}.`));
    const content = code ? escapeHtml(markdown.replace(/^\n+|\s+$/g, "")) : renderMarkdown(markdown, origin, labels);
    return {
      baseUrl: escapeHtml(config.site.baseUrl),
      basePath: escapeHtml(basePath),
      ...labelValues(labels),
      ...scalars(ownSettings),
      ...scalars(metadata),
      content,
      ...await data({
        settings: ownSettings, languageKey, content, texts: code ? [] : splitTexts(markdown, origin, labels).texts, source: markdown,
        frontMatter: metadata, escapeHtml, basePath, labels,
        // Whether a block in a text shows the component, and not the component as it is, which every build prepares.
        block: own !== undefined,
        // Reads a text like that of a page, of a post or of a doc, as the renderer does in the browser: a citation stays as
        // it is written.
        renderDocument: text => renderDocument(text, origin ?? join(location, name), withoutSources(labels)),
        refuse: refuseSetting,
        // The URL of the file that a setting names, as MyST finds it, or that of another website (see find in files.js).
        // The path of a website that is hosted below one is not part of it. With { module: true }, a browser has to be
        // able to run the file.
        async urlOf(setting, value, options) {
          const { url, requirement } = await files.find(value, directoryOf(setting, value), options);
          if (requirement) throw refuseSetting(setting, value, requirement);
          return url;
        }
      })
    };
  }

  // The values of every language are prepared at once, so that invalid settings stop the build before it writes.
  for (const [name, { values }] of components) {
    for (const languageKey of Object.keys(config.site.languages)) {
      values[languageKey] = await valuesOf(name, languageKey);
    }
  }

  return {
    unknown,
    former,
    languages,
    names,
    valuesOf,
    // The placeholders of one page in a language: {{<name>}} shows a component, counted for its {{id}}. Called with the
    // values that valuesOf made of a directive, it shows the component with these.
    placeholders(languageKey) {
      return Object.fromEntries([...components].map(([name, { template, values }]) => {
        let count = 0;
        return [name, (own = values[languageKey]) => applyTemplate(template, { ...own, id: `${name}-${++count}` })];
      }));
    },
    async publish(publicDirectory) {
      for (const [name, { path }] of components) {
        for (const file of await readdir(path)) {
          if (file === `${name}.html` || file === `${name}.data.js` || !isPublished(file)) continue;
          await cp(join(path, file), join(publicDirectory, "components", name, file), { recursive: true, filter: isPublished });
        }
      }
      if (shared) await cp(shared, join(publicDirectory, "components", sharedDirectory), { recursive: true, filter: isPublished });
      if (renderer) await publishRenderer(renderer, publicDirectory);
    }
  };
}
