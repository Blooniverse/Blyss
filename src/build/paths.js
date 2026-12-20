import nodePath, { resolve } from "node:path";
import { BlyssError } from "../errors.js";
import { refuse } from "./settings.js";

// True when child is parent itself or lies inside it. On Windows, no relative path leads to another drive: such a
// path is absolute, and the child is outside as well. path is node:path, or its flavour of another platform.
export function within(parent, child, path = nodePath) {
  const fromParent = path.relative(parent, child);
  return fromParent !== ".." && !fromParent.startsWith(`..${path.sep}`) && !path.isAbsolute(fromParent);
}

// True for a file that an operating system writes into the folders that it shows, which is part of no website: the
// .DS_Store of the Finder of macOS, the ._<name> that it puts beside a file on a volume without extended attributes,
// and the Thumbs.db and desktop.ini of Windows. Blyss reads, copies, publishes and watches none of them.
export const isSystemFile = file => /^(?:\.DS_Store|\._.+|Thumbs\.db|desktop\.ini)$/i.test(nodePath.basename(file));

export function resolvePaths(projectDir, config) {
  const root = resolve(projectDir);
  // The website names its directories; only the one of the components has a default, and may be missing.
  const directories = { ...config.directories, components: config.directories?.components ?? "components" };
  for (const [name, example] of Object.entries({ components: "components", content: "_content", public: "public", static: "static", templates: "templates" })) {
    if (typeof directories[name] !== "string" || !directories[name].trim()) {
      throw refuse(`directories.${name}`, directories[name], `the name of a directory, such as "${example}"`);
    }
  }
  const paths = {
    componentsDirectory: resolve(root, directories.components),
    contentDirectory: resolve(root, directories.content),
    publicDirectory: resolve(root, directories.public),
    staticDirectory: resolve(root, directories.static),
    templatesDirectory: resolve(root, directories.templates)
  };

  // Every build deletes the public directory, so it must not be or contain the website or its sources.
  const { publicDirectory } = paths;
  const refusePublic = requirement => new BlyssError(`Cannot use directories.public "${directories.public}": ` +
    `every build deletes it, so it must be ${requirement}.\nUse a dedicated directory such as "public".`);
  if (publicDirectory === root || !within(root, publicDirectory)) throw refusePublic(`a subdirectory of ${root}`);
  const deleted = deletedOutputOf(publicDirectory);
  // Compared regardless of case, as the file systems of macOS and Windows look names up.
  const inDeleted = path => within(deleted.toLowerCase(), path.toLowerCase());
  if (inDeleted(publicDirectory)) throw refusePublic(`named other than ${deletedOutputName}, to which a build moves the previous output`);
  for (const name of ["components", "content", "static", "templates"]) {
    const directory = paths[`${name}Directory`];
    if (within(publicDirectory, directory) || within(directory, publicDirectory)) throw refusePublic(`separate from directories.${name}`);
    if (inDeleted(directory)) {
      throw new BlyssError(`Cannot use directories.${name} "${directories[name]}": every build deletes ` +
        `${nodePath.relative(root, deleted)}, beside directories.public, so it must be outside it.\nUse another directory.`);
    }
  }
  return paths;
}

// Where a build moves the previous output to delete it (see build in build.js), beside the output. Its name is the
// same for every output, so that a single line of .gitignore covers it.
export const deletedOutputName = ".blyss.deleting";
export const deletedOutputOf = publicDirectory => resolve(publicDirectory, "..", deletedOutputName);
