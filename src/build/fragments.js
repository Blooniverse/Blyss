import { relative } from "node:path";
import { BlyssError } from "../errors.js";
import { lexMarkdown, renderTokens } from "./markdown.js";
import { componentOf, escapeHtml } from "./render.js";
import { isBlank } from "./texts.js";

// Markdown without what its comments hide. Such a comment hides what stands between a line of <!-- and the next line
// that ends in --> or --!>, either of which ends a comment of HTML, whatever that is: the arrows within the lines of a
// diagram, -->, do not end it, as they end a comment of HTML. Within a fenced code block, these lines are the text of
// the block. A comment without an end stops the build, rather than hiding the rest of the file: file names the file in
// the message, and line is the line of the file on which the Markdown starts.
export function withoutHidden(markdown, file, line = 1) {
  const shown = [];
  let opened; // the line of the file that opens the comment that is being read
  let closing; // the line that closes the fenced code block that is being read
  for (const [index, text] of markdown.split("\n").entries()) {
    if (opened) {
      if (/--!?>[ \t]*$/.test(text)) opened = undefined;
    } else if (!closing && /^<!--[ \t]*$/.test(text)) {
      opened = line + index;
    } else {
      shown.push(text);
      const [, fence] = /^ {0,3}(`{3,}|~{3,})/.exec(text) ?? [];
      if (closing?.test(text)) closing = undefined;
      else if (!closing && fence) closing = new RegExp(`^ {0,3}${fence[0]}{${fence.length},}[ \\t]*$`);
    }
  }
  if (opened) {
    throw Object.assign(new BlyssError(`Cannot build ${file}: the comment that opens on line ${opened} has no end, so it ` +
      "would hide the rest of the file.\nEnd it with a line -->."), { line: opened });
  }
  return shown.join("\n");
}

// The Markdown of a file outside the pages, a fragment or a region, read once for all the pages of its language that
// show it: its tokens, without what its comments hide (see withoutHidden), and the values that each of its blocks
// gives its component (see componentOf in render.js), prepared at once, so that invalid settings stop the build before
// it writes. As in a page, a paragraph or a block whose name is that of no component stays as written, and a former
// name stops the build. In the file of a region, given its name, any name that is no component's stops it, as does
// regionPosition, which used to place a block above or below the cards of the region. languages are those of
// site.languages, and components those of the website (see components.js). Returns whether the file shows nothing,
// blank, and tokensFor, which gives its tokens for one page, given its placeholders, which show each component with
// the next id of the page.
export async function readText(projectDir, { sourceFile, languageKey, markdown, markdownLine }, languages, components, region) {
  const file = relative(projectDir, sourceFile);
  const tokens = lexMarkdown(withoutHidden(markdown, file, markdownLine), file, languages[languageKey].labels);
  const shown = new Map();
  for (const [index, token] of tokens.entries()) {
    const { name, block, isCode } = componentOf(token, components.languages);
    if (!name) continue;
    const problem = region ? components.unknown(name) : components.former(name);
    if (problem) throw new BlyssError(`Cannot build ${file}: ${problem}.`);
    if (components.unknown(name)) continue;
    const own = block === undefined ? undefined : components.read(name, block, file, isCode);
    if (region && own && Object.hasOwn(own.metadata, "regionPosition")) {
      throw new BlyssError(`Cannot build ${file}: its {{${name}}} block has regionPosition, but the ${region} shows ` +
        `${region}.md in its order.\nRemove the setting, and move the block to where the ${region} should show it.`);
    }
    shown.set(index, { name, values: own && await components.valuesOf(name, languageKey, own, file) });
  }
  return {
    blank: tokens.every(isBlank),
    tokensFor: placeholders => tokens.map((token, index) => {
      const { name, values } = shown.get(index) ?? {};
      return name ? { type: "html", block: true, raw: token.raw, text: placeholders[name](values) } : token;
    })
  };
}

// The sections of a fragment: each #### heading starts one, which runs up to the next one, and what stands before the
// first one is a section without a heading. Each section is a <div>.
function sectionsOf(tokens) {
  const sections = [[]];
  for (const token of tokens) {
    if (token.type === "heading" && token.depth === 4) sections.push([token]);
    else sections.at(-1).push(token);
  }
  if (sections[0].every(isBlank)) sections.shift();
  return sections.map(section => `<div>\n${renderTokens(section)}</div>`).join("\n");
}

// A Markdown file directly in _content/<language>/, such as footer.md, is a fragment: it is not published, but every
// page of its language can show it in document.html as {{<name>Title}}, {{<name>Content}} and {{<name>Sections}},
// its content split into sections at its #### headings (see sectionsOf). It shows components as a page does (see
// readText). hero.md and overlay.md beside the fragments are none: they hold the hero and the overlay (see
// regions.js). languages are those of site.languages, and components those of the website (see components.js).
// Returns the values of a page in a language, given its placeholders: empty for a fragment that the language lacks,
// and rendered only where a template shows them.
export async function readFragments(projectDir, fragments, languages, components) {
  const empty = {};
  const read = [];
  for (const fragment of fragments) {
    const { sourceFile, languageKey, name, metadata } = fragment;
    if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(name)) {
      throw new BlyssError(`Cannot build ${relative(projectDir, sourceFile)}: templates use its name in placeholders, so it must start ` +
        "with a Latin letter and contain only Latin letters and digits, such as footer.md.");
    }
    Object.assign(empty, { [`${name}Title`]: "", [`${name}Content`]: "", [`${name}Sections`]: "" });
    const { tokensFor } = await readText(projectDir, fragment, languages, components);
    read.push({ languageKey, name, title: escapeHtml(metadata.title), tokensFor });
  }
  return (languageKey, placeholders) => Object.assign({ ...empty }, ...read.filter(fragment => fragment.languageKey === languageKey)
    .map(({ name, title, tokensFor }) => ({
      [`${name}Title`]: title,
      [`${name}Content`]: () => renderTokens(tokensFor(placeholders)),
      [`${name}Sections`]: () => sectionsOf(tokensFor(placeholders))
    })));
}
