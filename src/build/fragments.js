import { relative } from "node:path";
import { BlyssError } from "../errors.js";
import { lexMarkdown, renderTokens } from "./markdown.js";
import { escapeHtml } from "./render.js";

// Whitespace, link reference definitions and comments before the first section of a fragment make no section.
function isWhitespaceAndHtmlComments(raw) {
  let i = 0;
  while (i < raw.length) {
    while (i < raw.length && /\s/.test(raw[i])) i++;
    if (i >= raw.length) return true;
    if (!raw.startsWith("<!--", i)) return false;
    const end = raw.indexOf("-->", i + 4);
    if (end === -1) return false;
    i = end + 3;
  }
  return true;
}

const isBlank = token =>
  token.type === "space" || token.type === "def" || (token.type === "html" && isWhitespaceAndHtmlComments(token.raw));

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
// its content split into sections at its #### headings (see sectionsOf). Returns these values by language, empty for
// a language that lacks a fragment of another one. heroCards.md and overlayCards.md also hold the cards of the hero
// and of the overlay (see regions.js); hero.md and overlay.md beside them are no fragments, but show the components
// of these regions. languages are those of site.languages.
export function renderFragments(projectDir, fragments, languages) {
  const valuesByLanguage = new Map(Object.keys(languages).map(languageKey => [languageKey, {}]));
  for (const { name } of fragments) {
    for (const values of valuesByLanguage.values()) {
      Object.assign(values, { [`${name}Title`]: "", [`${name}Content`]: "", [`${name}Sections`]: "" });
    }
  }
  for (const { sourceFile, languageKey, name, metadata, markdown } of fragments) {
    const file = relative(projectDir, sourceFile);
    if (!/^[a-zA-Z][a-zA-Z0-9]*$/.test(name)) {
      throw new BlyssError(`Cannot build ${file}: templates use its name in placeholders, so it must start with a Latin letter ` +
        "and contain only Latin letters and digits, such as heroCards.md.");
    }
    const values = valuesByLanguage.get(languageKey);
    const tokens = lexMarkdown(markdown, file, languages[languageKey].labels);
    values[`${name}Title`] = escapeHtml(metadata.title);
    values[`${name}Content`] = renderTokens(tokens);
    values[`${name}Sections`] = sectionsOf(tokens);
  }
  return valuesByLanguage;
}
