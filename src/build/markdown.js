import { BlyssError } from "../errors.js";
import { fillCite, referenceOf, sourceNamed } from "./citations.js";
import { directives, labelDocument, referDocument } from "./directives.js";
import { escapeHtml } from "./html.js";
import { hljs, Marked, temml } from "./libraries.js";

// Every Markdown text of a website is read here, so that formulas and code look the same everywhere: also in the
// browser, which loads this module and those that it imports as they are (see browser.js). They use nothing that
// only Node.js has.

// The text that is being read: its file, which the errors of its formulas and of its directives name, the labels of
// its language, which title its callouts, whether it is the text of a page, of a post or of a doc, which alone has
// labels and numbers, the names of the components that it can show (see directives.js), and whether only its outline
// is read (see outlineOf).
const reading = { file: undefined, labels: undefined, document: false, names: undefined, sources: undefined, outline: false };

// Formulas are LaTeX, which Temml turns into MathML. As in Pandoc, $…$ is a formula within a text: no space follows
// its first $ or precedes its second, and no digit follows that one, so that "$5 and $10" stays a text; it ends
// before a code span, whose ` it cannot contain. $$…$$ is a formula on lines of its own, or one within a text that is
// shown like it. As in MyST, {math}`…` is a formula within a text as well: like the code of a code span, its LaTeX
// stands between two runs of backticks of the same length, so that it can hold dollar signs. A label in brackets can
// follow a formula on lines of its own, as in $$ … $$ (eq-area).
const displayed = /\$\$((?:\\[\s\S]|[^\\$]|\$(?!\$))+?)\$\$/.source;
const withinText = /\$(?![\s$])((?:\\[\s\S]|[^\\$`])+?)(?<!\s)\$(?!\d)/.source;
const role = /\{[ \t]*math[ \t]*\}(?<run>`+)(?!`)(?<role>[\s\S]+?)(?<!`)\k<run>(?!`)/.source;
const onOwnLines = ` {0,3}${displayed}[ \\t]*(?:\\(([^()\\s]+)\\)[ \\t]*)?(?:\\n+|$)`;
export const blockMath = new RegExp(`^${onOwnLines}`);
const inlineMath = new RegExp(`^(?:${displayed}|${withinText}|${role})`);
const anyMath = new RegExp(`${displayed}|${withinText}`, "g");

// The MathML that Temml writes for a formula, which is checked only where it is shown.
function writeMathMl({ raw, latex, display, file, line, isOfSource }) {
  try {
    return temml.renderToString(latex, { displayMode: display, throwOnError: true });
  } catch (error) {
    const [written, reason] = [raw, error.message].map(text => text.trim().replace(/\s+/g, " "));
    const invalid = new BlyssError(`Cannot build ${file}: its formula ${written}${isOfSource ? ` on line ${line}` : ""} is not valid LaTeX.\n${reason}` +
      (written.startsWith("$") ? "\nWrite \\$ for a dollar sign that starts no formula." : ""), { cause: error });
    // A formula of a source stands in its .bib file, not in the text that cites it.
    throw isOfSource ? Object.assign(invalid, { file, line }) : invalid;
  }
}

// The place of the number of a line that an environment of LaTeX numbers, such as align: Temml leaves it to its
// stylesheet to count these lines. Blyss writes their numbers itself, for the formulas on lines of their own of a
// page, of a post or of a doc (see numberFormulas); any other formula has none, so that no number stands twice on
// a page.
const counted = '<mtext><span class="tml-eqn"></span></mtext>';
const toMathMl = token => token.mathml ?? writeMathMl(token).replaceAll(counted, "<mtext></mtext>");

// The start of the first block that matches pattern within the paragraph at the start of src, which ends at the next
// blank line: marked asks for every paragraph, so that the search must not run to the end of the text. Marked reads
// the paragraph from the lines above that start, which must be whole: it knows a line that opens a code block, whose
// code the lines below it are, by the end of that line.
function interrupts(pattern) {
  const next = new RegExp(`\\n(?:[ \\t]*\\n|${pattern})`);
  return src => {
    const match = next.exec(src);
    return match && /\S/.test(match[0]) ? match.index + 1 : -1;
  };
}

const math = {
  extensions: [{
    name: "blockMath",
    level: "block",
    start: interrupts(onOwnLines),
    tokenizer(src) {
      const match = blockMath.exec(src);
      if (!match) return undefined;
      if (match[2] !== undefined && !reading.document) {
        throw new BlyssError(`Cannot build ${reading.file}: its formula ${match[0].trim().replace(/\s+/g, " ")} has a label, ` +
          "but only the text of a page, of a post or of a doc has labels and numbers.");
      }
      return { type: "blockMath", raw: match[0], latex: match[1], display: true, file: reading.file, label: match[2] };
    },
    renderer: token => `<div class="math"${token.label === undefined ? "" : ` id="${escapeHtml(token.label)}"`}>${toMathMl(token)}</div>\n`
  }, {
    name: "inlineMath",
    level: "inline",
    // The next formula that the text of marked would run over: a $, or the braces of {math} before a backtick. That
    // text stops by itself before each of the other characters below; only a run of ` or ~ at its start belongs
    // to it.
    start(src) {
      const run = /^[`~]*/.exec(src)[0].length;
      const next = src.slice(run).search(/[$\\<![`*~_]/);
      if (next < 0) return -1;
      if (src[run + next] === "$") return run + next;
      return src[run + next] === "`" ? src.slice(0, run + next).search(/\{[ \t]*math[ \t]*\}$/) : -1;
    },
    tokenizer(src) {
      const match = inlineMath.exec(src);
      if (!match) return undefined;
      return { type: "inlineMath", raw: match[0], latex: match[1] ?? match[2] ?? match.groups.role, display: match[1] !== undefined, file: reading.file };
    },
    renderer: toMathMl
  }],
  // The * and _ of a formula neither start nor end an emphasis.
  hooks: {
    emStrongMask: src => src.replace(anyMath, formula => "a".repeat(formula.length))
  },
  // The description of an image is plain text, in which a formula stays as it is written, and anything that holds a
  // text, such as an emphasis or a role that is an element, is only that text, as in MyST.
  renderer: {
    image(token) {
      const plain = part => (part.type === "inlineMath" ? [{ type: "text", raw: part.raw, text: part.raw }]
        : part.type === "role" || part.tokens?.length ? part.tokens.flatMap(plain) : [part]);
      token.tokens = token.tokens?.flatMap(plain);
      return false; // marked shows the image
    }
  }
};

