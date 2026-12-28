import { dollarmathPlugin } from "markdown-it-dollarmath";
import { createTokenizer, tokensToMyst } from "myst-parser";
import { BlyssError } from "../errors.js";
import { alert, alertOf, directiveFence, elementOf, isDirective, isPlain, ownRoles, plainRole, readDirective, references, roleOf } from "./directives.js";
import { citeOf, cites } from "./citations.js";
import { escapeHtml } from "./html.js";
import { blockMath } from "./markdown.js";

// An experimental reader (see issue #159): myst-parser (https://mystmd.org) reads the Markdown of a website in place of
// marked, and its tree, MyST's flavour of mdast, becomes the tokens that marked would have read, so that the rest of
// Blyss, its directives, components and renderers, stays as it is. markdown: "myst" in blyss.config.js, or
// BLYSS_MARKDOWN=myst, switches it on (see readerOf in build.js); a website installs its packages, which are optional
// peer dependencies of Blyss. Only Node.js loads this module: the browser keeps marked.

const ownRole = roleOf(ownRoles);

// Blyss reads less than MyST does, so that a text reads as it does with marked: no typographic quotes, definition
// lists, citations with @, front matter, % comments or +++ breaks, and footnotes only in the text of a page, a post or a doc.
// GitHub's ~~strikethrough~~ and links of bare URLs are on, as in marked. Formulas follow Pandoc's rule, as Blyss's
// own: no space within the $ of a formula within a text, and no digit after its second $.
function tokenizerOf(document) {
  const tokenizer = createTokenizer({
    markdownit: { linkify: true },
    extensions: { smartquotes: false, deflist: false, citations: false, frontmatter: false, strikethrough: true, footnotes: document, math: false }
  });
  tokenizer.disable(["myst_line_comment", "myst_block_break"]);
  // A label is what (label)= holds, as in Blyss (see target in directives.js), such as größe; MyST takes only ASCII.
  // In a component's text, which has no labels, the line is words.
  const { alt: targets } = tokenizer.block.ruler.__rules__.find(rule => rule.name === "myst_target");
  tokenizer.block.ruler.at("myst_target", (state, start, end, silent) => {
    const match = document && state.sCount[start] - state.blkIndent < 4 &&
      /^\(([^()\s]+)\)=[ \t]*$/.exec(state.src.slice(state.bMarks[start] + state.tShift[start], state.eMarks[start]));
    if (!match) return false;
    if (silent) return true;
    state.line = start + 1;
    const token = state.push("myst_target", "", 0);
    token.content = match[1];
    token.map = [start, state.line];
    return true;
  }, { alt: targets });
  // A destination stays as it is written, as in marked, whose renderer encodes it: Blyss finds the label of #größe.
  // As in marked, a destination and a title lose the \ of an escaped character, but keep an entity as it is written.
  // So does the text of a link of a URL; and any URL is one, such as an image's of data:image/svg+xml: Blyss trusts its
  // authors.
  tokenizer.normalizeLink = tokenizer.normalizeLinkText = url => url;
  tokenizer.validateLink = () => true;
  const unescaped = written => written.replace(/\\([!-\/:-@[-`{-~])/g, "$1");
  const { parseLinkDestination, parseLinkTitle } = tokenizer.helpers;
  tokenizer.helpers = {
    ...tokenizer.helpers,
    parseLinkDestination(source, start, max) {
      const result = parseLinkDestination(source, start, max);
      if (result.ok) result.str = unescaped(source.slice(start, result.pos).replace(/^<([\s\S]*)>$/, "$1"));
      return result;
    },
    parseLinkTitle(source, start, max) {
      const result = parseLinkTitle(source, start, max);
      if (result.ok) result.str = unescaped(source.slice(start + 1, result.pos - 1));
      return result;
    }
  };
  tokenizer.use(dollarmathPlugin, { allow_space: false, allow_digits: true, double_inline: true, allow_labels: true });
  // A formula on lines of its own is what Blyss's pattern takes for one, also right below a line of text. dollarmath
  // would keep the > of a quote in it, and take $$x$$ and $$y$$ for one formula.
  tokenizer.block.ruler.at("math_block", (state, start, end, silent) => {
    const from = state.bMarks[start] + state.tShift[start];
    if (!state.src.startsWith("$$", from) || state.sCount[start] - state.blkIndent >= 4) return false;
    // Only the lines up to the one that closes the formula are read, so that a text with many formulas stays fast.
    const closes = (line, at = state.bMarks[line]) => /^(?:\\.|[^\\$]|\$(?!\$))*\$\$/.test(state.src.slice(at, state.eMarks[line]));
    let last = start + 1;
    for (let closed = closes(start, from + 2); !closed; last++) {
      if (last >= end || !state.isEmpty(last) && state.sCount[last] < state.blkIndent) return false;
      closed = closes(last);
    }
    const match = blockMath.exec(state.getLines(start, last, state.blkIndent, false).trimStart());
    if (!match) return false;
    if (silent) return true;
    state.line = start + match[0].trimEnd().split("\n").length;
    Object.assign(state.push("blyss_math", "", 0), { block: true, content: match[1], markup: match[0], map: [start, state.line], meta: { label: match[2] } });
    return true;
  }, { alt: ["paragraph", "reference"] });
  // dollarmath also refuses a digit before the first $, and runs over code spans: as in Blyss, a formula ends before
  // a code span, whose ` it cannot contain, and no digit follows its second $.
  const dollar = tokenizer.inline.ruler.__rules__.find(rule => rule.name === "math_inline").fn;
  tokenizer.inline.ruler.at("math_inline", (state, silent) => {
    const start = state.pos;
    if (!dollar(state, true)) return false;
    const end = state.pos;
    state.pos = start;
    const formula = state.src.slice(start, end);
    if (!formula.startsWith("$$") && (formula.includes("`") || /\d/.test(state.src[end] ?? ""))) return false;
    return dollar(state, silent);
  });
  if (document) {
    // Footnotes as in Blyss (see markdown.js): [^name] refers to the footnote of that name, whatever its case, wherever
    // it stands, also in a directive, whose text is read on its own; a footnote stays where it is defined, and Blyss
    // numbers it. As in marked, the text of a link and the description of an image hold no reference: it stays as it
    // is written. markdown-it reads it while it looks for the end of the text of a link, which then is none.
    tokenizer.disable("footnote_inline");
    tokenizer.inline.ruler.at("footnote_ref", (state, silent) => {
      const match = !silent && state.linkLevel <= 0 && /^\[\^([^\]\s]+)\]/.exec(state.src.slice(state.pos, state.posMax));
      if (!match) return false;
      state.push("footnote_ref", "", 0).meta = { label: match[1] };
      state.pos += match[0].length;
      return true;
    });
    tokenizer.core.ruler.at("footnote_tail", state => {
      for (const token of state.tokens) {
        if (token.type === "footnote_reference_open") token.type = "footnote_open";
        else if (token.type === "footnote_reference_close") token.type = "footnote_close";
      }
    });
  }
  // MyST's roles that Blyss knows: {math} writes a formula, {ref}, {numref} and {eq} a reference and {cite} a citation
  // within the text of a page, of a post or of a doc, but none within a link, one in HTML included (see the extension in
  // directives.js).
  // One that is an element, such as {sub}, holds Markdown, which is read in its place, as that of a link is: so it knows
  // of a link around it. Any other role stays as it is written, words before a code span.
  tokenizer.inline.ruler.at("parse_roles", (state, silent) => {
    const match = ownRole.exec(state.src.slice(state.pos, state.posMax));
    if (!match) return false;
    const [raw, name, run, written] = match;
    if ([...references, ...cites].includes(name) && (!document || state.linkLevel > 0)) return false;
    if (cites.includes(name) && !state.env.sources) return false;
    const end = state.pos + raw.length;
    if (!silent && elementOf(name) && !isPlain(name)) {
      // The text of the role ends there for markdown-it, whose code spans would otherwise look for their end beyond it;
      // what it remembers of the whole text, such as its code spans, waits until then.
      const { src, posMax, cache, backticks, backticksScanned } = state;
      const start = end - run.length - written.trimStart().length;
      const stop = start + written.trim().length;
      Object.assign(state, { src: src.slice(0, stop), pos: start, posMax: stop, cache: {}, backticks: {}, backticksScanned: false });
      state.push("blyss_element_open", "", 1).meta = { element: elementOf(name), raw };
      state.md.inline.tokenize(state);
      state.push("blyss_element_close", "", -1);
      Object.assign(state, { src, posMax, cache, backticks, backticksScanned });
    } else if (!silent) {
      Object.assign(state.push("blyss_role", "", 0), { content: written, markup: raw, meta: { name } });
    }
    state.pos = end;
    return true;
  });
  // A fence of colons opens a directive only with the name of one of Blyss's directives, and is text otherwise, as
  // with marked. MyST would take it for a directive, or a fence of code without a name in braces.
  const { fn: colons, alt } = tokenizer.block.ruler.__rules__.find(rule => rule.name === "colon_fence");
  tokenizer.block.ruler.at("colon_fence", (state, start, end, silent) =>
    directiveFence(state.src.slice(state.bMarks[start] + state.tShift[start], state.eMarks[start]), state.env.names)?.[0] === ":" &&
    colons(state, start, end, silent), { alt });
  // A fence that names one of Blyss's directives keeps what it holds, whose options and body Blyss reads as with
  // marked (see directiveOf); one of backticks with another name stays code. MyST would read either as a directive of
  // its own. A fence of tildes is always code, as in marked. The names of the website's components are in env.
  tokenizer.core.ruler.before("fence_to_directive", "blyss_fences", state => {
    for (const token of state.tokens) {
      const [, name, argument] = /^[ \t]*\{[ \t]*([^}]*?)[ \t]*\}(.*)$/.exec(token.info) ?? [];
      if (token.type !== "fence" || name === undefined) continue;
      token.type = isDirective(name, state.env.names) && token.markup[0] !== "~" ? "blyss_directive" : "blyss_fence";
      token.meta = { name, argument: argument.trim() };
    }
  });
  // An escaped character stays a token of its own, as in marked, so that \{number} is no {number} (see fill in
  // directives.js). As in marked, an entity with a name, such as &copy;, stays as it is written, which the browser
  // reads, and one with a number, such as &#169;, is read; a link of a URL keeps each & as it is written. An entity
  // with a name joins the words around it before linkify-it looks for URLs in them.
  const special = tokens => {
    if (!tokens) return;
    let raw = false;
    for (const [at, token] of tokens.entries()) {
      if (token.type === "html_inline") raw = isRawAfter(token.content, raw);
      else if (token.type === "text_special" && token.info === "escape") token.type = "blyss_escape";
      else if (token.type === "text_special" && token.info === "entity") {
        // An & with a number starts no entity with what follows it, as in &#38;copy;.
        if (raw || !token.markup.startsWith("&#")) Object.assign(token, { type: "text", content: token.markup });
        else if (token.content === "&") token.content = "&amp;";
      } else if (token.type === "link_open" && token.markup === "autolink") written(token, tokens[at + 1]);
      special(token.children);
    }
    for (let at = tokens.length - 1; at > 0; at--) {
      if (tokens[at].type === "text" && tokens[at - 1].type === "text") tokens[at - 1].content += tokens.splice(at, 1)[0].content;
    }
  };
  const written = (link, words) => {
    link.attrSet("href", link.attrGet("href").replaceAll("&", "&amp;"));
    words.content = words.content.replaceAll("&", "&amp;");
  };
  tokenizer.core.ruler.before("linkify", "blyss_escapes", state => special(state.tokens));
  // Links of bare URLs as GitHub has them, as in marked: with a scheme, such as https://, or www., and addresses of
  // e-mail. linkify-it also links a bare domain, such as example.org, which stays text.
  tokenizer.core.ruler.after("linkify", "blyss_linkify", state => {
    for (const block of state.tokens) {
      if (block.type !== "inline" || !block.children) continue;
      const kept = [];
      // linkify-it writes a link as link_open, its text and link_close.
      for (let at = 0; at < block.children.length; at++) {
        const [token, words] = block.children.slice(at, at + 2);
        const bare = token.type === "link_open" && token.markup === "linkify" && !token.attrGet("href").startsWith("mailto:") &&
          !/^(?:[a-z][a-z\d+.-]*:|www\.)/i.test(words.content);
        if (token.type === "link_open" && token.markup === "linkify" && !bare) written(token, words);
        kept.push(bare ? words : token);
        if (bare) at += 2;
      }
      block.children = kept;
    }
  });
  return tokenizer;
}

const tokenizers = { text: tokenizerOf(false), document: tokenizerOf(true) };

const mdast = {
  handlers: {
    blyss_fence: { type: "code", isLeaf: true, noCloseToken: true, getAttrs: token => ({ lang: token.info.trim(), value: token.content.replace(/\n$/, "") }) },
    // As in marked, a formula in the description of an image stays as it is written.
    image: {
      type: "image",
      noCloseToken: true,
      isLeaf: true,
      getAttrs: token => ({ url: token.attrGet("src"), title: token.attrGet("title") || undefined, alt: altOf(token.children ?? []), description: altOf(token.children ?? [], text => text) })
    },
    blyss_directive: { type: "blyssDirective", isLeaf: true, noCloseToken: true, getAttrs: token => ({ ...token.meta, value: token.content }) },
    // A formula between $$ within a line, which MyST gives the type of a formula of its own lines.
    math_inline_double: { type: "inlineDisplayMath", isLeaf: true, noCloseToken: true, getAttrs: token => ({ value: token.content }) },
    blyss_escape: { type: "blyssEscape", isLeaf: true, noCloseToken: true, getAttrs: token => ({ value: token.content, raw: token.markup }) },
    blyss_math: { type: "blyssMath", isLeaf: true, noCloseToken: true, getAttrs: token => ({ ...token.meta, value: token.content, raw: token.markup }) },
    blyss_element: { type: "blyssElement", getAttrs: token => token.meta },
    blyss_role: { type: "blyssRole", isLeaf: true, noCloseToken: true, getAttrs: token => ({ ...token.meta, value: token.content, raw: token.markup }) }
  },
  hoistSingleImagesOutofParagraphs: false,
  // A paragraph of a tight list stays the run of words that markdown-it leaves of it, as marked's text.
  listItemParagraphs: false
};

// The description of an image, as marked has it: a formula and a footnote as they are written, code escaped, a role that
// is an element as its text, and a reference, which would be a link, as words before a code span. The figure directive
// escapes the description itself, so it takes one that is not escaped.
const altOf = (tokens, escape = escapeHtml) => tokens.map(token => {
  switch (token.type) {
    case "math_inline": return `$${token.content}$`;
    case "math_inline_double": return `$$${token.content}$$`;
    case "footnote_ref": return `[^${token.meta.label}]`;
    case "blyss_role": {
      if (token.meta.name === "math") return token.markup;
      if (isPlain(token.meta.name)) return escape(plainRole(token.meta.name, token.content).tokens[0].raw);
      const code = token.content.replaceAll("\n", " ");
      return token.markup.slice(0, token.markup.indexOf("`")) + escape(/^ .*[^ ].* $/.test(code) ? code.slice(1, -1) : code);
    }
    case "softbreak":
    case "hardbreak": return "\n";
    case "code_inline":
    case "blyss_escape": return escape(token.content);
    default: return token.children ? altOf(token.children, escape) : token.content;
  }
}).join("");

// The tree of a text, and its lines, from which a token takes its raw text: MyST's positions count lines only. env is
// markdown-it's, shared by the texts of a text's directives and callouts, which then know its definitions of links,
// as with marked, and the names of the components that it can show.
function parse(source, reading, env) {
  const tokenizer = reading.document ? tokenizers.document : tokenizers.text;
  return { tree: tokensToMyst(source, tokenizer.parse(source, env), mdast), lines: source.split("\n"), reading, env };
}

const linesOf = (node, { lines }) => (node.position ? lines.slice(node.position.start.line - 1, node.position.end.line) : []);
const sourceOf = (node, text) => linesOf(node, text).join("\n");
const plainOf = nodes => nodes.map(node => (node.children ? plainOf(node.children) : node.value ?? "")).join("");
const words = (text, escaped = false) => ({ type: "text", raw: text, text, escaped });

// Whether the words after a tag in HTML stay as they are written, as in marked: those within one of these elements,
// such as the && of a script within a line.
const isRawAfter = (tag, raw) => raw ? !/^<\/(?:pre|code|kbd|script)[\s>]/i.test(tag) : /^<(?:pre|code|kbd|script)[\s>]/i.test(tag);

// What Blyss's directives call of marked's lexer (see blocksOf and the handlers in directives.js).
function lexerOf({ reading, env }) {
  return {
    state: { top: true },
    blockTokens: markdown => readMyst(markdown, reading, env),
    inline(markdown) {
      const tokenizer = reading.document ? tokenizers.document : tokenizers.text;
      const tree = tokensToMyst(markdown, tokenizer.parseInline(markdown, env), mdast);
      return inlineOf(tree.children, { lines: markdown.split("\n"), reading, env });
    }
  };
}

// The token of a directive with a name that Blyss knows, read by its handler from directives.js.
const directiveOf = (node, text) =>
  ({ raw: sourceOf(node, text), ...readDirective(node.name, node.argument, node.value, text.reading, lexerOf(text)) });

// A quotation, or a callout of GitHub if it starts with [!NOTE] or the like (see alertOf in directives.js): its lines
// lose what precedes the > of its first line, such as the marker of an item of a list.
function quotationOf(node, text) {
  const lines = linesOf(node, text);
  const indent = lines[0]?.indexOf(">") ?? -1;
  const quoted = lines.map((line, at) => (at ? line.replace(new RegExp(`^[ \\t]{0,${Math.max(indent, 0)}}`), "") : line.slice(indent))).join("\n");
  const match = indent >= 0 && alert.exec(quoted);
  // The lines after a callout's, which MyST adds to it as they continue its last, are read after it, as in marked.
  if (match) return [alertOf(match, text.reading.labels, lexerOf(text)), ...lexerOf(text).blockTokens(quoted.slice(match[0].length))];
  // Its blocks read its lines without their >, and none after it, as marked reads them.
  const start = node.position?.start.line ?? 1;
  const end = node.position?.end.line ?? text.lines.length;
  const inner = text.lines.slice(0, end).map((line, at) => (at < start - 1 ? line
    : at === start - 1 && indent >= 0 ? line.slice(indent + 1).replace(/^[ \t]/, "") : line.replace(/^[ \t]*>[ \t]?/, "")));
  return [{ type: "blockquote", raw: quoted, text: quoted, tokens: blocksOf(node.children, { ...text, lines: inner }) }];
}

const phrasing = new Set(["text", "emphasis", "strong", "delete", "link", "image", "break", "inlineCode", "inlineMath", "blyssRole",
  "footnoteReference", "html", "inlineDisplayMath", "blyssEscape", "blyssElement"]);

function listOf(node, text) {
  const loose = node.children.some(item => item.children.some(child => child.type === "paragraph")) ||
    node.children.some(item => item.children.length > 1 && item.children.every(child => !phrasing.has(child.type)));
  const items = node.children.map(item => {
    const tokens = blocksOf(item.children, text, true);
    // In an item of a tight list, marked reads a text where it would read a paragraph, such as after a callout.
    if (!loose) for (const token of tokens) if (token.type === "paragraph") token.type = "text";
    if (typeof item.checked === "boolean") tokens.unshift({ type: "checkbox", raw: item.checked ? "[x] " : "[ ] ", checked: item.checked });
    return { type: "list_item", raw: sourceOf(item, text), task: typeof item.checked === "boolean", checked: item.checked, loose, text: plainOf(item.children), tokens };
  });
  return { type: "list", raw: sourceOf(node, text), ordered: Boolean(node.ordered), start: node.ordered ? node.start ?? 1 : "", loose, items };
}

// The text of a heading as it is written. Its first line may start with the marker of an item of a list or of a
// footnote, such as - or [^note]:, whose # follow.
function headingOf(node, text) {
  const lines = linesOf(node, text);
  const first = lines[0] ?? "";
  const marker = first.search(new RegExp(`(?<![^\\s>])#{${node.depth}}(?![^ \\t])`));
  const atx = marker >= 0 && /^#{1,6}(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/.exec(first.slice(marker));
  const written = atx ? atx[1] ?? "" : lines.slice(0, -1).map(line => line.trim()).join("\n");
  return { type: "heading", raw: lines.join("\n"), depth: node.depth, text: written, tokens: inlineOf(node.children, text) };
}

// A block of HTML ends with its line break if a line of text follows it, or if the text ends with it, as in marked.
function htmlOf(node, text) {
  const next = node.position?.end.line;
  const after = next === undefined ? undefined : text.lines[next];
  const html = `${node.value}${after !== undefined && (/\S/.test(after) || next === text.lines.length - 1) ? "\n" : ""}`;
  return { type: "html", block: true, raw: html, pre: false, text: html };
}

function tableOf(node, text) {
  const [head, ...rows] = node.children;
  const cell = (child, header) => ({ text: plainOf(child.children), tokens: inlineOf(child.children, text), header, align: child.align ?? null });
  return {
    type: "table",
    raw: sourceOf(node, text),
    align: head.children.map(child => child.align ?? null),
    header: head.children.map(child => cell(child, true)),
    rows: rows.map(row => row.children.map(child => cell(child, false)))
  };
}

function blockMathOf({ raw, value, label }, { reading }) {
  if (label !== undefined && !reading.document) {
    throw new BlyssError(`Cannot build ${reading.file}: its formula ${raw.trim().replace(/\s+/g, " ")} has a label, ` +
      "but only the text of a page, of a post or of a doc has labels and numbers.");
  }
  return { type: "blockMath", raw, latex: value, display: true, file: reading.file, label };
}

// The block tokens of the nodes of a tree. In an item of a tight list, a run of words is a text, as in marked.
function blocksOf(nodes, text, item = false) {
  const tokens = [];
  for (let at = 0; at < nodes.length; at++) {
    const node = nodes[at];
    if (item && phrasing.has(node.type)) {
      let end = at;
      while (end < nodes.length && phrasing.has(nodes[end].type)) end++;
      const run = nodes.slice(at, end);
      const words = plainOf(run);
      tokens.push({ type: "text", raw: words, text: words, tokens: inlineOf(run, text) });
      at = end - 1;
      continue;
    }
    tokens.push(...blockOf(node, text));
  }
  return tokens;
}

function blockOf(node, text) {
  const { reading } = text;
  switch (node.type) {
    case "paragraph": {
      const raw = sourceOf(node, text);
      return [{ type: "paragraph", raw, text: raw, tokens: inlineOf(node.children, text) }];
    }
    case "heading": return [headingOf(node, text)];
    case "thematicBreak": return [{ type: "hr", raw: sourceOf(node, text) }];
    case "blockquote": return quotationOf(node, text);
    case "list": return [listOf(node, text)];
    case "code": return [{ type: "code", raw: sourceOf(node, text), lang: node.lang ?? "", text: node.value }];
    case "html": return [htmlOf(node, text)];
    case "table": return [tableOf(node, text)];
    case "blyssMath": return [blockMathOf(node, text)];
    case "mystTarget": return [{ type: "target", raw: `(${node.label})=`, label: node.label }];
    case "blyssDirective": return [directiveOf(node, text)];
    case "footnoteDefinition":
      return [{ type: "footnote", raw: "", label: (node.label ?? node.identifier).toLowerCase(), tokens: blocksOf(node.children, text) }];
    default:
      throw new BlyssError(`Cannot build ${reading.file}: MyST reads a ${node.type} on line ${node.position?.start.line}, which Blyss does not show.`);
  }
}

// A role that Blyss knows (see tokenizerOf): a formula, plain text in an element, a citation, or a reference, whose text
// may precede its label.
function tokenOfRole({ name, value, raw }, { reading }) {
  if (name === "math") return { type: "inlineMath", raw, latex: value, display: false, file: reading.file };
  if (isPlain(name)) return plainRole(name, value, raw);
  if (cites.includes(name)) return citeOf(name, value, raw, reading.sources);
  const [, written = "", label = value.trim()] = /^([\s\S]*?)\s*<([^<>\s]+)>$/.exec(value.trim()) ?? [];
  return { type: "link", raw, href: `#${label}`, title: null, text: written, reference: true, tokens: written ? [words(written)] : [] };
}

const isBox = node => /^<input class="task-list-item-checkbox"(?=[^>]*type="checkbox")/.test(node.value);

function inlineOf(nodes, text, html = { raw: false }) {
  return nodes.flatMap((node, at) => {
    const tokens = () => inlineOf(node.children, text, html);
    switch (node.type) {
      // The space after the box of an item of a loose task list is the renderer's, as in marked.
      case "text": return [words(at && nodes[at - 1].type === "html" && isBox(nodes[at - 1]) ? node.value.replace(/^[ \t]+/, "") : node.value, html.raw)];
      case "blyssEscape": return [{ type: "escape", raw: node.raw, text: node.value }];
      case "html": {
        // The box of an item of a loose task list, which markdown-it leaves in its first paragraph.
        if (isBox(node)) return [{ type: "checkbox", raw: "", checked: node.value.includes('checked=""') }];
        html.raw = isRawAfter(node.value, html.raw);
        return [{ type: "html", raw: node.value, inLink: false, inRawBlock: false, block: false, text: node.value }];
      }
      case "emphasis": return [{ type: "em", raw: "", text: plainOf(node.children), tokens: tokens() }];
      case "strong": return [{ type: "strong", raw: "", text: plainOf(node.children), tokens: tokens() }];
      case "delete": return [{ type: "del", raw: "", text: plainOf(node.children), tokens: tokens() }];
      case "inlineCode": return [{ type: "codespan", raw: node.value, text: node.value }];
      case "break": return [{ type: "br", raw: "\n" }];
      case "link": return [{ type: "link", raw: "", href: node.url, title: node.title ?? null, text: plainOf(node.children), tokens: tokens() }];
      case "image": return [{ type: "image", raw: "", href: node.url, title: node.title ?? null, text: node.alt ?? "", description: node.description }];
      case "inlineMath": return [{ type: "inlineMath", raw: `$${node.value}$`, latex: node.value, display: false, file: text.reading.file }];
      case "inlineDisplayMath": return [{ type: "inlineMath", raw: `$$${node.value}$$`, latex: node.value, display: true, file: text.reading.file }];
      case "footnoteReference": {
        const label = node.label ?? node.identifier;
        return [{ type: "footnoteRef", raw: `[^${label}]`, label: label.toLowerCase() }];
      }
      case "blyssRole": return [tokenOfRole(node, text)];
      case "blyssElement": return [{ type: "role", raw: node.raw, element: node.element, tokens: tokens() }];
      default:
        throw new BlyssError(`Cannot build ${text.reading.file}: MyST reads a ${node.type} on line ${node.position?.start.line}, which Blyss does not show.`);
    }
  });
}

// The tokens of a Markdown text, as marked would give them. reading holds its file, the labels of its language, whether
// it is the text of a page, of a post or of a doc, and the names of its components (see markdown.js).
// A text's directives and callouts are read after its own words, whose links then miss the definitions in them,
// which marked knows: a text that has such definitions is read again, with them.
export function readMyst(markdown, reading, env) {
  const definitions = shared => Object.keys(shared.references ?? {}).length;
  const read = shared => {
    const text = parse(markdown, { ...reading }, shared);
    const known = definitions(shared);
    return { tokens: blocksOf(text.tree.children, text), added: definitions(shared) > known };
  };
  if (env) return read(env).tokens;
  const shared = { names: reading.names, sources: reading.sources };
  const { tokens, added } = read(shared);
  return added ? read(shared).tokens : tokens;
}
