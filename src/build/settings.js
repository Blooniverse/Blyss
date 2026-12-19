import { BlyssError } from "../errors.js";

export const refuse = (setting, value, requirement) =>
  new BlyssError(`Cannot use ${setting} ${JSON.stringify(value)}: it must be ${requirement}.`);

const isObject = value => typeof value === "object" && value !== null && !Array.isArray(value);
export const isWebAddress = value => typeof value === "string" && URL.canParse(value) && /^https?:$/.test(new URL(value).protocol);

// Every page names the website, its URL and its publisher in its head and in its JSON-LD: a website without them
// is refused.
export function assertSite(config) {
  const { name, baseUrl, publisher } = config.site ?? {};
  if (typeof name !== "string" || !name.trim()) throw refuse("site.name", name, 'the name of the website, such as "My Website"');
  if (!isWebAddress(baseUrl)) throw refuse("site.baseUrl", baseUrl, 'the URL of the website, such as "https://example.com"');
  if (!isObject(publisher) || [publisher.type, publisher.name].some(text => typeof text !== "string" || !text.trim()) || !isWebAddress(publisher.url)) {
    throw refuse("site.publisher", publisher, 'an object such as { type: "Organization", name: "Example Publisher", url: "https://example.com" }');
  }
}

// The name of a book is its directory in _content/<language>/books/ and the start of its URLs below
// /<language>/books/, as "guide" is in /en/books/guide/.
export const isBookName = name => typeof name === "string" && /^[a-z0-9][a-z0-9-]*$/.test(name);

// Each directory of _content/<language>/books/ is a book, with docs, a navigation and a pager of its own. books orders
// them (see orderBooks); blyss new puts a doc into the first unless told otherwise.
export function booksOf(config) {
  const { books = [] } = config;
  if (!Array.isArray(books)) throw refuse("books", books, 'a list of the names of the books, such as ["blyss", "guide"]');
  books.forEach((name, index) => {
    if (!isBookName(name)) {
      throw refuse(`books[${index}]`, name, 'a name of lower-case Latin letters, digits and hyphens, such as "guide", since URLs use it as a directory');
    }
    if (books.indexOf(name) !== index) throw new BlyssError(`Cannot use books[${index}] ${JSON.stringify(name)}: books names each book once.`);
  });
  return [...books];
}

// The names of the books found, in order: those that names lists first, in its order, then the others by name. A name
// without a book is left out.
export function orderBooks(names, found) {
  const books = new Set(found);
  return [...names.filter(name => books.has(name)), ...[...books].filter(name => !names.includes(name)).sort()];
}

// The path below which the website is hosted: that of site.baseUrl without its final slash, such as /docs for
// https://example.com/docs/, and nothing for a website at the root of its domain.
export const basePathOf = config => new URL(config.site.baseUrl).pathname.replace(/\/+$/, "");

// Unlike em or %, these units mean the same on every element, so a top bar can span the margin it is placed in.
const cssLength = /^(?:0|\d*\.?\d+(?:px|rem|vw|vh|vmin|vmax))$/i;

// The alignments of the content, on the home pages and on all other pages, of the hero and of the overlay; the first
// value is the default.
const alignments = {
  alignHome: ["center", "left"],
  alignOther: ["left", "center", "centerLeft"],
  alignHero: ["centerExtra", "left", "center"],
  alignOverlay: ["centerExtra", "left", "center"]
};

// Lists values as in '"left", "center" or "centerLeft"' or, with "and", as in '"close" and "search"'.
export const listOf = (values, conjunction = "or") =>
  values.map(value => JSON.stringify(value)).join(", ").replace(/, (?=[^,]*$)/, ` ${conjunction} `);

// layout.margin is the space around the content, and layout.paddingHero and layout.paddingOverlay are the space above
// and below the content of the hero and of the overlay; each alignment is one of its values above.
export function layoutOf(config) {
  const { margin = "2vmin", paddingHero = "1rem", paddingOverlay = "1rem", ...settings } = config.layout ?? {};
  const layout = {};
  for (const [name, value] of Object.entries({ margin, paddingHero, paddingOverlay })) {
    if (!cssLength.test(String(value))) {
      throw refuse(`layout.${name}`, value, 'a CSS length in px, rem, vw, vh, vmin or vmax, such as "2vmin"');
    }
    // In a stylesheet's calc(), a unitless 0 is a number, not a length.
    layout[name] = String(value) === "0" ? "0px" : String(value);
  }
  for (const [name, values] of Object.entries(alignments)) {
    layout[name] = settings[name] ?? values[0];
    if (!values.includes(layout[name])) throw refuse(`layout.${name}`, layout[name], listOf(values));
  }
  return layout;
}
