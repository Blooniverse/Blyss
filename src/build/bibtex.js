import { BlyssError } from "../errors.js";
import { doiOf, doiPrefix } from "./citations.js";

// Reads the sources that a website cites from its .bib files: BibTeX, as reference managers export it, and the fields of
// BibLaTeX that name the same things, such as journaltitle for journal. Only a build reads them; citations.js shows them.

// A dollar sign that can start a formula carries its line and its file behind it, between two \x01 characters: a formula can
// come from a macro or from another entry. The file is encoded, as its name can hold a dollar sign or a backslash. plain takes
// these places out of a text.
const place = /\x01(\d+) ([^\x01]*)\x01/;
const places = new RegExp(place, "g");
const plain = text => text.replace(places, "");

// The macros and the entries of a file, each entry with its type, its key, its file, its line and its fields as they are
// written, in LaTeX, with the places of their dollar signs. As in BibTeX, anything outside an entry is a comment, and so is
// an entry whose line starts with %. A macro of @string stands for its text. A word that is none stands between two NUL
// characters: another file may define it.
export function entriesOf(text, file) {
  const source = text.replace(/^\uFEFF/, "").replaceAll("\r\n", "\n");
  const macros = new Map();
  const entries = [];
  let at = 0;
  // It counts on from the last line that it found, as a library can hold thousands of entries.
  let counted = { index: 0, line: 1 };
  const lineAt = index => {
    let { index: from, line } = index < counted.index ? { index: 0, line: 1 } : counted;
    while ((from = source.indexOf("\n", from) + 1) > 0 && from <= index) line++;
    counted = { index, line };
    return line;
  };
  const fail = (index, problem) => {
    const line = lineAt(index);
    throw Object.assign(new BlyssError(`Cannot build ${file}: the entry on line ${line} ${problem}`), { file, line });
  };
  const take = pattern => {
    const sticky = new RegExp(pattern, "y");
    sticky.lastIndex = at;
    const match = sticky.exec(source);
    if (match) at = sticky.lastIndex;
    return match;
  };
  // The text up to the end of a value that starts at the character before it; every brace counts, also an escaped one.
  const until = (end, start) => {
    const from = at;
    for (let depth = 0; at < source.length; at++) {
      const character = source[at];
      if (character === end && depth === 0) return source.slice(from, at++);
      if (character === "{") depth++;
      else if (character === "}" && --depth < 0) break;
    }
    return fail(start, `does not end: it lacks a ${end === '"' ? "quotation mark or a brace" : `"${end}"`}.`);
  };
  const encoded = encodeURIComponent(file);
  const placed = (end, start) => {
    const from = at;
    return until(end, start).replace(/(?<!\\)\$/g, (sign, index) => `${sign}\x01${lineAt(from + index)} ${encoded}\x01`);
  };
  // A value is made of texts in braces or quotes, numbers and macros, joined by #.
  const value = start => {
    let text = "";
    do {
      take(/\s*/);
      if (take(/\{/)) text += placed("}", start);
      else if (take(/"/)) text += placed('"', start);
      else {
        const [word] = take(/[^\s,{}()"#=]+/) ?? fail(start, "has a field without a value.");
        text += macros.get(word.toLowerCase()) ?? `\0${word}\0`;
      }
    } while (take(/\s*#/));
    return text;
  };
  while ((at = source.indexOf("@", at)) !== -1) {
    const start = at;
    if (/^\s*%/.test(source.slice(source.lastIndexOf("\n", at) + 1, at))) {
      take(/.*/);
      continue;
    }
    const [, name, open] = take(/@\s*([A-Za-z]+)\s*([{(])/) ?? [];
    if (!name) {
      at++;
      continue;
    }
    const type = name.toLowerCase();
    const close = open === "{" ? "}" : ")";
    if (type === "comment" || type === "preamble") {
      until(close, start);
      continue;
    }
    const key = type === "string" ? undefined : take(/\s*([^\s,{}]*)\s*(?=[,})])/)?.[1] || fail(start, "has no key, such as smith2024 in @article{smith2024, …}.");
    const line = lineAt(start);
    const fields = {};
    while (take(/(?:[\s,]|%.*)*/) && !take(close === "}" ? /\}/ : /\)/)) {
      if (at >= source.length) fail(start, `does not end: it lacks a "${close}".`);
      const [, field] = take(/([^\s=,{}()"#]+)\s*=/) ?? fail(start, `has something on line ${lineAt(at)} that is no field, such as year = {2024}.`);
      const text = value(start);
      if (type === "string") macros.set(field.toLowerCase(), text);
      else fields[field.toLowerCase()] ??= text;
    }
    if (type !== "string") entries.push({ type, key, file, line, fields });
  }
  return { macros, entries };
}

// The combining characters of the accents of LaTeX, and its letters and signs that have a name.
const accents = { "`": "\u0300", "'": "\u0301", "^": "\u0302", "~": "\u0303", "=": "\u0304", u: "\u0306", ".": "\u0307", '"': "\u0308",
  r: "\u030a", H: "\u030b", v: "\u030c", d: "\u0323", c: "\u0327", k: "\u0328", b: "\u0331" };
const named = { ss: "ß", SS: "ẞ", ae: "æ", AE: "Æ", oe: "œ", OE: "Œ", aa: "å", AA: "Å", o: "ø", O: "Ø", l: "ł", L: "Ł", i: "ı", j: "ȷ",
  dh: "ð", DH: "Ð", th: "þ", TH: "Þ", dj: "đ", DJ: "Đ", ng: "ŋ", NG: "Ŋ", textendash: "–", textemdash: "—", textquoteright: "'",
  textquoteleft: "'", textquotedblleft: '"', textquotedblright: '"', textasciitilde: "~", textbackslash: "\\", ldots: "…", dots: "…",
  textregistered: "®", texttrademark: "™", copyright: "©", S: "§", pounds: "£", euro: "€", LaTeX: "LaTeX", TeX: "TeX",
  textbar: "|", textless: "<", textgreater: ">", textasciicircum: "^", textunderscore: "_", textbraceleft: "{", textbraceright: "}",
  textdollar: "$", texteuro: "€", textsection: "§", textcopyright: "©", textdegree: "°", textmu: "µ", textbullet: "•",
  textperiodcentered: "·", textexclamdown: "¡", textquestiondown: "¿", textquotesingle: "'", textquotedbl: '"', glqq: '"', grqq: '"',
  guillemotleft: "«", guillemotright: "»", flqq: "«", frqq: "»" };
const spaces = { ",": "\u202f", ";": " ", ":": " ", "\\": " ", "!": "", "@": "", "-": "", "/": "" };
const accent = /\\(?:([`'^~=."])|([uvHckrdb])(?![A-Za-z]))\s*(?:\{\s*\\?([\p{L}])\s*\}|\\([ij])(?![A-Za-z])|(\p{L}))/u.source;
const latex = new RegExp(`${accent}|\\\\([A-Za-z]+)\\*?(?:\\s+|\\{\\})?|\\\\([^A-Za-z])(?:\\{\\})?|---?|\`\`?|''|[~{}]`, "gu");

// Some exports write the & of a title as in HTML, and Zotero balances an escaped brace with an invisible one.
const readable = text => text.replaceAll("&amp;", "&").replace(/\\vphantom\{\\[{}]\}/g, "").replace(latex, (written, sign, letter, inBraces, dotless, bare, name, escaped) => {
  if (sign ?? letter) return `${inBraces ?? dotless ?? bare}${accents[sign ?? letter]}`;
  if (name) return named[name] ?? ""; // a command such as \emph, whose text in braces stays
  if (escaped) return /\s/.test(escaped) ? " " : spaces[escaped] ?? escaped;
  return { "--": "–", "---": "—", "``": '"', "''": '"', "`": "'", "~": "\u00a0" }[written] ?? "";
}).replace(/[ \t\r\n]+/g, " ").normalize();

// A text of LaTeX as tokens of a text: its words, and the formulas between dollar signs.
const formula = new RegExp(`(?<!\\\\)\\$${place.source}((?:\\\\[\\s\\S]|[^\\\\$])+)\\$`);
function tokensOf(text) {
  const [first, ...others] = text.trim().split(formula);
  const words = part => (plain(part) ? [{ type: "text", raw: readable(plain(part)), text: readable(plain(part)) }] : []);
  const tokens = words(first);
  for (let at = 0; at < others.length; at += 4) {
    const [line, file, written, after] = others.slice(at, at + 4);
    const latex = plain(written);
    tokens.push({ type: "inlineMath", raw: `$${latex}$`, latex, display: false, file: decodeURIComponent(file), line: Number(line), isOfSource: true }, ...words(after));
  }
  return tokens;
}
const textOf = written => plain(written).trim().split(/((?<!\\)\$(?:\\[\s\S]|[^\\$])+\$)/).map((part, at) => (at % 2 ? part : readable(part))).join("").trim();

// The parts of a text between separators that stand outside all braces.
function split(text, separator) {
  const parts = [""];
  for (let at = 0, depth = 0; at < text.length; at++) {
    const pattern = new RegExp(separator, "iy");
    pattern.lastIndex = at;
    const match = depth === 0 && pattern.exec(text);
    if (match) {
      parts.push("");
      at += match[0].length - 1;
      continue;
    }
    depth += text[at] === "{" ? 1 : text[at] === "}" ? -1 : 0;
    parts[parts.length - 1] += text[at];
  }
  return parts;
}

// A name as BibTeX reads it: "Ada Lovelace", "Lovelace, Ada" or "Lovelace, Jr., Ada". A particle in lower case, such as
// "van" in "Vincent van Gogh", belongs to the family name. A name in braces, such as {Open Science Group}, stays whole.
// BibLaTeX can also name each part, as Zotero exports it: "family=Gogh, given=Vincent, prefix=van".
function nameOf(written) {
  const named = split(written, /\s*,\s*/).map(part => /^\s*([a-z]+(?:-i)?)\s*=([\s\S]*)$/.exec(part));
  if (named.every(Boolean) && named.some(([, part]) => part === "family" || part === "given")) {
    const { family, given, prefix, suffix } = Object.fromEntries(named.map(([, part, value]) => [part, textOf(value)]));
    return { family: [prefix, family ?? given].filter(Boolean).join(/['’-]$/.test(prefix ?? "") ? "" : " "), given: family && given ? given : "", ...(suffix ? { suffix } : {}) };
  }
  if (/^\{[^\\]/.test(written) && split(written, /\s+|,/).length === 1) return { family: textOf(written) };
  const [first, ...others] = split(written, /\s*,\s*/).map(part => part.trim());
  if (others.length) {
    const [given, suffix] = others.length > 1 ? [others[1], others[0]] : others;
    return { family: textOf(first), given: textOf(given), ...(suffix ? { suffix: textOf(suffix) } : {}) };
  }
  const words = split(first, /[\s~]+/).filter(Boolean);
  const particle = words.slice(0, -1).findIndex(word => !/^\{[^\\]/.test(word) && /^\p{Ll}/u.test(textOf(word)));
  const at = particle === -1 ? words.length - 1 : particle;
  return { family: textOf(words.slice(at).join(" ")), given: textOf(words.slice(0, at).join(" ")) };
}

function namesOf(written = "") {
  const names = split(plain(written).trim(), /\s+and\s+/).map(name => name.trim()).filter(Boolean);
  return { names: names.filter(name => name.toLowerCase() !== "others").map(nameOf), more: names.some(name => name.toLowerCase() === "others") };
}

// The address of a URL or of a DOI, whose characters LaTeX escapes in part.
const addressOf = written => written && plain(written).replace(/\\url\b/g, "").replace(/\\([_%&#~$])/g, "$1").replace(/[{}\s]/g, "") || undefined;

// The first of these fields that has a text.
const firstOf = (fields, ...names) => names.map(name => fields[name]).find(value => value?.trim());
const linkIn = howpublished => /https?:\/\/[^\s{}]+/.exec(plain(howpublished ?? ""))?.[0];

// The DOI and the URL of an entry, whichever of its fields hold them.
function addressesOf(fields) {
  const isArxiv = /^arxiv$/i.test(textOf(firstOf(fields, "eprinttype", "archiveprefix") ?? ""));
  const arxiv = isArxiv && addressOf(fields.eprint);
  const url = addressOf(firstOf(fields, "url") ?? linkIn(fields.howpublished)) ?? (arxiv ? `https://arxiv.org/abs/${arxiv}` : undefined);
  const doi = addressOf(firstOf(fields, "doi") ?? (url && doiPrefix.test(url) ? url : undefined));
  return { doi: doi && doiOf(doi), url };
}

// The source of the first entry of a chain with these fields, some of which come from the entries after it, which hold it.
function sourceOf([{ type, key, file, line }], fields) {
  const first = (...names) => firstOf(fields, ...names);
  const tokens = (...names) => tokensOf(first(...names) ?? "");
  const text = (...names) => textOf(first(...names) ?? "") || undefined;
  const date = text("date", "year");
  return {
    key, line, file, type,
    authors: namesOf(first("author")),
    editors: namesOf(first("editor")),
    // A date of BibLaTeX can hold a month and a day; anything without a year, such as "in press", stays as it is.
    year: /(?<!\d)\d{4}(?!\d)/.exec(date ?? "")?.[0] ?? date,
    title: tokens("title"),
    subtitle: tokens("subtitle"),
    // What the source is a part of: a journal or else a book, such as proceedings.
    journal: tokens("journal", "journaltitle"),
    book: tokens("booktitle"),
    bookSubtitle: tokens("booksubtitle"),
    publisher: tokens("publisher", "school", "institution", "organization", ...(linkIn(fields.howpublished) ? [] : ["howpublished"])),
    // Whether that names who published the source, and not only how, such as "Talk".
    hasPublisher: Boolean(text("publisher", "school", "institution", "organization")),
    volume: text("volume"),
    number: text("number", "issue"),
    isReport: /report$/.test(type),
    edition: text("edition"),
    pages: text("pages", "eid")?.replace(/(?<=\d)\s*-\s*(?=\d)/g, "–"),
    ...addressesOf(fields)
  };
}

// Fields that say the same: an entry that has one of them does not take another from the entry that holds it.
const alike = [["date", "year"], ["journal", "journaltitle"], ["number", "issue"], ["pages", "eid"]];

// The sources of the entries of all files, in their order. An entry with a crossref takes the fields that it lacks from that
// entry, whose title is that of the book, the proceedings or the periodical that holds it, and which can have a crossref
// itself. It can stand in any file, as can a macro; if several have its key or name, the one in the same file counts, and
// otherwise the last one. warn gets each entry whose crossref names none, and that key.
export function sourcesOf(files, warn = () => {}) {
  // A macro that a file defines only below its use, or that another file defines. Its own text can name further macros, which
  // count as in the file that defines it.
  const shared = new Map();
  const macrosOf = files.map(({ macros }) => {
    const own = new Map();
    for (const [name, text] of macros) own.set(name, { text, own });
    for (const [name, macro] of own) shared.set(name, macro);
    return own;
  });
  const expand = (text, own, within = []) => text.replace(/\0([^\0]*)\0/g, (_, word) => {
    const name = word.toLowerCase();
    const macro = [own.get(name), shared.get(name)].find(found => found && !within.includes(found));
    return macro ? expand(macro.text, macro.own, [...within, macro]) : word;
  });
  const entries = files.flatMap((file, at) => file.entries.map(entry =>
    ({ ...entry, fields: Object.fromEntries(Object.entries(entry.fields).map(([name, text]) => [name, expand(text, macrosOf[at])])) })));
  const nameIn = (file, key) => JSON.stringify([file, key]);
  const byKey = new Map(entries.flatMap(entry => [[entry.key, entry], [nameIn(entry.file, entry.key), entry]]));
  const crossrefOf = ({ fields }) => plain(fields.crossref ?? "").trim();
  const wholeOf = entry => {
    const key = crossrefOf(entry);
    return key && (byKey.get(nameIn(entry.file, key)) ?? byKey.get(key));
  };
  // The entry and those that hold it, each the next one, but none twice.
  const chainOf = entry => {
    const chain = new Set();
    for (let next = entry; next && !chain.has(next); next = wholeOf(next)) chain.add(next);
    return [...chain];
  };
  const inherit = (taken, { fields }, at, chain) => {
    const whole = chain[at + 1];
    if (!whole) return fields;
    // The book of a book, such as a work in several volumes, does not hold its chapters, unless the book says so itself.
    const { title = "", subtitle = "", booktitle, booksubtitle, ...inherited } = taken;
    if (whole.type === "periodical") inherited.journaltitle = whole.fields.journaltitle ?? title;
    else Object.assign(inherited, { booktitle: whole.fields.booktitle ?? title, booksubtitle: whole.fields.booksubtitle ?? subtitle });
    for (const names of alike) if (firstOf(fields, ...names)) for (const name of names) delete inherited[name];
    // An entry with an address of its own, whichever field holds it, does not lead to that of the whole.
    const { doi, url } = addressesOf(fields);
    if (doi || url) for (const name of ["doi", "url", ...(linkIn(inherited.howpublished) ? ["howpublished"] : [])]) delete inherited[name];
    return { ...inherited, ...fields };
  };
  return entries.map(entry => {
    if (crossrefOf(entry) && !wholeOf(entry)) warn(entry, crossrefOf(entry));
    const chain = chainOf(entry);
    const source = sourceOf(chain, chain.reduceRight(inherit, {}));
    // A chapter can take the DOI of its book, or repeat it.
    const isOfWhole = ({ fields }) => addressesOf(fields).doi?.toLowerCase() === source.doi?.toLowerCase();
    return { ...source, sharesDoi: Boolean(source.doi && (!addressesOf(entry.fields).doi || chain.slice(1).some(isOfWhole))) };
  });
}

export const readBibtex = (text, file) => sourcesOf([entriesOf(text, file)]);