// Code in a language that highlight.js knows is highlighted: the stylesheet colours its hljs-… classes. A code block
// scrolls sideways where a line is longer than the text is wide; its tabindex lets the keyboard reach and scroll it.
const code = {
  renderer: {
    code({ text, lang }) {
      const language = lang?.match(/^\S+/)?.[0];
      const source = text.replace(/\n$/, "");
      const highlighted = language && hljs.getLanguage(language) ? hljs.highlight(source, { language, ignoreIllegals: true }).value : escapeHtml(source);
      return `<pre tabindex="0"><code${language ? ` class="language-${escapeHtml(language)}"` : ""}>${highlighted}\n</code></pre>\n`;
    }
  }
};

// Footnotes, as on GitHub: [^name] in a text refers to the footnote that "[^name]: Text" defines on a line of its own,
// whatever the case of the name; further lines and paragraphs of a footnote are indented by four spaces.
const definition = / {0,3}\[\^([^\]\s]+)\]:/.source;
const footnote = new RegExp(`^${definition}[ \\t]*(.*(?:\\n+(?: {4}|\\t).*)*)(?:\\n+|$)`);
const footnotes = {
  extensions: [{
    name: "footnote",
    level: "block",
    start: interrupts(definition),
    tokenizer(src) {
      const match = footnote.exec(src);
      if (!match) return undefined;
      const tokens = this.lexer.blockTokens(match[2].replace(/^(?: {4}|\t)/gm, ""), []);
      return { type: "footnote", raw: match[0], label: match[1].toLowerCase(), tokens };
    },
    renderer: () => "" // shown at the end of the text, see lexDocument
  }, {
    // The footnotes at the end of the text. They render with it, once their components are known.
    name: "footnotes",
    renderer({ notes, labels }) {
      const items = notes.map(({ number, references, tokens }) => {
        const back = backTo(references, labels);
        const html = renderTokens(tokens);
        // The links back follow the text of the footnote in its last paragraph, if it ends with one.
        return `<li id="fn:${number}">\n${html.endsWith("</p>\n") ? `${html.slice(0, -5)} ${back}</p>\n` : `${html}<p>${back}</p>\n`}</li>`;
      });
      return `<section class="footnotes" role="doc-endnotes" aria-label="${escapeHtml(labels.footnotes)}">\n<ol>\n${items.join("\n")}\n</ol>\n</section>\n`;
    }
  }, {
    name: "footnoteRef",
    level: "inline", // marked's text stops before every [, so that no start is needed
    // The text of a link and the description of an image cannot hold a link, so a reference stays as it is written.
    tokenizer(src) {
      const match = !this.lexer.state.inLink && /^\[\^([^\]\s]+)\]/.exec(src);
      if (match) return { type: "footnoteRef", raw: match[0], label: match[1].toLowerCase() };
    },
    // So does a reference without a footnote.
    renderer: ({ raw, number, id }) => (number
      ? `<sup class="footnote-ref"><a href="#fn:${number}" id="${id}" role="doc-noteref">${number}</a></sup>` : escapeHtml(raw))
  }]
};

