import { relative } from "node:path";
import { BlyssError } from "../errors.js";
import { directiveFence, hiddenLine } from "./directives.js";
import { lexMarkdown, renderTokens } from "./markdown.js";
import { componentOf, escapeHtml } from "./render.js";
import { isBlank } from "./texts.js";

// Markdown without what its comments hide. Such a comment hides what stands between a line of <!-- and the next line
// that ends in --> or --!>, either of which ends a comment of HTML, whatever that is: the arrows within the lines of a
// diagram, -->, do not end it, as they end a comment of HTML. Each of its lines becomes an empty comment, hiddenLine,
// so that marked parts the blocks around it as around a comment in a page: a list that it interrupts ends there,
// rather than becoming loose, and a block of HTML around it stays whole, as no blank line ends it. readText then
// removes these empty comments (see withoutMarks), and so do the options and the ends of a directive (see partsOf in
// directives.js). Within a fenced code block, these lines are the text of the block, but not within a directive, whose
// text is Markdown even between fences of backticks. A comment without an end stops the build, rather than hiding the
// rest of the file: file names the file in the message, and line is the line of the file on which the Markdown starts.
export function withoutHidden(markdown, file, line = 1) {
  const shown = [];
  let opened; // the line of the file that opens the comment that is being read
  let closing; // the line that closes the fenced code block that is being read
  const directives = []; // the lines that close the directives that are being read, the outermost first
  for (const [index, text] of markdown.split("\n").entries()) {
    if (opened) {
      if (/--!?>[ \t]*$/.test(text)) opened = undefined;
      shown.push(hiddenLine);
      continue;
    }
    if (!closing && /^<!--[ \t]*$/.test(text)) {
      opened = line + index;
      shown.push(hiddenLine);
      continue;
    }
    shown.push(text);
    // As in the tokenizer of directives (see directives.js), a directive ends at the first line that closes it, even
    // within a code block, and so do the directives within it. A fence within a block of HTML counts too, though
    // marked takes it for text: after one without its end, a comment stays as written.
    const closed = directives.findIndex(close => close.test(text));
    if (closed !== -1) {
      directives.length = closed;
      closing = undefined;
    } else if (closing) {
      if (closing.test(text)) closing = undefined;
    } else {
      const directive = directiveFence(text);
      const fence = directive || /^ {0,3}(`{3,}|~{3,})/.exec(text)?.[1];
      if (fence) {
        const close = new RegExp(`^ {0,3}${fence[0]}{${fence.length},}[ \\t]*$`);
        if (directive) directives.push(close);
        else closing = close;
      }
    }
  }
  if (opened) {
    throw Object.assign(new BlyssError(`Cannot build ${file}: the comment that opens on line ${opened} has no end, so it ` +
      "would hide the rest of the file.\nEnd it with a line -->."), { line: opened });
  }
  return shown.join("\n");
}

// The tokens without the empty comments that withoutHidden leaves in place of the lines that a comment hides, down into
// the texts of directives, once marked has parted the blocks around them: the pages show nothing of such a comment. A
// formula on lines of its own and a block of HTML run up to their ends across such lines, which they lose too, so
// that none shows as text or breaks a script, as within <pre>, <textarea> or <script>, also within another element,
// as in <div><textarea>. In a block of HTML, a comment that is still open ends at the first of them, as it does in the
// file, so that one stays: without it, the comment would hide the rest of the page.
const mark = new RegExp(`^${hiddenLine}(?:\\n|$)`, "gm");
const marks = new RegExp(`^(${hiddenLine}(?:\\n|$))|<!--(?:-?>|[\\s\\S]*?--!?>)`, "gm");
const withoutMarks = tokens => tokens.flatMap(token => {
  if (token.type === "html" && token.block) {
    const unmarked = html => html.replace(marks, (comment, line) => (line ? "" : comment));
    const raw = unmarked(token.raw);
    return raw.trim() ? [{ ...token, raw, text: unmarked(token.text) }] : [];
  }
  if (token.type === "blockMath") return [{ ...token, raw: token.raw.replace(mark, ""), latex: token.latex.replace(mark, "") }];
  return Array.isArray(token.tokens) ? [{ ...token, tokens: withoutMarks(token.tokens) }] : [token];
});

// The Markdown of a file outside the pages, a fragment or a region, read once for all the pages of its language that
// show it: its tokens, without what its comments hide (see withoutHidden), and the values that each of its blocks
// gives its component (see componentOf in render.js), prepared at once, so that invalid settings stop the build before
// it writes. As in a page, a paragraph or a block whose name is that of no component stays as written, and a former
// name stops the build. In the file of a region, given its name, any name that is no component's stops it, as does
// regionPosition, which used to place a block above or below the cards of the region. languages are those of
// site.languages, and components those of the website (see components.js). Returns whether the file shows nothing,
// blank, and tokensFor, which gives its tokens for one page, given its placeholders, which show each component with
// the next id of the page. Its errors name the file, so that blyss check reports it even if its path has a space.
export function readText(projectDir, text, languages, components, region) {
  const file = relative(projectDir, text.sourceFile);
  return tokensOf(file, text, languages, components, region).catch(error => {
    if (error instanceof BlyssError) error.file ??= file;
    throw error;
  });
}

async function tokensOf(file, { languageKey, markdown, markdownLine }, languages, components, region) {
  const tokens = withoutMarks(lexMarkdown(withoutHidden(markdown, file, markdownLine), file, languages[languageKey].labels));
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
  // The rest renders once here, even if no page shows the file, so that what cannot show stops the build too.
  renderTokens(tokens.map((token, index) => (shown.has(index) ? { type: "space", raw: "" } : token)));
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
      const file = relative(projectDir, sourceFile);
      throw Object.assign(new BlyssError(`Cannot build ${file}: templates use its name in placeholders, so it must start ` +
        "with a Latin letter and contain only Latin letters and digits, such as footer.md."), { file });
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
