import { createHash } from "node:crypto";
import { copyFile, lstat, mkdir, readdir, readFile, realpath, stat, writeFile } from "node:fs/promises";
import { basename, dirname, extname, join, relative, resolve, sep } from "node:path";
import { BlyssError } from "../errors.js";
import { isPublished, within } from "./paths.js";

const isFile = path => stat(path).then(info => info.isFile(), () => false);
const isDirectory = path => stat(path).then(info => info.isDirectory(), () => false);
const realOf = path => realpath(path).catch(() => path);

// The files that a text names by their paths, such as the module of a widget. A path means the same as in MyST, so that
// a text can be taken there: a relative one starts at the directory of the text, and one that starts with / at the
// folder of the website. In Blyss, such a path is also a URL of the website, that of a file in static/ or in
// directories.widgets, which is published at /widgets/. A file elsewhere, such as one beside the text, is published
// with a name of its own, which its content gives it. onFile learns each path at which the build looks for a file, so
// that a server can watch it (see tellServer in watch.js).
export async function namedFiles(projectDir, { publicDirectory, staticDirectory, widgetsDirectory }, onFile = () => {}) {
  const root = resolve(projectDir);
  const shown = path => relative(root, path);
  const urlBelow = (directory, path) => relative(directory, path).split(sep).join("/");
  const [realStatic, realWidgets] = await Promise.all([staticDirectory, widgetsDirectory].map(realOf));
  const widgets = new Map(); // the files in directories.widgets that are published, by their paths below it
  const copies = new Map(); // what is published of the files elsewhere, by its URL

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
  // A link to a directory in static/ holds nothing that is not published already.
  const hasWidgets = await isDirectory(widgetsDirectory) && !within(realStatic, realWidgets);
  if (hasWidgets) await list(widgetsDirectory);

  return {
    // The URL of what a text in directory names: that of a file on the website, or a URL that starts with https://.
    // Otherwise, requirement tells what is wrong with the path.
    async find(path, directory) {
      if (typeof path === "string" && /^https:\/\/\S+$/.test(path)) return { url: path };
      if (typeof path !== "string" || !path.trim() || path.startsWith("//") || /^[a-z][a-z\d+.-]*:/i.test(path)) {
        return { requirement: "the path of a file, or a URL that starts with https://" };
      }
      // A URL of the website can have a query, such as the version of a file.
      const [, name, query] = /^([^?#]*)([\s\S]*)$/.exec(path);
      const candidates = [...new Set(name.startsWith("/")
        ? [join(staticDirectory, name), ...(name.startsWith("/widgets/") ? [join(widgetsDirectory, name.slice(9))] : []), join(root, name)]
        : [resolve(root, directory, name)])];
      candidates.forEach(candidate => onFile(candidate));
      // The files found, each once: a link can lead to static/, as for a text that MyST reads as well.
      const files = new Map();
      for (const candidate of candidates) {
        // Nothing outside the website is published, and every build deletes the output.
        if (!within(root, candidate) || within(publicDirectory, candidate) || !await isFile(candidate)) continue;
        const real = await realOf(candidate);
        if (!files.has(real)) files.set(real, candidate);
      }
      const found = [...files.values()];
      if (!found.length) return { requirement: `the path of a file: there is no ${candidates.map(shown).join(" and no ")}` };
      if (found.length > 1) return { requirement: `the path of one file, but it names ${found.map(shown).join(" and ")}` };
      const [[real, file]] = files;
      // Where a directory publishes the file, also if a link leads to it: a copy would lack the files beside it.
      const published = (directory, realDirectory) => (within(directory, file) ? urlBelow(directory, file)
        : within(realDirectory, real) ? urlBelow(realDirectory, real) : undefined);
      const urlOf = path => encodeURI(path).replace(/[?#]/g, encodeURIComponent) + query;
      const inStatic = published(staticDirectory, realStatic);
      if (inStatic !== undefined) return { url: urlOf(`/${inStatic}`) };
      const inWidgets = hasWidgets ? published(widgetsDirectory, realWidgets) : undefined;
      if (inWidgets?.split("/").every(name => isPublished(name))) return { url: urlOf(`/widgets/${inWidgets}`) };
      const content = await readFile(file);
      const extension = extname(file);
      const stem = basename(file, extension).replace(/[^\w.-]+/g, "-");
      const url = `/components/blyss-files/${stem}-${createHash("sha256").update(content).digest("hex").slice(0, 10)}${extension}`;
      copies.set(url, content);
      return { url };
    },
    async publish(output) {
      const write = async (path, put) => {
        await mkdir(dirname(path), { recursive: true });
        await put(path);
      };
      for (const [name, file] of widgets) await write(join(output, "widgets", name), path => copyFile(file, path));
      for (const [url, content] of copies) await write(join(output, ...url.split("/")), path => writeFile(path, content));
    }
  };
}
