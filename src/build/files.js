import { createHash } from "node:crypto";
import { copyFile, lstat, mkdir, readdir, readFile, realpath, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { BlyssError } from "../errors.js";
import { isPublished, within } from "./paths.js";
import { buildWidgets, isSource } from "./widgets.js";

const isFile = path => stat(path).then(info => info.isFile(), () => false);
const isDirectory = path => stat(path).then(info => info.isDirectory(), () => false);
const realOf = path => realpath(path).catch(() => path);

// The files that a text names by their paths, such as the module of a widget. A path means the same as in MyST, so that
// a text can be taken there: a relative one starts at the directory of the text, and one that starts with / at the
// folder of the website. In Blyss, such a path is also a URL of the website, that of a file in static/ or in
// directories.widgets, which is published at /widgets/: a source there, such as counter.jsx, as the module that is made of
// it, /widgets/counter.js (see widgets.js). A file elsewhere, such as one beside the text, is published with a name of its
// own, which its content gives it. onFile learns each path at which the build looks for a file, so that a server can watch
// it (see tellServer in watch.js).
export async function namedFiles(projectDir, { contentDirectory, publicDirectory, staticDirectory, widgetsDirectory }, onFile = () => {}) {
  const root = resolve(projectDir);
  const shown = path => relative(root, path);
  const urlBelow = (directory, path) => relative(directory, path).split(sep).join("/");
  const [realStatic, realWidgets] = await Promise.all([staticDirectory, widgetsDirectory].map(realOf));
  const widgets = new Map(); // the files in directories.widgets that are published as they are, by their paths below it
  const sources = new Map(); // the sources of widgets directly in it, by the names of their modules without .js
  const copies = new Map(); // what is published of the files elsewhere, by its path in the output

  // Lists a file or directory of directories.widgets, following links, whose files are published, as a link would lead
  // nowhere on a server. What static/widgets/ holds as well would be published twice, and a link there could lead what
  // is published out of the output: only a directory can be in both.
  async function list(path, name = "", parents = [], linked = false) {
    const entry = await lstat(path).catch(() => undefined);
    if (!entry) return; // gone meanwhile, such as a temporary file of an editor
    const throughLink = linked || Boolean(name && entry.isSymbolicLink());
    const info = await stat(path).catch(() => undefined);
    if (throughLink && !info?.isDirectory()) onFile(path); // a server watches only what is in the directory itself
    if (!info) throw new BlyssError(`Cannot build with ${shown(path)}: this link leads to no file.\nRemove it, or put the file back.`);
    if (!info.isDirectory() && isSource(name)) {
      // The other sources are only imported by these, and a .d.ts holds nothing but types.
      if (name.includes(sep) || name.endsWith(".d.ts")) return;
      const module = basename(name, extname(name));
      if (sources.has(module)) {
        throw new BlyssError(`Cannot build with ${shown(sources.get(module))} and ${shown(path)}: both would be published at /widgets/${module}.js.\n` +
          "Remove or rename one of them.");
      }
      sources.set(module, path);
      return;
    }
    const twin = join(staticDirectory, "widgets", name);
    const other = await lstat(twin).catch(() => undefined);
    if (other && !(info.isDirectory() && other.isDirectory())) {
      throw new BlyssError(`Cannot build with ${shown(path)} and ${shown(twin)}: both would be published at ` +
        `/${["widgets", ...name.split(sep)].filter(Boolean).join("/")}.\nRemove or rename one of them.`);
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
  const hasWidgets = await isDirectory(widgetsDirectory) && widgetsDirectory !== join(staticDirectory, "widgets") && realWidgets !== join(realStatic, "widgets");
  if (hasWidgets) await list(widgetsDirectory);

  // static/ is copied with its links, and what is written through one would land out of the output. A file in the place
  // of a directory would stop the build once the output is gone.
  async function refuseTaken(names) {
    for (let count = 1; count <= names.length; count++) {
      const path = join(staticDirectory, ...names.slice(0, count));
      const info = await lstat(path).catch(() => undefined);
      if (!info || (info.isDirectory() && count < names.length)) continue;
      throw new BlyssError(`Cannot build with ${shown(path)}: Blyss writes files of its own at /${names.slice(0, count).join("/")}.\n` +
        "Remove or rename it.");
    }
  }

  // A server watches the directories of the website, but no other file that a widget imports, unless it learns of it.
  const imported = file => { if (!file.split(sep).includes("node_modules") && !within(widgetsDirectory, file)) onFile(file); };
  const { outputs, warnings } = sources.size
    ? await buildWidgets(root, { directory: realWidgets, shown: `${shown(widgetsDirectory)}/` }, sources, imported) : { outputs: new Map(), warnings: [] };
  for (const [name, { inputs }] of outputs) {
    await refuseTaken(["widgets", ...name.split(sep)]);
    const url = `/widgets/${name.split(sep).join("/")}`;
    const taken = [...widgets.keys()].find(other => name.startsWith(other + sep) || other.startsWith(name + sep));
    if (taken !== undefined) {
      throw new BlyssError(`Cannot build with ${shown(widgets.get(taken))}: Blyss writes a file of its own at ${url}.\nRemove or rename it.`);
    }
    // A stylesheet that a widget imports is published with what it imports itself, in place of the file.
    if (!widgets.has(name)) continue;
    const real = await realOf(widgets.get(name));
    if (!(await Promise.all(inputs.map(realOf))).includes(real)) {
      throw new BlyssError(`Cannot build with ${shown(widgets.get(name))}: a widget imports a stylesheet, which would be published at ` +
        `${url} as well.\nRename the file.`);
    }
    widgets.delete(name);
  }
  // Whether what is made of the sources is published in place of a path in directories.widgets, such as widgets/counter.js,
  // at which there need be no file.
  const isBuilt = path => within(widgetsDirectory, path) && outputs.has(relative(widgetsDirectory, path));

  return {
    // What esbuild warns of, each as { file, message }.
    warnings,
    // The URL of what a text in directory names: that of a file on the website, or a URL that starts with https://.
    // Otherwise, requirement tells what is wrong with the path.
    async find(path, directory) {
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
      // directories.widgets can lie in static/: its files then have two URLs, of which the text names one.
      if (listed && (inStatic === undefined || name.startsWith("/widgets/"))) return { url: urlOf(`/widgets/${inWidgets}`) };
      const needsBuild = /\.(?:jsx|tsx?)$/.test(file); // Javascript may run in a browser as it is
      if (inWidgets !== undefined && isSource(file) && (needsBuild || inStatic === undefined)) {
        const [module] = [...sources].find(([, source]) => source === file) ?? [];
        return { requirement: module === undefined
          ? `the path of a widget: ${shown(file)} is only for the sources in ${shown(widgetsDirectory)}/ to import. Move it there, or let the name of a finished module end in .mjs`
          : `the path of the module that Blyss makes of ${shown(file)}: "/widgets/${module}.js"` };
      }
      if (needsBuild) {
        return { requirement: `the path of a module that a browser can run, which ${shown(file)} is not: ` +
          "Blyss makes one only of a source in directories.widgets, outside static/" };
      }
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
