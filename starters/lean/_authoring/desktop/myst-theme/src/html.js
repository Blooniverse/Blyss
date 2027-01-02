const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const escapeHtml = value => String(value).replace(/[&<>"']/g, character => entities[character]);

// The attributes of an element: those without a value are left out, and true stands for one that needs none.
export const attributes = fields => Object.entries(fields).filter(([, value]) => value !== undefined && value !== null && value !== false && value !== "")
  .map(([name, value]) => (value === true ? ` ${name}` : ` ${name}="${escapeHtml(value)}"`)).join("");

export const element = (name, fields, content) => `<${name}${attributes(fields)}>${content}</${name}>`;

// XML forbids most control characters: one would make the whole file unreadable.
export const escapeXml = value => String(value).replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
  .replace(/[&<>"']/g, character => ({ ...entities, "'": "&apos;" })[character]);

export const timeOf = date => (date ? `<time datetime="${escapeHtml(date)}">${escapeHtml(date)}</time>` : "");

// Puts a website below a path, such as /docs: every address of the website that an attribute holds gets it.
const located = /(\s(?:href|src|poster|action|data-(?:css|module|index|library(?:-hls|-dash)?))=["'])\/(?!\/)/g;
export const withBasePath = (html, basePath) => (basePath ? html.replace(located, `$1${basePath}/`) : html);

// The text of a piece of HTML that Myst has made, such as a source of the bibliography.
const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\u00a0" };
export const textOfHtml = html => html.split(/<[^>]*>/).join("").replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (reference, hex, number, name) =>
  (name ? named[name] ?? reference : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(number)))).trim();

// JSON for a script element: "</script>" would end it, and withBasePath would take href='/a' in a text for an address.
export const jsonInHtml = (data, space) => JSON.stringify(data, null, space).replace(/[<>&'\u2028\u2029]/g, character => `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`);

// An address of a file with a "%" or a "#" in its name, as a browser needs it.
export const encodePath = path => path.split("/").map(encodeURIComponent).join("/");

// The part of an address for a name: "Über Blyss" becomes "uber-blyss". Letters of other scripts stay, and so do the
// signs that alone tell C, C++ and C# apart.
export const slugify = name => name.normalize("NFC").replace(/\p{Script=Latin}+/gu, letters => letters.normalize("NFKD").replace(/\p{M}/gu, "")).toLowerCase()
  .replaceAll("ß", "ss").replaceAll("+", " plus ").replaceAll("#", " sharp ").replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
