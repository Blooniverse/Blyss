// The directives of Blyss for Myst and Jupyter Book 2: the players, the gallery, the slider, contributions and the newest
// posts, and the fields of the front matter that Myst does not know. The theme blyss-myst-theme shows them.
//
//   project:
//     plugins:
//       - _authoring/desktop/blyss-myst-theme/plugin/blyss.mjs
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
const frontMatter = {
  name: "blyss-front-matter", stage: "document",
  plugin: () => (tree, vfile) => {
    if (!/\.md$/.test(vfile.path ?? "")) return;
    const [, block] = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(readFileSync(vfile.path, "utf8")) ?? [];
    if (!block) return;
    const found = {};
    for (const line of block.split(/\r?\n/)) {
      const [, name, value] = /^(\w+):[ \t]+(.+?)[ \t]*$/.exec(line) ?? [];
      if (fields.includes(name)) found[name] = value.replace(/[ \t]+#.*$/, "").replace(/^(["'])(.*)\1$/, "$2");
    }
    if (Object.keys(found).length) tree.children.push({ type: "blyssFrontMatter", fields: found });
  }
};

export default { name: "Blyss", author: "Blooniverse", license: "GPL-3.0-only", directives: [...directives, contribution, recentPosts], transforms: [frontMatter] };
