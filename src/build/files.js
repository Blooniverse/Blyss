import { createHash } from "node:crypto";
import { copyFile, lstat, mkdir, readdir, readFile, realpath, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { BlyssError } from "../errors.js";
import { isPublished, within } from "./paths.js";
import { buildWidgets, isSource } from "./widgets.js";

const isFile = path => stat(path).then(info => info.isFile(), () => false);
const isDirectory = path => stat(path).then(info => info.isDirectory(), () => false);
const realOf = path => realpath(path).catch(() => path);
// macOS and Windows take names that differ only in case for one file. Such a website is refused everywhere, rather than
// built on Linux and broken there.
const folded = name => name.normalize().toLowerCase();

// The first package that a module imports by its name, such as "react". Only the imports at its start count, with the
// comments among them: the search ends at any other statement, so that no text or comment further on passes for an import.
const comment = /\/\/.*(?:[\r\n]|$)|\/\*(?:[^*]|\*(?!\/))*\*\//.source;
const atStart = new RegExp(`\\s+|;|${comment}|(["'])use [a-z ]+\\1|(?:import|export)\\b\\s*(?:(?:[^"'\`;()=:./]|${comment})*?\\bfrom\\s*)?(["'])([^"'\\n]+)\\2`, "gy");
const packageIn = text => text.matchAll(atStart).map(([, , , name]) => name).find(name => name && !/^(?:[./]|[a-z][a-z\d+.-]*:)/i.test(name));

// The files that a text names by their paths, such as the module of a widget. A path means the same as in MyST, so that
// a text can be taken there: a relative one starts at the directory of the text, and one that starts with / at the
// folder of the website. In Blyss, such a path is also a URL of the website, that of a file in static/ or in
// directories.widgets, which is published at /widgets/: a source there, such as counter.jsx, as the module that is made of
// it, /widgets/counter.js (see widgets.js). In a directory there, only the source that is named after it makes a module,
// such as counter/counter.jsx: the others are parts that sources import. A file elsewhere, such as one beside the text, is
// published with a name of its own, which its content gives it. onFile learns each path at which the build looks for a
// file, so that a server can watch it (see tellServer in watch.js).
export async function namedFiles(projectDir, { contentDirectory, publicDirectory, staticDirectory, widgetsDirectory }, onFile = () => {}) {
  const root = resolve(projectDir);
  const shown = path => relative(root, path);
  const urlBelow = (directory, path) => relative(directory, path).split(sep).join("/");
  const [realStatic, realWidgets] = await Promise.all([staticDirectory, widgetsDirectory].map(realOf));
  const widgets = new Map(); // the files in directories.widgets that are published as they are, by their paths below it
  const sources = new Map(); // the sources of which modules are made, by the paths of these below it without .js
  const copies = new Map(); // what is published of the files elsewhere, by its path in the output
  const checked = new Set(); // the modules whose imports have been looked at
  const warnings = new Map(); // what an author is warned of, by the file and the message
  const warn = (file, message) => warnings.set(`${file}\n${message}`, { file, message });

  const onlyThere = "Blyss makes modules for browsers only of sources in directories.widgets, outside static/";
  const moduleOf = path => basename(path, extname(path));
  // Whether a module is made of the source at a path below directories.widgets.
  const makesModule = name => !name.endsWith(".d.ts") && (!name.includes(sep) || basename(dirname(name)) === moduleOf(name));
  const publishedAs = path => join(dirname(relative(widgetsDirectory, path)), isSource(path) ? `${moduleOf(path)}.js` : basename(path)).split(sep).join("/");
  const inCase = (name, other) => (name === other ? "" : ", as macOS and Windows ignore the case of a name");
  const taken = (source, other) => new BlyssError(`Cannot build with ${shown(source)} and ${shown(other)}: both would be published at ` +
    `/widgets/${publishedAs(source)}${inCase(publishedAs(source), publishedAs(other))}.\nRemove or rename one of them.`);

  // What static/ holds at a path of the output, or in the place of a directory above it, if Blyss cannot write there as
  // well: only a directory can be in both, and only under the very same name, as the output would keep that of static/. A
  // link counts as none, as static/ is copied with its links, and what is written through one would land out of the output.
  async function inTheWay(names, asDirectory = false) {
    let directory = staticDirectory;
    for (const [index, name] of names.entries()) {
      const entries = (await readdir(directory, { withFileTypes: true }).catch(() => [])).filter(entry => folded(entry.name) === folded(name));
      const other = entries.find(entry => entry.name !== name || !entry.isDirectory() || (index === names.length - 1 && !asDirectory));
      if (other) return join(directory, other.name);
      if (!entries.length) return undefined;
      directory = join(directory, name);
    }
    return undefined;
  }

  // Lists a file or directory of directories.widgets, following links, whose files are published, as a link would lead
  // nowhere on a server. What static/widgets/ holds as well would be published twice.
  async function list(path, name = "", parents = [], linked = false) {
    const entry = await lstat(path).catch(() => undefined);
    if (!entry) return; // gone meanwhile, such as a temporary file of an editor
    const throughLink = linked || Boolean(name && entry.isSymbolicLink());
    const info = await stat(path).catch(() => undefined);
    if (throughLink && !info?.isDirectory()) onFile(path); // a server watches only what is in the directory itself
    if (!info) throw new BlyssError(`Cannot build with ${shown(path)}: this link leads to no file.\nRemove it, or put the file back.`);
    if (!info.isDirectory() && isSource(name)) {
      // The other sources are only imported by these, and a .d.ts holds nothing but types.
      if (!makesModule(name)) return;
      const module = join(dirname(name), moduleOf(name));
      const other = [...sources.keys()].find(other => folded(other) === folded(module));
      if (other !== undefined) throw taken(sources.get(other), path);
      sources.set(module, path);
      return;
    }
    const names = ["widgets", ...name.split(sep)].filter(Boolean);
    const twin = await inTheWay(names, info.isDirectory());
    if (twin) {
      throw new BlyssError(`Cannot build with ${shown(path)} and ${shown(twin)}: both would be published at ` +
        `/${names.join("/")}${inCase(join(...names), relative(staticDirectory, twin))}.\nRemove or rename one of them.`);
    }
    if (!info.isDirectory()) {
      widgets.set(name, path);
      return;
    }
    const real = await realOf(path);
    if (parents.includes(real)) return; // a link to a directory above it
    for (const entry of await readdir(path)) {
      if (isPublished(entry)) await list(join(path, entry), join(name, entry), [...parents, real], throughLink);
    }
  }
  // As a link, it can lead to static/widgets/, whose files are published at /widgets/ already.
  const isApart = widgetsDirectory !== join(staticDirectory, "widgets") && realWidgets !== join(realStatic, "widgets");
  const hasWidgets = isApart && await isDirectory(widgetsDirectory);
  if (hasWidgets) await list(widgetsDirectory);
  for (const [module, source] of sources) {
    const other = [...widgets.keys()].find(other => folded(other) === folded(`${module}.js`));
    if (other !== undefined) throw taken(source, widgets.get(other));
  }

  // What is in the way would stop the build once the output is gone.
  async function refuseTaken(names) {
    const path = await inTheWay(names);
    if (!path) return;
    const place = names.slice(0, relative(staticDirectory, path).split(sep).length);
    throw new BlyssError(`Cannot build with ${shown(path)}: Blyss writes files of its own at ` +
      `/${place.join("/")}${inCase(join(...place), relative(staticDirectory, path))}.\nRemove or rename it.`);
  }

  // What the sources lack, such as esbuild or a package, is there once npm has written these.
  if (sources.size) for (const file of ["package.json", join("node_modules", ".package-lock.json")]) onFile(join(root, file));
  // A server watches the directories of the website, but no other file that a widget imports, unless it learns of it.
  const imported = file => { if (!file.split(sep).includes("node_modules") && !within(widgetsDirectory, file)) onFile(file); };
  const { outputs, warnings: told } = sources.size
    ? await buildWidgets(root, { directory: realWidgets, shown: `${shown(widgetsDirectory)}/` }, sources, imported) : { outputs: new Map(), warnings: [] };
  for (const { file, message } of told) warn(file, message);
  for (const [name, { inputs }] of outputs) {
    await refuseTaken(["widgets", ...name.split(sep)]);
    const url = `/widgets/${name.split(sep).join("/")}`;
    const place = folded(name);
    const alike = [...widgets.keys()].filter(other => folded(other) === place);
    const blocking = [...widgets.keys()].find(other => place.startsWith(folded(other + sep)) || folded(other).startsWith(place + sep)) ??
      (name.endsWith(".css") ? undefined : alike[0]);
    if (blocking !== undefined) {
      throw new BlyssError(`Cannot build with ${shown(widgets.get(blocking))}: Blyss writes a file of its own at ${url}.\nRemove or rename it.`);
    }
    // A stylesheet that a widget imports is published with what it imports itself, in place of the file. If their names
    // differ in case, macOS and Windows would keep that of the file, which a text does not name.
    const reals = await Promise.all(inputs.map(realOf));
    for (const other of alike) {
      if (other === name && reals.includes(await realOf(widgets.get(other)))) continue;
      throw new BlyssError(`Cannot build with ${shown(widgets.get(other))}: a widget imports a stylesheet, which would be published at ` +
        `${url} as well${inCase(name, other)}.\nRename the file.`);
    }
    widgets.delete(name);
  }
  // Whether what is made of the sources is published in place of a path in directories.widgets, such as widgets/counter.js,
  // at which there need be no file.
  const isBuilt = path => within(widgetsDirectory, path) && outputs.has(relative(widgetsDirectory, path));

  return {
    // What esbuild warns of, and the modules found that a browser cannot run, each as { file, message }.
    get warnings() { return [...warnings.values()]; },
    // The URL of what a text in directory names: that of a file on the website, or a URL that starts with https://.
    // Otherwise, requirement tells what is wrong with the path. As a module, the file must be one that a browser can run:
    // elsewhere, .ts can be a video, and Javascript a file to download.
    async find(path, directory, { module: asModule = false } = {}) {
      if (typeof path === "string" && /^https:\/\/\S+$/.test(path)) return { url: path };
      if (typeof path !== "string" || !path.trim() || path.startsWith("//") || /^[a-z][a-z\d+.-]*:/i.test(path)) {
        return { requirement: "the path of a file, or a URL that starts with https://" };
      }
      // The files found, each once: a link can lead to static/, as for a text that MyST reads as well. As a URL of the
      // website, a path can end in a query, such as the version of a file, unless a file has that very name.
      const files = new Map();
      const parts = /^([^?#]*)([\s\S]*)$/.exec(path).slice(1);
      let candidates;
      let name;
      let query;
      for ([name, query] of parts[1] ? [[path, ""], parts] : [parts]) {
        candidates = [...new Set(name.startsWith("/")
          ? [join(staticDirectory, name), ...(name.startsWith("/widgets/") ? [join(widgetsDirectory, name.slice(9))] : []), join(root, name)]
          : [resolve(root, directory, name)])];
        for (const candidate of candidates) {
          onFile(candidate);
          // Nothing outside the website and its directories is published, and every build deletes the output.
          if (![root, contentDirectory, staticDirectory, widgetsDirectory].some(directory => within(directory, candidate)) ||
            within(publicDirectory, candidate) || !(isBuilt(candidate) || await isFile(candidate))) continue;
          const real = isBuilt(candidate) ? candidate : await realOf(candidate);
          if (!files.has(real)) files.set(real, candidate);
        }
        if (files.size) break;
      }
      const found = [...files.values()];
      if (!found.length) return { requirement: `the path of a file: there is no ${candidates.map(shown).join(" and no ")}` };
      if (found.length > 1) return { requirement: `the path of one file, but it names ${found.map(shown).join(" and ")}` };
      const [[real, file]] = files;
      // Where a directory publishes the file, also if a link leads to it: a copy would lack the files beside it.
      const published = (directory, realDirectory) => (within(directory, file) ? urlBelow(directory, file)
        : within(realDirectory, real) ? urlBelow(realDirectory, real) : undefined);
      const urlOf = path => encodeURI(path).replace(/[?#]/g, encodeURIComponent) + query;
      if (isBuilt(file)) return { url: urlOf(`/widgets/${urlBelow(widgetsDirectory, file)}`) };
      const inStatic = published(staticDirectory, realStatic);
      const inWidgets = hasWidgets ? published(widgetsDirectory, realWidgets) : undefined;
      const listed = inWidgets !== undefined && widgets.has(join(...inWidgets.split("/")));
      if (isSource(file)) {
        const [module] = [...sources].find(([, source]) => source === file) ?? [];
        if (module !== undefined) return { requirement: `the path of the module that Blyss makes of ${shown(file)}: "/widgets/${module.split(sep).join("/")}.js"` };
        if (inWidgets !== undefined) {
          return { requirement: `the path of a widget: ${shown(file)} is only for other sources to import. ` +
            `Blyss makes modules of the sources directly in ${shown(widgetsDirectory)}/, and of one named after its directory, such as counter/counter.jsx` };
        }
        if (asModule) return { requirement: `the path of a module that a browser can run, which ${shown(file)} is not: ${onlyThere}` };
      }
      const imported = asModule && /\.m?js$/.test(file) && !checked.has(file) && packageIn(await readFile(file, "utf8"));
      if (asModule) checked.add(file);
      if (imported) {
        const own = inWidgets !== undefined && makesModule(join(...inWidgets.split("/")));
        const module = own ? inWidgets.slice(0, -extname(file).length) : moduleOf(file);
        warn(shown(file), `It imports "${imported}", a package, which a browser cannot find by its name. ${isApart
          ? `Make it ${shown(join(widgetsDirectory, `${module}.jsx`))}, which Blyss builds with its packages, and name /widgets/${module}.js in the text`
          : onlyThere}.`);
      }
      // directories.widgets can lie in static/: its files then have two URLs, of which the text names one.
      if (listed && (inStatic === undefined || name.startsWith("/widgets/"))) return { url: urlOf(`/widgets/${inWidgets}`) };
      if (inStatic !== undefined) return { url: urlOf(`/${inStatic}`) };
      const content = await readFile(file);
      const extension = extname(file);
      const stem = basename(file, extension).replace(/[^\w.-]+/g, "-");
      const names = ["components", "blyss-files", `${stem}-${createHash("sha256").update(content).digest("hex").slice(0, 10)}${extension}`];
      await refuseTaken(names);
      copies.set(join(...names), content);
      return { url: urlOf(`/${names.join("/")}`) };
    },
    async publish(output) {
      const write = async (path, put) => {
        await mkdir(dirname(path), { recursive: true });
        await put(path);
      };
      for (const [name, file] of widgets) await write(join(output, "widgets", name), path => copyFile(file, path));
      for (const [name, { content }] of outputs) await write(join(output, "widgets", name), path => writeFile(path, content));
      for (const [name, content] of copies) await write(join(output, name), path => writeFile(path, content));
    }
  };
}