// The links back from a footnote or a source to where the text refers to it. They follow its last words.
const backTo = (references, { backToText }) => references.map(({ id }, count) =>
  `<a href="#${id}" role="doc-backlink" aria-label="${escapeHtml(backToText)}">↩︎${count ? `<sup>${count + 1}</sup>` : ""}</a>`).join(" ");

// The citations of the text of a page, of a post or of a doc (see citations.js), each a link to its source in the list
// that follows the text, which links back.
const citations = {
  extensions: [{
    name: "cite",
    renderer({ tokens }) { return this.parser.parseInline(tokens); }
  }, {
    name: "citation",
    renderer({ number, id, unlinked, tokens }) {
      const text = this.parser.parseInline(tokens);
      return unlinked ? `<span id="${id}">${text}</span>` : `<a href="#bib:${number}" id="${id}" role="doc-biblioref">${text}</a>`;
    }
  }, {
    name: "sources",
    renderer: ({ sources, labels }) => `<ol>\n${sources.map(({ source, references }, at) =>
      `<li id="bib:${at + 1}">${renderInlineTokens(referenceOf(source, labels))} ${backTo(references, labels)}</li>\n`).join("")}</ol>\n`
  }]
};

const myst = directives(reading, interrupts);
const texts = new Marked(math, code, myst);
const documents = new Marked(math, code, myst, footnotes, citations);

// What reads the Markdown in place of marked's lexer, giving the tokens that marked would give: myst-parser, if a build
// is told to use it (see readerOf in build.js and myst.js), and otherwise none. A build gives each of its languages
// labels of their own, which lead to its reader: builds that run at once each keep theirs.
const readers = new WeakMap();
export const readWith = (read, languages) => {
  for (const { labels } of Object.values(languages)) readers.set(labels, read);
};

// The sources that the texts of a website can cite, those of its .bib files, by the labels of each language as well. The
// browser has none: a citation stays as it is written there.
const bibliographies = new WeakMap();
export const citeWith = (sources, languages) => {
  for (const { labels } of Object.values(languages)) bibliographies.set(labels, sources);
};
// The same labels for a text that a build reads as the browser does: by the same reader, but without sources.
export const withoutSources = labels => {
  const own = { ...labels };
  readers.set(own, readers.get(labels));
  return own;
};

function read(file, labels, markdown, marked, names, document = false) {
  Object.assign(reading, { file, labels, document, names, sources: bibliographies.get(labels), outline: false });
  const reader = readers.get(labels);
  return reader ? reader(markdown, reading) : marked.lexer(markdown);
}

