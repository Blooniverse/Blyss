import { constants } from "node:fs";
import { copyFile, lstat, mkdir, readdir, readFile, realpath, rm, rmdir, stat, writeFile } from "node:fs/promises";
import { builtinModules } from "node:module";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { BlyssError } from "../errors.js";
import { isSystemFile } from "../build/paths.js";

const packageRoot = fileURLToPath(new URL("../../", import.meta.url));
const startersDirectory = join(packageRoot, "starters");
const defaultStarter = "lean";
// npm never publishes files named .gitignore, so a bundled starter stores them without the leading dot.
const renamedFiles = new Map([["gitignore", ".gitignore"]]);
// A starter of your own may be a website in use: its repository, its packages and its output stay behind.
const skippedTopLevel = new Set([".git", "node_modules", "public"]);
const validNamePart = /^[a-z0-9][a-z0-9._-]*$/;
const reservedNames = new Set([...builtinModules, "node_modules", "favicon.ico"]);

function packageNameFor(destination) {
  const name = basename(destination);
  const scope = basename(dirname(destination));
  const scoped = `${scope}/${name}`;
  if (scope.startsWith("@") && validNamePart.test(scope.slice(1)) && validNamePart.test(name) && scoped.length <= 214) {
    return scoped;
  }
  const normalized = name.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("ß", "ss")
    .replace(/[^a-z0-9._-]+/g, "-").slice(0, 214).replace(/^[._-]+|[._-]+$/g, "");
  if (!normalized) return "blyss-website";
  return reservedNames.has(normalized) ? `${normalized}-website` : normalized;
}

// The starter: one bundled with Blyss by its name, such as lean, or a directory of your own by its path, which has a
// separator or starts with a dot, as in ./my-starter.
async function starterOf(cwd, starter = defaultStarter) {
  const own = starter.includes("/") || starter.includes(sep) || starter.startsWith(".") || isAbsolute(starter);
  if (!own) {
    const names = (await readdir(startersDirectory, { withFileTypes: true })).filter(entry => entry.isDirectory()).map(entry => entry.name);
    if (!names.includes(starter)) {
      throw new BlyssError(`Cannot use --starter ${JSON.stringify(starter)}: Blyss bundles the starters ${names.map(name => JSON.stringify(name)).join(", ")}.\n` +
        "A starter of your own is a directory, given by its path, such as ./my-starter.");
    }
    return { directory: join(startersDirectory, starter), name: starter, bundled: true };
  }
  const directory = resolve(cwd, starter);
  const info = await stat(directory).catch(error => {
    if (error.code === "ENOENT") return undefined;
    throw error;
  });
  const problem = !info ? "it does not exist" : !info.isDirectory() ? "it is not a directory"
    : !(await lstat(join(directory, "blyss.config.js")).then(file => file.isFile(), () => false)) ? "it has no blyss.config.js"
    : await lstat(join(directory, "package.json")).then(file => file.isDirectory(), () => false) ? "its package.json is a directory" : "";
  if (problem) throw new BlyssError(`Cannot use --starter ${starter}: ${problem}.\nA starter is a Blyss website, with its blyss.config.js.`);
  return { directory, name: starter, bundled: false };
}

// A starter without a package.json of its own, as a file, gets that of the default starter.
async function renderPackageJson(starter, entries, destination) {
  const own = entries.some(entry => entry.target === "package.json" && entry.source && !entry.isDirectory);
  const [template, blyss] = await Promise.all([
    readFile(join(own ? starter.directory : join(startersDirectory, defaultStarter), "package.json"), "utf8"),
    readFile(join(packageRoot, "package.json"), "utf8").then(JSON.parse)
  ]);
  const values = {
    SITE_PACKAGE_NAME: packageNameFor(destination),
    BLYSS_VERSION: `^${blyss.version}`,
    SUPPORTED_NODE_RANGE: blyss.engines.node
  };
  return template.replace(/__([A-Z][A-Z_]*)__/g, (token, key) => {
    if (typeof values[key] !== "string") {
      // A starter of your own may use such markers for itself, as in a script; only Blyss's own template must know each.
      if (own && !starter.bundled) return token;
      throw new Error(`The starter contains an unknown token: ${token}`);
    }
    return JSON.stringify(values[key]).slice(1, -1);
  });
}

// Links are neither copied nor followed: a starter of your own could lead with them anywhere. The walk is its own,
// because a recursive readdir follows links to directories on some versions of Node.js.
async function readStarter(starter) {
  const files = [];
  const visit = async (directory, target) => {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      if (!target && !starter.bundled && skippedTopLevel.has(entry.name)) continue;
      const source = join(directory, entry.name);
      if (entry.isDirectory()) {
        files.push({ source, target: join(target, entry.name), isDirectory: true });
        await visit(source, join(target, entry.name));
      } else if (entry.isFile() && !isSystemFile(entry.name)) {
        files.push({ source, target: join(target, (starter.bundled && renamedFiles.get(entry.name)) || entry.name), isDirectory: false });
      }
    }
  };
  await visit(starter.directory, "");
  files.sort((left, right) => left.target.split(sep).length - right.target.split(sep).length);
  // A package.json that the starter lacks is written all the same.
  if (!files.some(entry => entry.target === "package.json" && !entry.isDirectory)) files.push({ source: undefined, target: "package.json", isDirectory: false });
  return files;
}

