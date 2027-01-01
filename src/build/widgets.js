import { readFile, realpath, stat } from "node:fs/promises";
import { isBuiltin } from "node:module";
import { dirname, join, posix, relative, resolve, sep } from "node:path";
import { BlyssError, BlyssErrors } from "../errors.js";
import { within } from "./paths.js";

// The sources of widgets, which a browser cannot run as they are: JSX and Typescript, which can import packages of npm.
// esbuild makes modules of them. It is an optional peer dependency of Blyss: only a website with such sources installs
// it. Javascript, .js or .mjs, is a finished module and published as it is, as in MyST (see files.js).
export const isSource = file => /\.(?:jsx|tsx?)$/.test(file);

async function loadEsbuild(directory) {
  try {
    return await import("esbuild");
  } catch (error) {
    if (error?.code !== "ERR_MODULE_NOT_FOUND" || !error.message.includes("'esbuild'")) throw error;
    const { peerDependencies } = JSON.parse(await readFile(new URL("../../package.json", import.meta.url), "utf8"));
    throw new BlyssError(`Cannot build the widgets in ${directory}: esbuild, which makes modules of their sources, is not installed.\n` +
      `Install it in the website with:\n  npm install --save-exact esbuild@${peerDependencies.esbuild}`, { cause: error });
  }
}

// What helps against an error of esbuild, if Blyss knows it: most often, a package is missing. In a stylesheet, only an
// @import can name one, while a url() names a file.
function adviceOn({ text, location }) {
  if (text.startsWith("No loader is configured")) return "\nPut an image or another file that a widget shows into static/, and name it by its URL.";
  const [, missing] = /^Could not resolve "((?:@[\w.~-]+\/)?[a-z\d][\w.~:-]*)["/]/i.exec(text) ?? [];
  if (!missing || (/\.css$/.test(location?.file) && !location.lineText.includes("@import"))) return "";
  return isBuiltin(missing) ? "\nIt is a module of Node.js, which a browser lacks." : `\nIf it is a package of npm, install it in the website: npm install ${missing}`;
}

// A configuration of Typescript is JSON with comments, and with commas after the last value. What is none counts as empty.
function parseConfiguration(text) {
  try {
    return JSON.parse(text.replace(/^\uFEFF/, "").replace(/("(?:\\.|[^"\\])*")|\/\/.*|\/\*[\s\S]*?\*\//g, "$1").replace(/("(?:\\.|[^"\\])*")|,(?=\s*[\]}])/g, "$1")) ?? {};
  } catch {
    return {};
  }
}

// What esbuild reads for a source and names nowhere: package.json, tsconfig.json and jsconfig.json in the directories
// above it, and the files that these extend. onFile learns of them, and within the website also where one may appear.
// pathsOf tells where the files may be that a short name of theirs stands for, such as "@/count" with "@/*" in paths:
// below the baseUrl of any of them, which applies to the paths of all, or beside the one that has the name.
function configurations(root, onFile) {
  const known = new Set();
  const bases = new Set();
  const names = [];
  const tell = async file => {
    if (known.has(file)) return;
    known.add(file);
    onFile(file);
    const { extends: extended, compilerOptions, imports } = parseConfiguration(await readFile(file, "utf8").catch(() => ""));
    const { baseUrl, paths } = compilerOptions ?? {};
    const directory = dirname(await realpath(file).catch(() => file));
    names.push(...Object.entries({ ...paths }), ...Object.entries({ ...imports }));
    if (paths || imports) bases.add(directory);
    if (typeof baseUrl === "string") {
      bases.add(resolve(directory, baseUrl));
      names.push(["*", "*"]);
    }
    for (const path of [extended].flat()) {
      if (typeof path !== "string" || !/^[./]/.test(path)) continue; // none, or a package
      for (const ending of path.endsWith(".json") ? [""] : ["", ".json"]) await tell(resolve(directory, path) + ending);
    }
  };
  return {
    async tellOf(source) {
      for (let at = dirname(source); !known.has(at); at = dirname(at)) {
        known.add(at);
        for (const name of ["package.json", "tsconfig.json", "jsconfig.json"]) {
          const file = join(at, name);
          if (within(root, at) || await stat(file).catch(() => undefined)) await tell(file);
        }
      }
    },
    pathsOf: name => names.flatMap(([key, target]) => {
      const [start, end] = key.split("*");
      if (end === undefined ? name !== key : name.length < start.length + end.length || !name.startsWith(start) || !name.endsWith(end)) return [];
      const rest = name.slice(start.length, name.length - (end ?? "").length);
      return [target].flat().filter(path => typeof path === "string").flatMap(path => [...bases].map(base => resolve(base, path.replaceAll("*", () => rest))));
    })
  };
}

const asked = "asked"; // marks what the plugin itself asks esbuild to resolve
const fromWidgets = "blyss-widgets:"; // starts a URL in a stylesheet that is relative to directories.widgets, until its place is known
const named = "blyss-named"; // the namespace of the files that stylesheets name: esbuild reads a file once in each

