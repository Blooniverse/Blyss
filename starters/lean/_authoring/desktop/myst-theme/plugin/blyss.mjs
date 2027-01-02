// The directives of Blyss for Myst and Jupyter Book 2: the players, the gallery, the slider, contributions and the newest
// posts, and the fields of the front matter that Myst does not know. The theme around this folder shows them.
//
//   project:
//     plugins:
//       - _authoring/desktop/myst-theme/plugin/blyss.mjs
import { readFileSync } from "node:fs";

const text = { type: String };
const yesOrNo = { type: Boolean };
const player = {
  title: text, controls: text, mode: text, width: text, height: text, repeat: text, showPlaylist: yesOrNo, shuffle: yesOrNo, autoplayNext: yesOrNo,
  libraryHls: text, libraryDash: text
};
const components = {
  componentMediaPlayer: { ...player, aspectRatio: text, textStyle: text, imageDuration: text, textDuration: text },
  componentVideoPlayer: { ...player, aspectRatio: text },
  componentAudioPlayer: player,
  componentGallery: { title: text, heightOverall: text, heightCenter: text, heightExpanded: text, animationSpeedScrolling: text, animationSpeedImgEnlargement: text, fontSizeText: text },
  componentSlider: { title: text, start: { type: Number }, end: { type: Number }, steps: { type: Object } }
};

// The steps of a slider, as a list of YAML with a value and a description each, as in Blyss, or in one line: "1: Opening
// day; 6: Half a year". Myst converts only texts, numbers and truth values, so they come from the directive as written.
function stepsOf(value, vfile, node) {
  if (Array.isArray(value)) return value;
  return String(value).replace(/^(["'])(.*)\1$/, "$2").split(";").map(part => part.trim()).filter(Boolean).flatMap(part => {
    const [, number, description] = /^(-?\d+)\s*:\s*(.+)$/.exec(part) ?? [];
    if (number === undefined) {
      vfile.message(`{componentSlider} cannot read the step ${JSON.stringify(part)}: write it as "6: Half a year".`, node.position, "blyss");
      return [];
    }
    return [{ value: Number(number), description }];
  });
}

const directives = Object.entries(components).map(([name, options]) => ({
  name, options, body: { type: "myst" },
  run({ options: given = {}, body = [], node }, vfile) {
    const settings = Object.fromEntries(Object.entries(given).filter(([key]) => Object.hasOwn(options, key)));
    if (node.options?.steps !== undefined && options.steps) settings.steps = stepsOf(node.options.steps, vfile, node);
    return [{ type: "blyssComponent", name, settings, children: body }];
  }
}));

const contribution = {
  name: "contribution", options: { by: { type: String, required: true }, author: text, date: text, label: text }, body: { type: "myst", required: true },
  run: ({ options: { by, author, date, label } = {}, body, node }, vfile) => {
    if (!["human", "agent"].includes(by)) vfile.message(`{contribution} cannot use by ${JSON.stringify(by)}, which must be "human" or "agent".`, node.position, "blyss");
    return [{ type: "blyssContribution", by, author, date, ...(label ? { label, identifier: label, html_id: label } : {}), children: body }];
  }
};
const recentPosts = { name: "recentPosts", run: () => [{ type: "blyssRecentPosts" }] };

// Fields that Blyss knows and Myst leaves out with a message.
const fields = ["translationKey", "dateModified", "draft"];

// A value in one line of YAML: in quotes, a # is a part of it; elsewhere, one after a space starts a comment.
function valueOf(text) {
  const [, double, single] = /^(?:"((?:[^"\\]|\\.)*)"|'((?:[^']|'')*)')[ \t]*(?:#.*)?$/.exec(text) ?? [];
  if (double !== undefined) {
    try {
      return JSON.parse(`"${double}"`);
    } catch {
      return double;
    }
  }
  return single?.replaceAll("''", "'") ?? text.replace(/(?:^|[ \t]+)#.*$/, "").trim();
}