// A directory that holds nothing but .git, as after git init or after cloning an empty repository, counts as empty:
// the starter has no file of that name.
async function destinationExists(destination) {
  let info;
  try {
    info = await stat(destination);
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
  const problem = !info.isDirectory() ? "it is not a directory"
    : (await readdir(destination)).some(name => name !== ".git") ? "the directory is not empty" : "";
  if (problem) {
    throw new BlyssError(`Cannot initialize ${destination}: ${problem}.\n` +
      "Blyss never overwrites existing files. Choose a new or empty directory:\n  blyss init <directory>");
  }
  return true;
}

// Each call fails with EEXIST instead of replacing a path that appeared after the destination was checked.
function createEntry({ source, target, isDirectory }, path, packageJson) {
  if (isDirectory) return mkdir(path);
  if (target === "package.json") return writeFile(path, packageJson, { flag: "wx" });
  return copyFile(source, path, constants.COPYFILE_EXCL);
}

async function removeCreated(created) {
  for (const { path, isDirectory } of created.reverse()) {
    // rmdir only removes empty directories, so nothing added by another process is deleted.
    await (isDirectory ? rmdir(path) : rm(path, { force: true })).catch(() => {});
  }
}

// Greets a person at a terminal; a pipe or a log gets only the message.
const logo = [
  "██████╗ ██╗   ██╗   ██╗███████╗███████╗",
  "██╔══██╗██║   ╚██╗ ██╔╝██╔════╝██╔════╝",
  "██████╔╝██║    ╚████╔╝ ███████╗███████╗",
  "██╔══██╗██║     ╚██╔╝  ╚════██║╚════██║",
  "██████╔╝███████╗ ██║   ███████║███████║",
  "╚═════╝ ╚══════╝ ╚═╝   ╚══════╝╚══════╝",
];

function banner({ name, version }) {
  const lines = [...logo, "", `NPM package: ${name} ${version}`];
  const width = Math.max(...lines.map(line => line.length));
  return [
    `╭${"─".repeat(width + 4)}╮`,
    ...lines.map(line => `│  ${line.padEnd(width)}  │`),
    `╰${"─".repeat(width + 4)}╯`
  ].join("\n");
}

function successMessage(cwd, destination, directory, starter) {
  const steps = ["npm install", "npm run build", "npm start"];
  if (destination !== cwd) {
    const location = isAbsolute(directory) ? destination : relative(cwd, destination);
    steps.unshift(`cd ${/\s/.test(location) ? `"${location}"` : location}`);
  }
  const from = starter.bundled ? `a ${starter.name} Blyss website` : `a Blyss website from ${starter.directory}`;
  return `Created ${from} in ${destination}.\n\nNext steps:\n${steps.map(step => `  ${step}`).join("\n")}`;
}

// The path with its links resolved; for a path not yet there, that of its nearest existing ancestor and the rest.
async function canonical(path) {
  const rest = [];
  for (let current = path; ; current = dirname(current)) {
    try {
      return join(await realpath(current), ...rest);
    } catch (error) {
      if ((error.code !== "ENOENT" && error.code !== "ENOTDIR") || dirname(current) === current) throw error;
      rest.unshift(basename(current));
    }
  }
}

function isWithin(parent, path) {
  const inside = relative(parent, path);
  return !inside || (inside !== ".." && !inside.startsWith(`..${sep}`) && !isAbsolute(inside));
}

// options.starter names a bundled starter, lean by default, or the path of a starter of your own.
export async function init(projectDir, directory = ".", options = {}) {
  const cwd = resolve(projectDir);
  const destination = resolve(cwd, directory);
  const created = [];
  let starter;
  try {
    starter = await starterOf(cwd, options.starter);
    if (isWithin(await canonical(starter.directory), await canonical(destination))) {
      throw new BlyssError(`Cannot initialize ${destination}: it lies in its starter, ${starter.directory}.\nChoose a directory outside the starter.`);
    }
    const exists = await destinationExists(destination);
    const entries = await readStarter(starter);
    const packageJson = await renderPackageJson(starter, entries, destination);
    if (!exists) {
      // mkdir returns the first directory it created; record it and every directory below it.
      const first = await mkdir(destination, { recursive: true });
      for (let path = destination; first && path !== dirname(first); path = dirname(path)) {
        created.unshift({ path, isDirectory: true });
      }
    }
    for (const entry of entries) {
      const path = join(destination, entry.target);
      created.push({ path, isDirectory: entry.isDirectory });
      await createEntry(entry, path, packageJson).catch(error => {
        if (error.code === "EEXIST") created.pop(); // not created by this invocation
        throw error;
      });
    }
  } catch (error) {
    await removeCreated(created);
    if (error instanceof BlyssError || !error?.syscall) throw error;
    throw new BlyssError(`Cannot initialize ${destination}:\n  ${error.message}`, { cause: error });
  }
  if (process.stdout.isTTY) console.log(`\n${banner(JSON.parse(await readFile(join(packageRoot, "package.json"), "utf8")))}\n`);
  console.log(successMessage(cwd, destination, directory, starter));
}