// Tells esbuild what a path means on a website, and onFile each file that is read, also if the build then stops. A path
// that starts with / is a URL of the website, such as that of an image in static/, and not a path of the computer. A
// relative one in a stylesheet of directories.widgets, whose files are published, is a URL as well, and has to lead to the
// same file from where the stylesheet of the widget is published (see placed). What the stylesheet of a package names, such
// as the images of a map, is published beside what the widgets share.
const websitePaths = (widgetsDirectory, onFile, { tellOf }) => ({
  name: "blyss",
  setup(build) {
    build.onResolve({ filter: /./ }, async ({ path, kind, importer, resolveDir, pluginData }) => {
      if (kind === "entry-point" || pluginData === asked) return undefined;
      if (path.startsWith("/")) return { path, external: true };
      if (kind !== "url-token" || /^(?:#|[a-z][a-z\d+.-]*:)/i.test(path)) return undefined;
      if (!within(widgetsDirectory, importer)) {
        const found = await build.resolve(path, { kind, importer, resolveDir, pluginData: asked });
        return found.namespace === "file" && !found.external && !found.errors.length ? { ...found, namespace: named } : found;
      }
      return { path: fromWidgets + posix.join(dirname(relative(widgetsDirectory, importer)).split(sep).join("/"), path), external: true };
    });
    build.onLoad({ filter: /./, namespace: "file" }, async ({ path }) => {
      onFile(path);
      if (!path.split(sep).includes("node_modules")) await tellOf(path);
    });
    build.onLoad({ filter: /./, namespace: named }, async ({ path }) => {
      onFile(path);
      return { contents: await readFile(path), loader: "file" };
    });
  }
});

// The content of a file published at a path below /widgets/, its URLs relative to directories.widgets made relative to it.
function placed(path, content) {
  if (!path.endsWith(".css")) return content;
  return Buffer.from(content).toString("utf8").replaceAll(fromWidgets, "../".repeat(path.split(sep).length - 1));
}

// Makes a module of each source, given by the path of its module below /widgets/ without .js. All are built at once, so
// that what several of them import, such as React, is in a file that they share: a browser loads it once, and a custom
// element is defined once. Returns what is to be published, by its path below /widgets/, each as { content, inputs } with
// the files that it was made of, and the warnings. Nothing is written yet. directory is the real path of
// directories.widgets, and shown how a message names it. onFile learns each file that is read and, if one is missing, the
// paths at which it may appear.
export async function buildWidgets(root, { directory, shown }, sources, onFile) {
  const esbuild = await loadEsbuild(shown);
  const configured = configurations(root, onFile);
  const output = join(root, "widgets");
  const fileOf = location => relative(root, resolve(root, location.file));
  const told = ({ text, location }) => `${text}${location ? `\n  ${location.line} | ${location.lineText.trim().slice(0, 160)}` : ""}`;
  try {
    const { outputFiles, metafile, warnings } = await esbuild.build({
      entryPoints: [...sources].map(([name, file]) => ({ in: file, out: name.split(sep).join("/") })),
      absWorkingDir: root,
      nodePaths: [join(root, "node_modules")], // also for a directory outside the website, to which a link may lead
      outdir: output,
      chunkNames: "blyss-shared/[name]-[hash]", assetNames: "blyss-shared/[name]-[hash]",
      bundle: true, splitting: true, format: "esm", target: "es2022", jsx: "automatic", minify: true, charset: "utf8",
      define: { "process.env.NODE_ENV": '"production"' },
      plugins: [websitePaths(directory, onFile, configured)],
      write: false, metafile: true, logLevel: "silent"
    });
    const inputsOf = path => Object.keys(metafile.outputs[relative(root, path).split(sep).join("/")].inputs).map(name => resolve(root, name));
    return {
      outputs: new Map(outputFiles.map(({ path, contents }) => {
        const name = relative(output, path);
        return [name, { content: placed(name, contents), inputs: inputsOf(path) }];
      })),
      warnings: warnings.map(warning => ({ file: warning.location ? fileOf(warning.location) : shown, message: told(warning) }))
    };
  } catch (error) {
    // Without a list of errors, esbuild itself cannot run, such as one that was installed for another system.
    if (!Array.isArray(error?.errors)) throw new BlyssError(`Cannot build the widgets in ${shown}: ${error.message}`, { cause: error });
    const errors = error.errors.map(problem => {
      const file = problem.location ? fileOf(problem.location) : shown;
      const [, missing] = /^Could not resolve "([^"]+)"/.exec(problem.text) ?? [];
      // In a stylesheet, a path need not start with a dot, and can end in a query.
      const inStylesheet = /\.css$/.test(file);
      const beside = missing && resolve(root, dirname(file), inStylesheet ? missing.replace(/[?#].*$/, "") : missing);
      const paths = !missing || !problem.location ? [] : missing.startsWith(".") ? [beside] : [...(inStylesheet ? [beside] : []), ...configured.pathsOf(missing)];
      for (const path of paths) {
        for (const stem of new Set([path, path.replace(/\.jsx?$/, ""), join(path, "index")])) {
          for (const extension of ["", ".tsx", ".ts", ".jsx", ".js", ".css", ".json"]) onFile(stem + extension);
        }
      }
      return Object.assign(new BlyssError(`Cannot build ${file}: ${told(problem)}${adviceOn(problem)}`), { file, line: problem.location?.line });
    });
    throw errors.length === 1 ? errors[0] : new BlyssErrors(errors);
  }
}
