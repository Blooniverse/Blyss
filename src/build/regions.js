import { join, relative } from "node:path";
import { BlyssError } from "../errors.js";
import { readText } from "./fragments.js";
import { kinds } from "./render.js";
import { listOf, refuse } from "./settings.js";

const isObject = value => typeof value === "object" && value !== null && !Array.isArray(value);

// An object of switches, such as { page: true, post: false }: each key is on (true) or off (false). unknown tells
// what is wrong with a key, if anything.
function switchesOf(setting, switches = {}, unknown) {
  if (!isObject(switches)) throw refuse(setting, switches, "an object of switches, each true (on) or false (off)");
  for (const [key, on] of Object.entries(switches)) {
    const problem = unknown(key);
    if (problem) throw new BlyssError(`Cannot use ${setting}.${key}: ${problem}.`);
    if (typeof on !== "boolean") throw refuse(`${setting}.${key}`, on, "true (on) or false (off)");
  }
  return switches;
}

// The settings of a region in blyss.config.js. Its file in each language holds all that it shows now, which its
// settings components and cards, earlier texts, used to switch on and off.
function assertSettings(name, settings = {}, contentDirectory) {
  if (!isObject(settings)) throw refuse(name, settings, "an object of settings");
  const file = join(contentDirectory, "<language>", `${name}.md`);
  if (settings.components !== undefined) {
    throw new BlyssError(`Cannot use ${name}.components: the ${name} shows the components of ${file}, which this setting ` +
      "used to switch on and off.\nRemove the setting, and name each component that it switches on in that file.");
  }
  const cards = ["cards", "texts"].find(setting => settings[setting] !== undefined);
  if (cards) {
    throw new BlyssError(`Cannot use ${name}.${cards}: the ${name} shows the cards of ${file}, which this setting used ` +
      "to switch on and off.\nRemove the setting.");
  }
}

// The placeholders with which the template of a region used to show its parts: its components, above and below its
// cards, and its cards with their title, earlier its texts. {{content}} shows all of it.
const formerPlaceholders = ["components", "cardsTitle", "cards", "componentsBelow", "textsTitle", "texts"];

// The hero and the overlay are the regions of a page: the hero belongs to the home pages and the overlay to the kinds
// of pages that overlay.showOn does not switch off. Each region has
// - a template, <region>.html, which {{<region>}} shows in document.html; without it, the website lacks the region;
// - a text in each language, _content/<language>/<region>.md, which the template shows with {{content}}: Markdown as
//   in a page, with components, directives such as a {grid} of {card}s, and comments that hide what they hold (see
//   readText in fragments.js). A language that lacks the file, or whose file shows nothing, lacks the region.
// The cards of a region used to stand in <region>Cards.md, earlier <region>Texts.md. synchroniseHeroOverlay gives the
// overlay the text of the hero instead of its own. templateFile names the file of a template in a message, files are
// those directly in the content of a language, the regions and the fragments, and components are those of the
// website (see components.js).
export async function arrangeRegions(projectDir, config, templates, templateFile, files, components) {
  const { synchroniseHeroOverlay = false } = config;
  if (typeof synchroniseHeroOverlay !== "boolean") throw refuse("synchroniseHeroOverlay", synchroniseHeroOverlay, "true (on) or false (off)");
  for (const name of ["hero", "overlay"]) assertSettings(name, config[name], config.directories.content);
  const showOn = switchesOf("overlay.showOn", config.overlay?.showOn, kind =>
    kinds.includes(kind) ? "" : `there is no kind of page "${kind}", only ${listOf(kinds, "and")}`);
  const regions = {
    hero: { source: "hero", showOn: { home: true } },
    overlay: { source: synchroniseHeroOverlay ? "hero" : "overlay", showOn: { ...Object.fromEntries(kinds.map(kind => [kind, true])), ...showOn } }
  };
  // A fragment or a component of the website may bear the name of a former placeholder, which then shows it.
  const provided = new Set(files.filter(file => file.type === "fragment")
    .flatMap(({ name }) => [`${name}Title`, `${name}Content`, `${name}Sections`]));
  const isFormer = key => !provided.has(key) && components.unknown(key);
  for (const name of Object.keys(regions)) {
    const former = formerPlaceholders.filter(key => templates[name]?.includes(`{{${key}}}`) && isFormer(key)).map(key => `{{${key}}}`);
    if (former.length) {
      throw Object.assign(new BlyssError(`Cannot build with ${templateFile(name)}: it shows the ${name} in parts, with ` +
        `${former.join(", ").replace(/, (?=[^,]*$)/, " and ")}, but ${name}.md holds all of the ${name} now.\n` +
        `Replace ${former.length > 1 ? "them" : "it"} with one {{content}}, which shows that file.`), { file: templateFile(name) });
    }
  }
  const texts = new Map();
  for (const file of files) {
    const region = Object.keys(regions).find(region => [`${region}Cards`, `${region}Texts`].includes(file.name));
    if (region) {
      const source = relative(projectDir, file.sourceFile);
      throw Object.assign(new BlyssError(`Cannot build ${source}: the ${region} shows only ${region}.md beside it, ` +
        `which holds its cards now.\nMove the cards into ${region}.md: the title as a ### heading, then a {grid} with a {card} ` +
        "for each #### heading. Then delete this file."), { file: source });
    }
    if (file.type === "region") {
      texts.set(`${file.name}/${file.languageKey}`, await readText(projectDir, file, config.site.languages, components, file.name));
    }
  }

  return {
    // The regions of a page of a kind in a language, by name: undefined unless the region has a template, belongs to
    // that kind of page and has content in that language.
    of(kind, languageKey) {
      return Object.fromEntries(Object.entries(regions).map(([name, { source, showOn }]) => {
        const text = texts.get(`${source}/${languageKey}`);
        const shown = templates[name] !== undefined && showOn[kind] && text && !text.blank;
        return [name, shown ? { template: templates[name], tokensFor: text.tokensFor, markdown: text.markdown, source } : undefined];
      }));
    }
  };
}
