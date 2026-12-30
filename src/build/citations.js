// The citations of a text and the list of the sources that it cites. As in MyST, a citation names its authors and its year,
// and a reference follows the style of the American Psychological Association (APA). The sources come from the .bib files
// of the website (see bibtex.js). What is shown consists of tokens, like the text around it (see markdown.js).

const words = text => ({ type: "text", raw: text, text });
const em = tokens => ({ type: "em", raw: "", text: "", tokens });

// The roles that cite a source: {cite} and {cite:t} within a sentence, as in "Lovelace (1843)", and {cite:p} in brackets.
export const cites = ["cite", "cite:p", "cite:t"];

// The token of such a role. It names one source or several, separated by a comma or a semicolon, each with a text before
// and after it if it needs one: {cite:p}`{see}lovelace1843{p. 7}; babbage1864`. A DOI can hold a comma or a semicolon itself:
// where several parts together name one of the sources, they stay whole.
export function citeOf(name, written, raw, sources) {
  const itemOf = part => {
    const [, before, key, after] = /^\s*(?:\{([^{}]*)\})?([^{}]*)(?:\{([^{}]*)\})?\s*$/.exec(part) ?? [undefined, undefined, part];
    return { key: key.trim(), before: before?.trim(), after: after?.trim() };
  };
  const parts = written.replace(/\s+/g, " ").match(/(?:\{[^{}]*\}|[^,;{}])+|[,;]/g) ?? [];
  const items = [];
  for (let at = 0, end; at < parts.length; at = end) {
    end = parts.length;
    while (end > at + 1 && !sourceNamed(itemOf(parts.slice(at, end).join("")).key, sources)) end--;
    if (end > at + 1 || /[^\s,;]/.test(parts[at])) items.push(itemOf(parts.slice(at, end).join("")));
  }
  if (!items.length) items.push(itemOf(written));
  return { type: "cite", raw, parenthetical: name === "cite:p", items };
}

// The sources of a website, each by its key and by its DOI, in lower case. A source follows those that it replaces. The DOI
// of a book names the book, not a chapter that takes it from there. Of several sources with one DOI, only the one that it finds
// has it as its identity (ownsDoi).
export function indexSources(sources) {
  const byKey = new Map(sources.map(source => [source.key, source]));
  const withDoi = [...byKey.values()].filter(({ doi }) => doi).sort((one, other) => Boolean(other.sharesDoi) - Boolean(one.sharesDoi));
  const byDoi = new Map(withDoi.map(source => [source.doi.toLowerCase(), source]));
  for (const source of byDoi.values()) source.ownsDoi = !source.sharesDoi;
  return { byKey, byDoi };
}

// The source that a citation names by its key or, as in MyST, by its DOI, also as a URL.
export const doiPrefix = /^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:)/i;
// A DOI without the address before it. In a URL, some of its characters can be encoded, such as %3C for <.
export function doiOf(written) {
  const doi = written.replace(doiPrefix, "");
  if (!/^https?:/i.test(written)) return doi;
  try {
    return decodeURIComponent(doi);
  } catch {
    return doi;
  }
}
export const sourceNamed = (key, { byKey, byDoi }) => byKey.get(key) ?? byDoi.get(doiOf(key).toLowerCase());

const isEmpty = ({ names }) => !names.length;

// What a citation shows of a source: "Lovelace", "Lovelace & Babbage" or "Lovelace et al.", and the year. As in MyST, a
// source without authors has its editors, its publisher or its title in their place.
function shortOf(source, { before, after }, parenthetical, labels) {
  const { names, more } = isEmpty(source.authors) ? source.editors : source.authors;
  const who = !names.length ? [source.publisher, source.title].find(tokens => tokens.length) ?? [words(source.key)]
    : names.length > 2 || more ? [words(`${names[0].family} `), em([words("et al.")])]
    : [words(names.map(({ family }) => family).join(" & "))];
  const when = `${source.year ?? labels.citationUndated}${after ? `, ${after}` : ""}`;
  return [...(before ? [words(`${before} `)] : []), ...who, words(parenthetical ? `, ${when}` : ` (${when})`)];
}

// Gives a citation its tokens, once each of its items has its source, the number of that source and an id of its own.
export function fillCite(token, labels) {
  const shown = token.items.flatMap((item, at) => [...(at ? [words(token.parenthetical ? "; " : ", ")] : []),
    { type: "citation", raw: "", number: item.number, id: item.id, tokens: shortOf(item.source, item, token.parenthetical, labels) }]);
  token.tokens = token.parenthetical ? [words("("), ...shown, words(")")] : shown;
}

const initialsOf = given => given.replace(/\.\s*-/g, "-").split(/[\s.]+/).filter(Boolean)
  .map(name => name.split("-").map(part => /\p{L}\p{M}*/u.exec(part)?.[0]).filter(Boolean).map(letter => `${letter}.`).join("-")).filter(Boolean).join(" ");

