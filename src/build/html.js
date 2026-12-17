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
// origin or a path outside its path, gets target="_blank" and rel="noopener", so that the other website cannot reach
// this page through window.opener. A link with a target of its own keeps it. Every tag is read whole, so that an <a>
// in the value of an attribute stays as it is, as do comments and the text of script, style, textarea and title; one
// that is never closed runs to the end, as in a browser.
export function withExternalLinks(html, baseUrl) {
  const base = URL.parse(baseUrl ?? "");
  const path = base?.pathname.replace(/\/+$/, "") ?? "";
  const inside = url => url.origin === base?.origin && (url.pathname === path || url.pathname.startsWith(`${path}/`));
  const value = String.raw`\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>](?:[^\s<>]*[^\s"'<>])?(?=[\s>]|$))`;
  const markup = new RegExp(String.raw`<!--(?:-?>|[\s\S]*?(?:--!?>|$))|<(script|style|textarea|title)(?=[\s/>])[\s\S]*?(?:<\/\1\s*>|$)|<([a-z][^\s/<>"']*)((?:(?:[\s/]+|(?<=["']))[^\s"'<>/=]+(?:${value})?)*)([\s/]*)>`, "gi");
  return html.replace(markup, (match, text, name, body, close) => {
    if (name?.toLowerCase() !== "a") return match;
    const attributes = [...body.matchAll(new RegExp(String.raw`([^\s"'<>/=]+)(?:${value})?`, "g"))]
      .map(found => ({ found, name: found[1].toLowerCase(), value: /=\s*(?:"([^"]*)"|'([^']*)'|(.*))$/s.exec(found[0])?.slice(1).find(part => part !== undefined) ?? "" }));
    const href = attributes.find(attribute => attribute.name === "href");
    if (!href || attributes.some(attribute => attribute.name === "target")) return match;
    const address = decodeReferences(href.value).replace(/[\t\n\r]/g, "").replace(/^[\0- ]+|[\0- ]+$/g, "");
    // As in a browser, a backslash stands for a slash, and http: or https: without slashes leaves the scheme of the
    // website relative.
    const scheme = /^https?:/i.exec(address)?.[0].toLowerCase();
    const absolute = /^(?:https?:)?[\\/]{2}/i.test(address) || (scheme && scheme !== base?.protocol);
    const url = absolute && URL.parse(address, base ?? "https://invalid.invalid");
    if (!url || inside(url)) return match;
    const rel = attributes.find(attribute => attribute.name === "rel");
    if (!rel) return `<a${body} target="_blank" rel="noopener"${close}>`;
    const tokens = rel.value.split(/\s+/).filter(Boolean);
    const shown = tokens.some(token => /^(?:noopener|noreferrer)$/i.test(decodeReferences(token))) ? tokens : [...tokens, "noopener"];
    const at = rel.found.index;
    return `<a${body.slice(0, at)}rel="${shown.join(" ").replaceAll('"', "&quot;")}"${body.slice(at + rel.found[0].length)} target="_blank"${close}>`;
  });
}

// The character references that can spell a URL, such as https&#58;// or &colon;. Their names are case-sensitive;
// those of the legacy ones, which a browser also reads without a semicolon, come first.
const references = { amp: "&", AMP: "&", lt: "<", LT: "<", gt: ">", GT: ">", quot: '"', QUOT: '"', colon: ":", sol: "/", period: ".", quest: "?", num: "#", equals: "=", percnt: "%", apos: "'", Tab: "\t", NewLine: "\n" };
const legacy = new Set(["amp", "AMP", "lt", "LT", "gt", "GT", "quot", "QUOT"]);
function decodeReferences(value) {
  return value.replace(/&(?:#(\d+)|#[xX]([\da-fA-F]+)|([A-Za-z]+))(;?)/g, (match, decimal, hexadecimal, named, end, at) => {
    if (named) {
      const next = value[at + match.length] ?? "";
      const known = Object.hasOwn(references, named) && (end || legacy.has(named) && !/[\dA-Za-z=]/.test(next));
      return known ? references[named] : match;
    }
    const code = decimal ? Number(decimal) : parseInt(hexadecimal, 16);
    return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
  });
}
