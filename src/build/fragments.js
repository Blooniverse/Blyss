import { relative } from "node:path";
import { BlyssError } from "../errors.js";
import { directiveFence, hiddenLine } from "./directives.js";
import { lexMarkdown, renderTokens } from "./markdown.js";
import { componentsIn, escapeHtml } from "./render.js";
import { isBlank } from "./texts.js";

// Markdown without what its comments hide. Such a comment hides what stands between a line of <!-- and the next line
// that ends in --> or --!>, either of which ends a comment of HTML, whatever that is: the arrows within the lines of a
// diagram, -->, do not end it, as they end a comment of HTML. Each of its lines becomes an empty comment, hiddenLine,
// so that marked parts the blocks around it as around a comment in a page: a list that it interrupts ends there,
// rather than becoming loose, and a block of HTML around it stays whole, as no blank line ends it. readText then
// removes these empty comments (see withoutMarks), and so do the options and the ends of a directive (see partsOf in
// directives.js). Within a fenced code block, these lines are the text of the block, and so they are within a component,
// which reads its text itself, but not within another directive, whose text is Markdown even between fences of
// backticks. names are those of the components (see directives.js). A comment without an end stops the build, rather than hiding the
// rest of the file: file names the file in the message, and line is the line of the file on which the Markdown starts.
export function withoutHidden(markdown, file, line = 1, names = undefined) {
  const shown = [];
  let opened; // the line of the file that opens the comment that is being read
  let closing; // the line that closes the fenced code block or the component that is being read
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
      const fence = directive || directiveFence(text, names) || /^ {0,3}(`{3,}|~{3,})/.exec(text)?.[1];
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

// Several empty comments in a row, of which one parts the blocks around them just as well.
const hiddenRuns = new RegExp(`^${hiddenLine}(?:\\n${hiddenLine})+$`, "gm");

// The Markdown of a file outside the pages, a fragment or a region, read once for all the pages of its language that
// show it: its tokens, without what its comments hide (see withoutHidden), and the values that each of its directives
// gives its component (see componentsIn in render.js), prepared at once, so that invalid settings stop the build before
// it writes. In the file of a region, given its name, regionPosition stops the build, which used to place a block above
// or below the cards of the region. languages are those of site.languages, and components those of the website (see
// components.js). Returns whether the file shows nothing, blank, and tokensFor, which gives its tokens for one page,
// given its placeholders, which show each component with the next id of the page: they are to be rendered at once,
// before the next page sets its own, and markdown, the Markdown that it shows. Its errors name the file, so that blyss check reports it even if its path has a
// space.
export function readText(projectDir, text, languages, components, region) {
  const file = relative(projectDir, text.sourceFile);
  return tokensOf(file, text, languages, components, region).catch(error => {
    if (error instanceof BlyssError) error.file ??= file;
    throw error;
  });
}

async function tokensOf(file, { languageKey, markdown, markdownLine }, languages, components, region) {
  const { names } = components;
  const visible = withoutHidden(markdown, file, markdownLine, names);
  const tokens = withoutMarks(lexMarkdown(visible, file, languages[languageKey].labels, names));
  const shown = [];
  for (const token of componentsIn([tokens], file, components, region)) {
    const { name, own } = token;
    if (region && own && Object.hasOwn(own.metadata, "regionPosition")) {
      throw new BlyssError(`Cannot build ${file}: its {${own.directive ?? name}} block has regionPosition, but the ${region} shows ` +
        `${region}.md in its order.\nRemove the setting, and move the block to where the ${region} should show it.`);
    }
    shown.push({ token, values: own && await components.valuesOf(name, languageKey, own, file) });
  }
  // The rest renders once here, even if no page shows the file, so that what cannot show stops the build too.
  renderTokens(tokens);
  return {
    blank: tokens.every(isBlank),
    markdown: visible.replace(hiddenRuns, hiddenLine),
    tokensFor(placeholders) {
      for (const { token, values } of shown) token.html = placeholders[token.name](values);
      return tokens;
    }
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
// Returns valuesOf, which gives the values of a page in a language, given its placeholders: empty for a fragment that the
// language lacks, and rendered only where a template shows them; and markdownOf, which gives the title and the Markdown
// of each fragment of a language, by name.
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
    const { tokensFor, markdown } = await readText(projectDir, fragment, languages, components);
    read.push({ languageKey, name, title: metadata.title, markdown, tokensFor });
  }
  const of = languageKey => read.filter(fragment => fragment.languageKey === languageKey);
  return {
    valuesOf: (languageKey, placeholders) => Object.assign({ ...empty }, ...of(languageKey).map(({ name, title, tokensFor }) => ({
      [`${name}Title`]: escapeHtml(title),
      [`${name}Content`]: () => renderTokens(tokensFor(placeholders)),
      [`${name}Sections`]: () => sectionsOf(tokensFor(placeholders))
    }))),
    markdownOf: languageKey => Object.fromEntries(of(languageKey).map(({ name, title, markdown }) => [name, { title, markdown }]))
  };
}