// The lines of the front matter, found as Myst finds it: between lines of three dashes or more, the last of which a file
// may lack, or in a code block of YAML at the start of the text.
function linesOf(source) {
  const lines = source.replace(/^\uFEFF/, "").split(/\r\n?|\n/);
  const [dashes] = /^-{3,}/.exec(lines[0]) ?? [];
  if (dashes) {
    const isEnd = line => line === "..." || (/^ {0,3}(-+)[ \t]*$/.exec(line)?.[1].length ?? 0) >= dashes.length;
    const end = lines.findIndex((line, index) => index > 0 && isEnd(line));
    return lines.slice(1, end === -1 ? undefined : end);
  }
  const start = lines.findIndex(line => line.trim());
  const [, fence] = /^ {0,3}(`{3,}|~{3,})[ \t]*yaml\b/.exec(lines[start] ?? "") ?? [];
  if (!fence) return [];
  const end = lines.findIndex((line, index) => index > start && line.trim().startsWith(fence));
  return lines.slice(start + 1, end === -1 ? undefined : end);
}

// The fields of a front matter that stand at its top level, which all lines of that level share the indentation of. This
// reads values of one line only. A draft that is written in another way gets a value that stops the build, since Myst
// would publish it without a word.
function readFields(source) {
  const lines = linesOf(source).filter(line => /^[ \t]*[^\s#]/.test(line));
  const indentationOf = line => /^[ \t]*/.exec(line)[0];
  const indentation = indentationOf(lines[0] ?? "");
  const found = {};
  // Fields in braces, as in {title: Start, draft: true}.
  if (lines[0]?.trim().startsWith("{")) {
    // A text in quotes can hold the same words: of two values that differ, which one counts is open.
    const values = new Set([...lines.join("\n").matchAll(/[{,]\s*(?:#.*\n\s*)*["']?draft["']?\s*:\s*["']?([^\s"',}]*)/g)].map(([, value]) => value || "unreadable"));
    return values.size ? { draft: values.size > 1 ? "unreadable" : [...values][0] } : {};
  }
  lines.forEach((line, index) => {
    if (indentationOf(line) !== indentation) return;
    if (/^\?[ \t]+["']?draft\b/.test(line.trim())) found.draft = "unreadable";
    const [, name, value = ""] = /^["']?(\w+)["']?[ \t]*:(?:[ \t]+(.*))?$/.exec(line.trim()) ?? [];
    if (!fields.includes(name)) return;
    found[name] = valueOf(value);
    const isContinued = indentationOf(lines[index + 1] ?? "").length > indentation.length;
    if (name === "draft" && isContinued) found.draft = "unreadable";
  });
  return found;
}

// The front matter of a notebook is in its metadata and at the start of its first cell, which counts more.
function fieldsOf(path) {
  const source = readFileSync(path, "utf8");
  if (!/\.ipynb$/i.test(path)) return readFields(source);
  const { metadata = {}, cells = [] } = JSON.parse(source);
  const own = Object.entries(metadata).filter(([name, value]) => fields.includes(name) && value !== null).map(([name, value]) => [name, String(value)]);
  const first = cells[0]?.cell_type === "markdown" ? readFields([cells[0].source ?? ""].flat().join("")) : {};
  return { ...Object.fromEntries(own), ...Object.fromEntries(Object.entries(first).filter(([, value]) => value)) };
}

const frontMatter = {
  name: "blyss-front-matter", stage: "document",
  plugin: () => (tree, vfile) => {
    if (!/\.(?:md|ipynb)$/i.test(vfile.path ?? "")) return;
    const found = fieldsOf(vfile.path);
    if (found.draft && !/^(?:true|false)$/i.test(found.draft)) vfile.message(`draft is ${JSON.stringify(found.draft)}: write it in one line, as in "draft: true".`, undefined, "blyss");
    if (Object.keys(found).length) tree.children.push({ type: "blyssFrontMatter", fields: found });
  }
};

export default { name: "Blyss", author: "Blooniverse", license: "GPL-3.0-only", directives: [...directives, contribution, recentPosts], transforms: [frontMatter] };