// The tokens of a Markdown text, and the HTML of such tokens or of the whole text. file names the text in errors,
// and labels are those of its language. names are those of the components that the text can show, each a directive:
// without them, as in the text of a component and in the browser, it shows none.
export const lexMarkdown = (markdown, file, labels, names) => read(file, labels, markdown, texts, names);
export const renderTokens = tokens => documents.parser(tokens);
export const renderInlineTokens = tokens => documents.Parser.parseInline(tokens, documents.defaults);
export const renderMarkdown = (markdown, file, labels) => renderTokens(lexMarkdown(markdown, file, labels));

// The blocks of a text, which are no part of another block, each with its type and its Markdown as it is written, raw:
// together, these are the text. What a directive holds is not read, so that no mistake in it stops this.
export function outlineOf(markdown, names) {
  Object.assign(reading, { file: undefined, labels: {}, document: true, names, sources: undefined, outline: true });
  return new documents.Lexer(documents.defaults).blockTokens(markdown, []);
}

// Calls visit for every token of a text but those within a footnote, which count only once the footnote is shown.
// Unlike marked's walkTokens, it takes no longer for each further token of a long text.
function walk(tokens, visit) {
  for (const token of tokens) {
    visit(token);
    // The tokens within a token: its own, those of the items of a list and those of the cells of a table.
    const parts = token.type === "footnote" ? [] : [token, ...token.items ?? [], ...token.header ?? [], ...(token.rows ?? []).flat()];
    for (const part of parts) if (part.tokens) walk(part.tokens, visit);
  }
}

// The headings that a text shows as headings, also those within quotations, lists and callouts, but not the heading
// that a callout of a kind takes as its title (see titleOf in directives.js) nor those of a footnote without a
// reference, which is not shown.
export function headingsOf(tokens) {
  const found = [];
  const visit = list => {
    for (const token of list) {
      if (token.type === "heading") found.push(token);
      if (token.type === "footnote" && !token.number) continue;
      const titled = token.type === "admonition" && token.ownKind && token.tokens[0]?.type === "heading";
      for (const part of [token, ...token.items ?? []]) if (part.tokens) visit(titled && part === token ? part.tokens.slice(1) : part.tokens);
    }
  };
  visit(tokens);
  return found;
}

// The formulas on lines of their own of a page, of a post or of a doc share one sequence of numbers, in the order
// in which the page shows them: texts are its text and those of its footnotes. A formula that is to be numbered (see
// labelDocument in directives.js) shows its number beside it, as \tag does, unless it has a tag of its own. The
// lines that an environment of LaTeX numbers take their numbers from that sequence as well, written like a tag,
// unless the option enumerated of the formula is off. A reference to a formula shows its first tag, such as "(1)".
function numberFormulas(texts) {
  let count = 0;
  const tag = () => `<mtext class="tml-tag">(${++count})</mtext>`;
  const number = token => {
    if (token.type !== "blockMath") return;
    const mathml = writeMathMl(token);
    if (mathml.includes(counted)) token.mathml = mathml.replaceAll(counted, token.enumerated === false ? "<mtext></mtext>" : tag);
    else if (token.enumerated && !/<\w+ class="tml-tag"/.test(mathml)) token.mathml = writeMathMl({ ...token, latex: `${token.latex}\n\\tag{${++count}}` });
    else token.mathml = mathml;
    [, token.tag] = /<mtext class="tml-tag">([^<]*)<\/mtext>/.exec(token.mathml) ?? [];
  };
  for (const text of texts) walk(text, number);
}

// Gives each citation of a text and of its footnotes its source, numbered in the order in which the page first cites them,
// and returns these sources, each with its citations.
function citeDocument(texts, file, labels) {
  const cited = new Map();
  for (const text of texts) {
    walk(text, token => {
      if (token.type !== "cite") return;
      for (const item of token.items) {
        const source = sourceNamed(item.key, bibliographies.get(labels));
        if (!source) {
          throw new BlyssError(`Cannot build ${file}: its citation ${token.raw} names no source: no .bib file of the website has an entry ` +
            `with the key or the DOI "${item.key}".\nAdd the entry to a .bib file in the directory of the content, or correct the key.`);
        }
        if (!cited.has(source)) cited.set(source, { source, number: cited.size + 1, references: [] });
        const { number, references } = cited.get(source);
        const id = `citeref:${number}${references.length ? `:${references.length + 1}` : ""}`;
        references.push(Object.assign(item, { source, number, id }));
      }
      fillCite(token, labels);
    });
  }
  return [...cited.values()];
}