// The names of a list, "Lovelace, A., & Babbage, C." or, within a sentence, "A. Lovelace & C. Babbage". Of more than twenty,
// it shows the first nineteen and the last.
function listOf({ names, more }, within = false) {
  const all = names.map(({ family, given = "", suffix }) => {
    const initials = initialsOf(given);
    return (within ? [[initials, family].filter(Boolean).join(" "), suffix] : [family, initials, suffix]).filter(Boolean).join(", ");
  });
  if (more) return `${all.join(", ")}, et al.`;
  if (all.length > 20) return `${all.slice(0, 19).join(", ")}, … ${all.at(-1)}`;
  if (all.length < 2) return all.join("");
  return `${all.slice(0, -1).join(", ")}${within && all.length === 2 ? "" : ","} & ${all.at(-1)}`;
}

export const plainOf = tokens => tokens.map(token => (token.tokens ? plainOf(token.tokens) : token.text ?? token.raw)).join("");
// A sentence of the reference, which ends with one full stop.
const sentence = tokens => (tokens.length ? [...tokens, words(/[.?!]["']?$/.test(plainOf(tokens).trim()) ? " " : ". ")] : []);
const linkTo = (href, text = href) => ({ type: "link", raw: "", href: href.replaceAll("&", "&amp;"), title: null, text, tokens: [words(text)] });

// The number of an edition with the ending of the language, "2nd" or "2.", whether the source has it as 2 or as 2nd. Any other
// text, such as "Revised", stays, without a word for the edition of its own. citationOrdinals holds the endings of 1, 2, 3 and all others, or one for all.
function ordinalOf(written, { citationOrdinals }) {
  const edition = written.replace(/\s+(?:ed|edn|edition|aufl|auflage)\.?$/i, "");
  const [, number] = /^(\d+)(?:st|nd|rd|th|\.)?$/i.exec(edition) ?? [];
  if (!number) return edition;
  const endings = citationOrdinals.split(" ");
  const last = /1\d$/.test(number) ? 0 : Number(number.at(-1));
  return `${number}${endings[last - 1] ?? endings.at(-1)}`;
}

// The address of a source. As in MyST, a DOI takes the place of the URL.
export const urlOfSource = ({ doi, url }) => (doi ? `https://doi.org/${encodeURI(doi).replace(/[?#]/g, encodeURIComponent)}`
  : /^https?:\/\//i.test(url ?? "") ? url : undefined);

// The reference of a source: who, when, what and where, as in "Lovelace, A. (1843). Notes. *Memoirs*, *3*, 666–731." Only
// the title of what is published as a whole is in italics: that of the source or, if it is a part, of its journal or book.
export function referenceOf(source, labels) {
  const { authors, editors, journal, book, publisher, volume, number, isReport, edition, pages, doi } = source;
  const isPart = journal.length > 0 || book.length > 0;
  const editing = list => `${list} (${editors.names.length > 1 || editors.more ? labels.citationEditors : labels.citationEditor})`;
  const details = [isReport && number && `${labels.citationNumber} ${number}`,
    edition && `${ordinalOf(edition, labels)} ${labels.citationEdition}`, volume && `${labels.citationVolume} ${volume}`,
    pages && `${/[–,-]/.test(pages) ? labels.citationPages : labels.citationPage} ${pages}`].filter(Boolean).join(", ");
  const inBrackets = details ? [words(` (${details})`)] : [];

  const withSubtitle = (title, subtitle) => (title.length && subtitle.length ? [...title, words(": "), ...subtitle] : title);
  const name = withSubtitle(source.title, source.subtitle);
  const title = sentence(!name.length ? [] : isPart ? name : [em(name), ...inBrackets]);
  const year = [words(`(${source.year ?? labels.citationUndated}). `)];
  const who = !isEmpty(authors) ? listOf(authors) : !isEmpty(editors) && !isPart ? editing(listOf(editors)) : "";
  const where = journal.length
    ? [em(journal), ...(volume ? [words(", "), em([words(volume)])] : []), ...(number ? [words(volume ? `(${number})` : `, (${number})`)] : []),
      ...(pages ? [words(`, ${pages}`)] : [])]
    : book.length ? [words(`${labels.citationIn} ${isEmpty(editors) ? "" : `${editing(listOf(editors, true))}, `}`), em(withSubtitle(book, source.bookSubtitle)), ...inBrackets] : [];
  const address = urlOfSource(source);
  const link = address && linkTo(address, doi ? `https://doi.org/${doi}` : address);
  // Without a name, the title stands first.
  const parts = [...(who ? [words(who.endsWith(".") ? `${who} ` : `${who}. `), ...year, ...title] : [...title, ...year]),
    ...sentence(where), ...(journal.length ? [] : sentence(publisher)), ...(link ? [link] : [])];
  return link ? parts : [...parts.slice(0, -1), words(parts.at(-1).text.trimEnd())];
}
