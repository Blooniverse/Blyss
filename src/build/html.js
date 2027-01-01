export function escapeHtml(value = "") {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

// A website below a path, such as /docs for https://example.com/docs/, finds its pages and its files below that
// path: every href, src, poster and action of a page that starts at the root of the website, with a single "/",
// gets the path. The content, the templates and the components need not know it.
export function withBasePath(html, basePath) {
  if (!basePath) return html;
  const path = escapeHtml(basePath);
  return html.replace(/(\s(?:href|src|poster|action)=["'])\/(?!\/)/g, (match, start) => `${start}${path}/`);
}

// A link to another website opens in a new tab: an <a> whose href is an absolute http(s) URL outside baseUrl, another
// origin or a path outside its path, gets target=_blank and rel=noopener, so that the other website cannot reach this
// page through window.opener. A link with a target of its own keeps it; one with a rel of its own gets noopener in it.
// The HTML is read as a browser reads it: tag by tag, past comments and the text of script, style, textarea, title and
// the like, with the numeric character references and the named ones that spell ASCII. From the first svg, math,
// select, frameset, noscript or col on, though, a browser may read it otherwise (in a template, a col has it skip the
// tags that follow), so an addition must hold however it is read: a link only gets " target=_blank rel=noopener" right
// after "<a", before whitespace that no "=" follows, and one whose rel lacks noopener stays as it is. There, the HTML
// is only searched for links, as a browser most likely reads it: a noscript holds the tags that a browser without
// JavaScript shows, and in an svg or a math that "/>" does not close, a CDATA section holds text, and a title, a style
// or a script holds tags, whose links stay as they are. A browser may read such an element as text instead, with
// JavaScript or in the HTML of a foreignObject and the like, so the search stops unless both readings meet at its end.
export function withExternalLinks(html, baseUrl) {
  const base = urlOf(baseUrl ?? "");
  const path = decodedPath(base?.pathname.replace(/\/+$/, "") ?? "");
  const outside = href => {
    const address = decodeReferences(href).replace(/[\t\n\r]/g, "").replace(/^[\0- ]+/, "");
    // As in a browser, a backslash stands for a slash, and http: or https: without slashes leaves the scheme of the
    // website relative.
    const scheme = /^https?:/i.exec(address)?.[0].toLowerCase();
    const absolute = /^(?:https?:)?[\\/]{2}/i.test(address) || (scheme && scheme !== base?.protocol);
    const url = absolute && urlOf(address, base ?? "https://invalid.invalid");
    const inside = url && url.origin === base?.origin && `${decodedPath(url.pathname)}/`.startsWith(`${path}/`);
    return Boolean(url) && !inside;
  };
  const additions = [], ends = [Infinity], scopes = [null], known = {}, paths = {};
  let plain = true, foreign = null, hidden = -1, bare = false, scriptText = 0;
  for (let at = html.indexOf("<"); at !== -1 && at <= ends.at(-1); at = html.indexOf("<", at)) {
    if (at === ends.at(-1)) {
      ends.pop();
      if (scopes.pop() !== foreign) break;
    }
    head.lastIndex = at;
    const tag = head.exec(html);
    if (!tag) {
      if (html.startsWith("<!--", at)) {
        comment.lastIndex = at;
        if (!comment.test(html)) break;
        at = comment.lastIndex;
      } else if (foreign && html.startsWith("<![CDATA[", at)) {
        // Out of svg and math, the section is a comment up to its first ">", and what follows it is text up to "]]>"
        // only if no tag starts in it; before any tag in a style or a script, it is text either way, while a title holds
        // HTML, as a foreignObject does, in which a browser may read it as a comment too.
        const end = html.indexOf("]]>", at + 9);
        if (end === -1 || !bare && /<[!/?a-z]/i.test(html.slice(html.indexOf(">", at + 9), end))) break;
        at = end;
      } else if (/[!/?]/.test(html[at + 1] ?? "")) {
        at = html.indexOf(">", at) + 1;
        if (!at) break;
      } else at += 1;
      continue;
    }
    bare = false;
    const attributes = readAttributes(html, head.lastIndex);
    if (!attributes) break;
    at = attributes.end;
    const name = lowerCase(tag[2]);
    if (name === "svg" || name === "math") {
      // The svg and math elements that are open make a path, one object for the same names, from the innermost up: an
      // end tag that does not close the innermost stops the search, as a browser may ignore it.
      if (tag[1] && foreign) {
        if (foreign.name !== name) break;
        foreign = foreign.up;
      } else if (!tag[1] && !attributes.selfClosing) foreign = (foreign ?? paths)[name] ??= { name, up: foreign };
    }
    if (tag[1]) continue;
    if (/^(?:svg|math|select|frameset|noscript|col)$/.test(name)) plain = false;
    if (name === "a" && tag.index > hidden) {
      const href = attributes.get("href"), rel = attributes.get("rel");
      const gap = skip(html, blanks, tag.index + 2);
      if (href?.value == null || attributes.has("target") || gap === tag.index + 2 || html[gap] === "=" || !outside(href.value)) continue;
      const opened = decodeReferences(rel?.value ?? "").split(/[\t\n\f\r ]+/).some(token => /^(?:noopener|noreferrer)$/i.test(token));
      const merged = !rel || opened ? [] : !plain ? null : rel.value !== null
        ? [rel.valueStart + rel.value.length, `${rel.value ? (rel.quoted ? " " : "&#32;") : ""}noopener`]
        : /[\t\n\f\r >]/.test(html[rel.nameEnd]) ? [rel.nameEnd, "=noopener"] : null;
      if (merged) additions.push([tag.index + 2, rel ? " target=_blank" : " target=_blank rel=noopener"], ...(merged.length ? [merged] : []));
    } else if (name === "noscript" || foreign && rawText.test(name)) {
      // A browser with JavaScript reads a noscript as text up to its end tag, as one in the HTML of a foreignObject and
      // the like, or out of the svg or the math, reads a title, a style or a script, whose links stay as they are: the
      // search goes on past that end tag only if it reads it as a tag too, with the svg and math elements open as at the
      // start of each that ends there, and stops at such an element that starts within another but ends after it. In
      // the text of one, another of its name ends where it does, so the search looks for each end tag once. The end of
      // a script depends on the escapes before it, though: the search stops at one whose text starts after a "<!--" in
      // the text of another.
      let end = known[name];
      if (!(end >= at)) end = known[name] = textEnd(html, name, at);
      else if (name === "script" && html.slice(scriptText, at).includes("<!--")) break;
      if (name === "script") scriptText = at;
      if (end > ends.at(-1) || end === ends.at(-1) && scopes.at(-1) !== foreign) break;
      if (end < ends.at(-1)) {
        ends.push(end);
        scopes.push(foreign);
      }
      if (name !== "noscript") {
        bare = name !== "title";
        if (!attributes.selfClosing) hidden = Math.max(hidden, end);
      }
    } else if (foreign) continue;
    else if (rawText.test(name)) at = textEnd(html, name, at);
    else if (name === "plaintext") break;
  }
  let result = "", last = 0;
  for (const [position, text] of additions) {
    result += html.slice(last, position) + text;
    last = position;
  }
  return result + html.slice(last);
}

const head = /<(\/?)([A-Za-z][^\t\n\f\r />]*)/y;
const rawText = /^(?:title|textarea|style|xmp|iframe|noembed|noframes|script)$/;
const comment = /<!--(?:-?>|[\s\S]*?--!?>)/y;
const blanks = /[\t\n\f\r ]*/y;
const separators = /[\t\n\f\r /]*/y;
const attributeName = /[^\t\n\f\r />][^\t\n\f\r />=]*/y;
const unquoted = /[^\t\n\f\r >]*/y;
const lowerCase = text => text.replace(/[A-Z]+/g, letters => letters.toLowerCase());
function skip(html, pattern, at) {
  pattern.lastIndex = at;
  pattern.exec(html);
  return pattern.lastIndex;
}

// The attributes of a tag, from the end of its name on, by their names in lower case, with where the tag ends and
// whether "/>" closes it; a name that comes again keeps its first value. Nothing if the tag never ends: a browser
// leaves it out, with the rest of the HTML.
function readAttributes(html, at) {
  const attributes = new Map();
  for (;;) {
    const from = at;
    at = skip(html, separators, at);
    if (at === html.length) return;
    if (html[at] === ">") return Object.assign(attributes, { end: at + 1, selfClosing: at > from && html[at - 1] === "/" });
    const nameEnd = skip(html, attributeName, at);
    const attribute = { name: lowerCase(html.slice(at, nameEnd)), nameEnd, value: null };
    at = skip(html, blanks, nameEnd);
    if (html[at] === "=") {
      const start = skip(html, blanks, at + 1);
      const quote = html[start] === '"' || html[start] === "'" ? html[start] : "";
      const end = quote ? html.indexOf(quote, start + 1) : skip(html, unquoted, start);
      if (end === -1) return;
      Object.assign(attribute, { value: html.slice(start + quote.length, end), valueStart: start + quote.length, quoted: Boolean(quote) });
      at = end + quote.length;
    }
    if (!attributes.has(attribute.name)) attributes.set(attribute.name, attribute);
  }
}

// Where the text of a title, a style, a script and the like ends, at its end tag, or the end of the HTML.
function textEnd(html, name, at) {
  if (name === "script") return scriptEnd(html, at);
  const end = new RegExp(`</${name}[\\t\\n\\f\\r />]`, "gi");
  end.lastIndex = at;
  return end.exec(html)?.index ?? html.length;
}

// Where the text of a script ends, at its end tag: "<!--" escapes the text, in which "<script" escapes it once more,
// until "</script" or "-->" ends the one escape or "-->" both. "--!>", unlike in a comment, ends none.
function scriptEnd(html, at) {
  const marks = /<!--|-->|<(\/?)script[\t\n\f\r />]/gi;
  marks.lastIndex = at;
  for (let escape = 0, mark; (mark = marks.exec(html));) {
    if (mark[0] === "<!--") {
      escape ||= 1;
      marks.lastIndex = mark.index + 2;
    } else if (mark[0] === "-->") escape = 0;
    else if (!mark[1]) escape = escape && 2;
    else if (escape < 2) return mark.index;
    else escape = 1;
  }
  return html.length;
}

function urlOf(address, base) {
  try {
    return new URL(address, base);
  } catch {
    return null;
  }
}

function decodedPath(path) {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

// The text without its references, as a browser shows it: also the named ones of HTML 4, such as &rarr;, and those of
// letters with an accent, such as &ouml;, which decodeReferences leaves as they are. HTML 5 knows some 2000 more, for
// which the character itself does as well.
const accents = { uml: "\u0308", acute: "\u0301", grave: "\u0300", circ: "\u0302", tilde: "\u0303", cedil: "\u0327", ring: "\u030a", caron: "\u030c" };
const named = Object.fromEntries((
  "iexcl¡ cent¢ pound£ curren¤ yen¥ brvbar¦ sect§ uml¨ copy© ordfª laquo« not¬ reg® macr¯ deg° plusmn± sup2² sup3³ " +
  "acute´ microµ para¶ middot· cedil¸ sup1¹ ordmº raquo» frac14¼ frac12½ frac34¾ iquest¿ AEligÆ ETHÐ times× OslashØ " +
  "THORNÞ szligß aeligæ ethð divide÷ oslashø thornþ OEligŒ oeligœ fnofƒ circˆ tilde˜ AlphaΑ BetaΒ GammaΓ DeltaΔ " +
  "EpsilonΕ ZetaΖ EtaΗ ThetaΘ IotaΙ KappaΚ LambdaΛ MuΜ NuΝ XiΞ OmicronΟ PiΠ RhoΡ SigmaΣ TauΤ UpsilonΥ PhiΦ ChiΧ " +
  "PsiΨ OmegaΩ alphaα betaβ gammaγ deltaδ epsilonε zetaζ etaη thetaθ iotaι kappaκ lambdaλ muμ nuν xiξ omicronο piπ " +
  "rhoρ sigmafς sigmaσ tauτ upsilonυ phiφ chiχ psiψ omegaω thetasymϑ upsihϒ pivϖ ndash– mdash— lsquo‘ rsquo’ sbquo‚ " +
  "ldquo“ rdquo” bdquo„ dagger† Dagger‡ bull• hellip… permil‰ prime′ Prime″ lsaquo‹ rsaquo› oline‾ frasl⁄ euro€ " +
  "imageℑ weierp℘ realℜ trade™ alefsymℵ larr← uarr↑ rarr→ darr↓ harr↔ crarr↵ lArr⇐ uArr⇑ rArr⇒ dArr⇓ hArr⇔ forall∀ " +
  "part∂ exist∃ empty∅ nabla∇ isin∈ notin∉ ni∋ prod∏ sum∑ minus− lowast∗ radic√ prop∝ infin∞ ang∠ and∧ or∨ cap∩ " +
  "cup∪ int∫ there4∴ sim∼ cong≅ asymp≈ ne≠ equiv≡ le≤ ge≥ sub⊂ sup⊃ nsub⊄ sube⊆ supe⊇ oplus⊕ otimes⊗ perp⊥ sdot⋅ " +
  "lceil⌈ rceil⌉ lfloor⌊ rfloor⌋ loz◊ spades♠ clubs♣ hearts♥ diams♦"
).split(" ").map(pair => [pair.slice(0, -1), pair.slice(-1)]));
Object.assign(named, { nbsp: " ", ensp: " ", emsp: " ", thinsp: " ", shy: "", zwnj: "\u200c", zwj: "\u200d", lrm: "\u200e", rlm: "\u200f",
  lang: "\u27e8", rang: "\u27e9" }); // the brackets of HTML 5, which browsers show
const accented = new RegExp(`&([A-Za-z])(${Object.keys(accents).join("|")});`, "g");
const decodeText = html => decodeReferences(html.replace(accented, (match, letter, accent) => `${letter}${accents[accent]}`.normalize("NFC"))
  .replace(/&([A-Za-z]+\d*);/g, (match, name) => (Object.hasOwn(named, name) ? named[name] : match)))
  .replace(/\u00ad/g, "").replace(/\s+/g, " ").trim();

// What shows no text, or a drawing or a formula, whose letters are no words.
const withoutText = /<!--[\s\S]*?-->|<(script|style|template|svg|math)\b[\s\S]*?<\/\1\s*>|<sup class="footnote-ref">.*?<\/sup>|<a\b[^>]*role="doc-backlink"[\s\S]*?<\/a>/gi;
const tags = /<\/?([a-z][^\s/>]*)(?=[\s/>])(?:"[^"]*"|'[^']*'|[^'">])*>/gi;
// The elements within a word or a sentence; any other ends one.
const inline = new Set(["a", "abbr", "b", "bdi", "cite", "code", "del", "dfn", "em", "i", "ins", "kbd", "mark", "q", "s", "small", "span",
  "strong", "sub", "sup", "time", "u", "var", "wbr"]);

// The HTML with the description of each image in its place. A "<" in it starts no tag.
export const withDescriptions = html => html.replace(/<img(?=[\s/>])(?:"[^"]*"|'[^']*'|[^'">])*>/gi, tag =>
  (readAttributes(tag, "<img".length)?.get("alt")?.value ?? "").replaceAll("<", "&lt;"));

// The text of HTML for programs, such as the search and the JSON-LD.
export const textOf = html => decodeText(html.replace(withoutText, " ")
  .replace(tags, (tag, name) => (inline.has(name.toLowerCase()) ? "" : " ")));

// The character references as a browser reads them: the numeric ones, such as https&#58;//, those from &#128; to
// &#159; as windows-1252 has them, and the named ones that spell ASCII, such as &bsol;&bsol;. Their names are
// case-sensitive; the legacy ones, which a browser also reads without a semicolon, come first. Other names, such as
// &eacute;, can change only the host or the path of an absolute URL, and stay as they are.
const references = {
  amp: "&", AMP: "&", lt: "<", LT: "<", gt: ">", GT: ">", quot: '"', QUOT: '"', apos: "'", Tab: "\t", NewLine: "\n",
  excl: "!", num: "#", dollar: "$", percnt: "%", lpar: "(", rpar: ")", ast: "*", midast: "*", plus: "+", comma: ",",
  period: ".", sol: "/", colon: ":", semi: ";", equals: "=", quest: "?", commat: "@", lsqb: "[", lbrack: "[",
  bsol: "\\", rsqb: "]", rbrack: "]", Hat: "^", lowbar: "_", UnderBar: "_", grave: "`", DiacriticalGrave: "`",
  lcub: "{", lbrace: "{", verbar: "|", vert: "|", VerticalLine: "|", rcub: "}", rbrace: "}", fjlig: "fj"
};
const legacy = new Set(["amp", "AMP", "lt", "LT", "gt", "GT", "quot", "QUOT"]);
const windows1252 = "\u20ac\x81\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\x8d\u017d\x8f" +
  "\x90\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\x9d\u017e\u0178";
function decodeReferences(value) {
  return value.replace(/&(?:#(\d+)|#[xX]([\da-fA-F]+)|([A-Za-z]+))(;?)/g, (match, decimal, hexadecimal, named, end, at) => {
    if (named) {
      const next = value[at + match.length] ?? "";
      const known = Object.hasOwn(references, named) && (end || legacy.has(named) && !/[\dA-Za-z=]/.test(next));
      return known ? references[named] : match;
    }
    const code = decimal ? Number(decimal) : parseInt(hexadecimal, 16);
    if (code >= 0x80 && code <= 0x9f) return windows1252[code - 0x80];
    return String.fromCodePoint(code > 0 && code <= 0x10ffff ? code : 0xfffd);
  });
}
