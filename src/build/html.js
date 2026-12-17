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
// this page through window.opener. A link with a target of its own keeps it; scripts, styles and comments stay as
// they are.
export function withExternalLinks(html, baseUrl) {
  const base = URL.parse(baseUrl ?? "");
  const path = base?.pathname.replace(/\/+$/, "") ?? "";
  const inside = url => url.origin === base?.origin && (url.pathname === path || url.pathname.startsWith(`${path}/`));
  const markup = /<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1\s*>|<a((?:\s+[^\s"'<>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'<>][^\s<>]*))?)*)\s*(\/?)>/gi;
  return html.replace(markup, (match, raw, body, close) => {
    if (body === undefined || raw) return match;
    const attributes = [...body.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>][^\s<>]*)))?/g)]
      .map(found => ({ found, name: found[1].toLowerCase(), value: found[2] ?? found[3] ?? found[4] ?? "" }));
    const href = attributes.find(attribute => attribute.name === "href")?.value.trim().replaceAll("&amp;", "&");
    if (!href || attributes.some(attribute => attribute.name === "target")) return match;
    const url = /^(?:https?:)?\/\//i.test(href) && URL.parse(href, "https://invalid.invalid");
    if (!url || inside(url)) return match;
    const rel = attributes.find(attribute => attribute.name === "rel");
    if (!rel) return `<a${body} target="_blank" rel="noopener"${close}>`;
    const tokens = rel.value.split(/\s+/).filter(Boolean);
    const shown = tokens.some(token => /^(?:noopener|noreferrer)$/i.test(token)) ? tokens : [...tokens, "noopener"];
    const at = rel.found.index;
    return `<a${body.slice(0, at)}rel="${shown.join(" ")}"${body.slice(at + rel.found[0].length)} target="_blank"${close}>`;
  });
}