// The tokens of the text of a page, a post or a doc, which alone has footnotes, labels, numbers and references, the
// ids of its labelled elements and its contributions, the turns of its authors (see directives.js), in the order in
// which the page shows them: those of its text, then those of its footnotes. The footnotes are numbered in the
// order of their first references and end the page as a list, each with links back to its references. Their ids,
// fn:1 and fnref:1, differ from those of headings, which have no colon, and no label can be one of them. The sources that
// the text cites stand between the text and the footnotes, as APA has it, in a list of the same kind with the ids bib:1
// and citeref:1. Their heading is a small one, but a table of contents lists it beside the sections of the text, not
// within the last of them (backMatter). labels are those of the text's language, and names those of the components that it
// can show (see lexMarkdown). texts holds the tokens of the text and those of each footnote that it shows,
// and sources what they cite, in the order of the list.
export function lexDocument(markdown, file, labels, names) {
  const tokens = read(file, labels, markdown, documents, names, true);
  const defined = new Map();
  walk(tokens, token => {
    if (token.type === "footnote" && !defined.has(token.label)) defined.set(token.label, token);
  });
  const notes = [];
  const refer = reference => {
    const note = reference.type === "footnoteRef" && defined.get(reference.label);
    if (!note) return;
    if (!note.references) Object.assign(note, { number: notes.push(note), references: [] });
    reference.number = note.number;
    reference.id = `fnref:${note.number}${note.references.length ? `:${note.references.length + 1}` : ""}`;
    note.references.push(reference);
  };
  walk(tokens, refer);
  for (const note of notes) walk(note.tokens, refer); // a footnote can refer to further ones
  const shown = [tokens, ...notes.map(note => note.tokens)];
  const sources = citeDocument(shown, file, labels);
  const targets = labelDocument(shown, file);
  const taken = notes.flatMap(note => [`fn:${note.number}`, ...note.references.map(({ id }) => id)]).find(id => targets.has(id));
  if (taken) throw new BlyssError(`Cannot build ${file}: its label "${taken}" is the id of a footnote, so it needs another name.`);
  const used = sources.flatMap(({ number, references }) => [`bib:${number}`, ...references.map(({ id }) => id)]).find(id => targets.has(id));
  if (used) throw new BlyssError(`Cannot build ${file}: its label "${used}" is the id of a citation, so it needs another name.`);
  numberFormulas(shown);
  referDocument(shown, targets, file);
  const ids = [...targets.keys()];
  const contributions = [];
  for (const text of shown) walk(text, token => { if (token.type === "contribution") contributions.push(token); });
  if (sources.length) {
    const html = text => ({ type: "html", block: true, raw: "", text });
    const name = labels.references;
    tokens.push(html(`<section class="references" role="doc-bibliography" aria-label="${escapeHtml(name)}">\n`),
      { type: "heading", raw: "", depth: 3, backMatter: true, text: name, tokens: [{ type: "text", raw: name, text: name }] },
      { type: "sources", raw: "", sources, labels }, html("</section>\n"));
  }
  if (notes.length) tokens.push({ type: "footnotes", raw: "", notes, labels });
  return { tokens, texts: shown, ids, contributions, sources: sources.map(({ source }) => source) };
}

// The HTML of a text that is read like that of a page, of a post or of a doc, with its footnotes, labels, numbers
// and references, but without what only a build knows: the components of the website and its newest posts (see
// renderBody in render.js). The data file of a component reads a text with it, and so does the browser, which gets
// the same HTML for the same text.
export const renderDocument = (markdown, file, labels) => renderTokens(lexDocument(markdown, file, labels).tokens);
