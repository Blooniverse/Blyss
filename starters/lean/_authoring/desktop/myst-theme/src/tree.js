import highlighter from "../vendor/highlight.mjs";
import { isComponent, renderComponent, widgetSettings } from "./components.js";
import { attributes, element, escapeHtml, timeOf } from "./html.js";

export const textOf = node => (node.type === "text" || node.type === "inlineCode" || node.type === "inlineMath" ? node.value ?? "" : node.type === "footnoteReference" ? ""
  : (node.children ?? []).map(textOf).join(""));

const aligned = align => (["left", "center", "right"].includes(align) ? `align-${align}` : "");
const classes = (...names) => names.filter(Boolean).join(" ");
const isVideo = url => /\.(?:mp4|webm|ogv|mov|m4v)(?:[?#]|$)/i.test(url ?? "");
const styleOf = style => (style && typeof style === "object" ? Object.entries(style).map(([name, value]) => `${name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}: ${value}`).join("; ") : style);
// A size without a unit is one in pixels.
const sizeOf = size => (size === undefined || size === null ? "" : /^\d+(?:\.\d+)?$/.test(size) ? `${size}px` : String(size));

// Renders the syntax tree of a page to HTML with the elements and classes of Blyss, whose stylesheet shows them. Each
// type of node has a function here. Of a type without one, the children show, and warn names the type: nothing gets
// lost without a word. link turns an address of Myst into one of this website.
// prefix keeps the ids of a second text on a page, such as the footer, apart from those of the first.
export function createRenderer({ page, link, warn, recentPosts = () => "", prefix = "" }) {
  const { labels, language, location } = page;
  const cited = page.content.references?.cite?.data ?? {};
  const notes = [];
  const sources = [];
  const headings = [];
  let count = 0;
  const all = nodes => (nodes ?? []).map(render).join("");
  const inner = node => all(node.children);
  // Myst can give two nodes one id, such as a heading "Results" and a figure with the label results: the one that an
  // author has named keeps it, or else the first, as it is the target of the links.
  const named = new Set();
  const taken = new Set();
  const nameOf = node => node.html_id ?? node.identifier;
  const claim = (name, isImplicit = true) => {
    let id = name;
    for (let number = 1; taken.has(id) || (isImplicit && named.has(id)); number++) id = `${name}-${number}`;
    taken.add(id);
    return `${prefix}${id}`;
  };
  const idOf = node => (nameOf(node) ? claim(nameOf(node), Boolean(node.implicit)) : undefined);
  // The place of {bibliography}, until all sources of the page are known.
  const placeOfSources = "\0sources\0";
  let isPlaced = false;
  const labelled = (node, html) => (nameOf(node) ? `<div id="${escapeHtml(idOf(node))}">\n${html}</div>\n` : html);
  const fold = (summary, html) => (html ? `<details class="admonition dropdown">\n<summary class="admonition-title">${escapeHtml(summary)}</summary>\n${html}</details>\n` : "");
  const wrap = (name, fields = () => ({})) => node => element(name, { id: idOf(node), class: node.class, ...fields(node) }, inner(node));
  // A paragraph that is all that an item or a caption has needs no element of its own.
  const tight = node => (node.children?.length === 1 && node.children[0].type === "paragraph" ? inner(node.children[0]) : inner(node));
  const box = (kind, title, node, { dropdown = false } = {}) => {
    const names = (node.class ?? "").split(/\s+/).filter(name => name !== "dropdown" && name !== "open");
    const isFolded = dropdown || /\bdropdown\b/.test(node.class ?? "");
    const open = node.open || /\bopen\b/.test(node.class ?? "");
    const fields = { id: idOf(node), class: classes("admonition", kind, isFolded && "dropdown", ...names) };
    const body = inner(node);
    return isFolded ? `<details${attributes({ ...fields, open: Boolean(open) })}>\n<summary class="admonition-title">${title}</summary>\n${body}</details>\n`
      : `<div${attributes(fields)}>\n${title ? `<p class="admonition-title">${title}</p>\n` : ""}${body}</div>\n`;
  };
  const split = (node, type) => [node.children?.find(child => child.type === type), { ...node, children: node.children?.filter(child => child.type !== type) }];
  const component = (name, node, options = {}) => renderComponent(name, {
    words: labels.components[name], language, file: location, id: options.id ?? idOf(node) ?? `${prefix}${name}-${++count}`, settings: node.settings, content: inner(node), ...options
  });
  const mermaid = node => component("componentMermaid", node, { settings: {}, content: escapeHtml(node.value) });
  // Myst has typeset a formula with Katex; of that, the MathML alone needs neither a stylesheet nor fonts.
  const mathMl = node => /<math[\s\S]*<\/math>/.exec(node.html ?? "")?.[0] ?? `<code>${escapeHtml(node.value)}</code>`;
  const noteOf = identifier => page.footnotes?.get(identifier);

  const nodes = {
    root: inner,
    block: node => {
      if (node.visibility === "remove") return "";
      const html = node.class || nameOf(node) ? `<div${attributes({ id: idOf(node), class: node.class })}>\n${inner(node)}</div>\n` : inner(node);
      return node.visibility === "hide" ? fold(labels.showMore, html) : html;
    },
    blyssFrontMatter: () => "", comment: () => "", mystComment: () => "", mystTarget: () => "", footnoteDefinition: () => "", blockBreak: () => "", mystRole: node => `<code>${escapeHtml(`{${node.name}}\`${node.value ?? ""}\``)}</code>`,
    mystDirective: node => `<pre tabindex="0"><code>${escapeHtml(`:::{${node.name}}${node.args ? ` ${node.args}` : ""}\n${node.value ?? ""}\n:::`)}</code></pre>\n`,
    text: node => escapeHtml(node.value), html: node => node.value ?? "", break: () => "<br>\n", thematicBreak: () => "<hr>\n",
    paragraph: node => `${wrap("p")(node)}\n`,
    strong: wrap("strong"), emphasis: wrap("em"), delete: wrap("del"), underline: wrap("u"), subscript: wrap("sub"), superscript: wrap("sup"),
    keyboard: wrap("kbd"), smallcaps: wrap("span", () => ({ class: "smallcaps" })), abbreviation: wrap("abbr", ({ title }) => ({ title })),
    span: wrap("span", ({ style }) => ({ style: styleOf(style) })), div: wrap("div", ({ style }) => ({ style: styleOf(style) })),
    inlineCode: node => element("code", { class: node.class }, escapeHtml(node.value)),
    heading: node => {
      const depth = Math.min(node.depth, 6);
      const id = idOf(node);
      const html = `${node.enumerator ? `${escapeHtml(node.enumerator)} ` : ""}${inner(node)}`;
      // The links of a heading would nest in those of the table of contents.
      if (id) headings.push({ name: nameOf(node), depth, id, html: html.replace(/<\/?a\b[^>]*>|<sup class="footnote-ref">.*?<\/sup>|\sid="[^"]*"/g, ""), text: textOf(node) });
      return `<h${depth}${attributes({ id, class: node.class })}>${html}</h${depth}>\n`;
    },
    link: node => {
      const href = link(node.url, { file: node.static });
      const isOutside = /^https?:/.test(href);
      return element("a", { href, title: node.title, class: node.class, ...(isOutside ? { target: "_blank", rel: "noopener" } : {}) }, inner(node) || escapeHtml(node.url));
    },
    linkBlock: node => `<p>${nodes.link({ ...node, children: [{ type: "text", value: node.title ?? node.url }], title: undefined })}</p>\n${inner(node)}`,
    crossReference: node => {
      const fragment = node.html_id ?? node.identifier;
      const target = node.remoteBaseUrl ? `${node.remoteBaseUrl.replace(/\/$/, "")}${node.url ?? ""}` : node.url ? link(node.url) : "";
      const text = inner(node);
      if (!node.children?.length) warn(`${location}: the reference to "${node.label ?? node.identifier}" has no target.`);
      if (!text) return `<code>${escapeHtml(node.label ?? node.identifier)}</code>`;
      // Of a whole page, the address is enough.
      const isPage = node.kind === "page" || !fragment;
      return element("a", { href: isPage && target ? target : `${target || (prefix && `#${prefix}`) || "#"}${target ? "#" : ""}${fragment}`, class: node.class }, `${node.prefix ? `${escapeHtml(node.prefix)} ` : ""}${text}${escapeHtml(node.suffix ?? "")}`);
    },
    image: node => {
      const fields = { id: idOf(node), src: link(node.url, { file: true }), title: node.title, class: classes(node.class), style: [node.width && `width: ${sizeOf(node.width)}`, node.height && `height: ${sizeOf(node.height)}`].filter(Boolean).join("; ") };
      return isVideo(node.url) ? `<video${attributes({ ...fields, controls: true, preload: "metadata", "aria-label": node.alt })}></video>`
        // An image without a text needs an empty one, or a screen reader reads its address.
        : `<img${attributes(fields)} alt="${escapeHtml(node.alt ?? "")}">`;
    },
    iframe: node => `<iframe${attributes({ id: idOf(node), src: link(node.src), title: node.title ?? node.src, width: node.width ?? "100%", height: node.height ?? "400", loading: "lazy", allowfullscreen: true })}></iframe>\n`,
    list: node => {
      const name = node.ordered ? "ol" : "ul";
      return `<${name}${attributes({ id: idOf(node), class: node.class, start: node.ordered && node.start > 1 ? node.start : undefined })}>\n${inner(node)}</${name}>\n`;
    },
    listItem: node => `<li${attributes({ class: node.class })}>${typeof node.checked === "boolean" ? `<input type="checkbox" disabled${node.checked ? " checked" : ""}> ` : ""}${
      // An item can hold a list after its text.
      node.children?.filter(child => child.type === "paragraph").length === 1 ? node.children.map(child => (child.type === "paragraph" ? inner(child) : render(child))).join("\n") : inner(node)}</li>\n`,
    blockquote: node => `<blockquote${attributes({ id: idOf(node), class: node.class })}>\n${inner(node)}</blockquote>\n`,
    code: node => {
      // The tags remove-input and hide-input of a notebook.
      if (node.visibility === "remove") return "";
      if (node.visibility === "hide") return fold(labels.showCode, nodes.code({ ...node, visibility: undefined }));
      if (node.lang === "mermaid") return mermaid(node);
      const known = node.lang && highlighter.getLanguage(node.lang);
      const html = known ? highlighter.highlight(node.value ?? "", { language: node.lang, ignoreIllegals: true }).value : escapeHtml(node.value ?? "");
      return `${node.filename ? `<p class="code-file">${escapeHtml(node.filename)}</p>\n` : ""}<pre tabindex="0"${attributes({ id: idOf(node) })}><code${attributes({ class: node.lang && `language-${node.lang}` })}>${html}\n</code></pre>\n`;
    },
    mermaid,
    inlineMath: mathMl,
    math: node => `<div${attributes({ id: idOf(node), class: node.enumerator ? "math math-numbered" : "math" })}>${mathMl(node)}${node.enumerator ? `<span class="math-number">(${escapeHtml(node.enumerator)})</span>` : ""}</div>\n`,
    mathGroup: node => `<div${attributes({ id: idOf(node) })}>\n${inner(node)}</div>\n`,
    table: node => {
      // Rows of header cells alone make the head, as long as they come first.
      const rows = node.children ?? [];
      const end = rows.findIndex(row => !row.children?.length || !row.children.every(cell => cell.header));
      const [head, body] = end === -1 ? [rows.slice(0, 1), rows.slice(1)] : [rows.slice(0, end), rows.slice(end)];
      return `<table${attributes({ id: idOf(node), class: node.class })}>\n${head.length ? `<thead>\n${all(head)}</thead>\n` : ""}${body.length ? `<tbody>\n${all(body)}</tbody>\n` : ""}</table>\n`;
    },
    tableRow: node => `<tr>\n${inner(node)}</tr>\n`,
    tableCell: node => `${element(node.header ? "th" : "td", { colspan: node.colspan > 1 ? node.colspan : undefined, rowspan: node.rowspan > 1 ? node.rowspan : undefined, style: [node.align && `text-align: ${node.align}`, styleOf(node.style)].filter(Boolean).join("; ") }, tight(node))}\n`,
    container: node => {
      const isSub = child => child.type === "container" && child.subcontainer;
      const subfigures = (node.children ?? []).filter(isSub);
      const align = aligned(node.children?.find(child => child.type === "image")?.align ?? node.align);
      if (node.kind === "quote") return `<figure${attributes({ id: idOf(node), class: node.class })}>\n${inner(node)}</figure>\n`;
      return `<figure${attributes({ id: idOf(node), class: classes(subfigures.length && "subfigures", align, node.class) })}>\n${inner(node)}</figure>\n`;
    },
    caption: node => `<figcaption>${tight(node)}</figcaption>\n`,
    captionNumber: node => `<span class="caption-number">${inner(node)}</span> `,
    legend: node => `<div class="legend">\n${inner(node)}</div>\n`,
    admonition: node => {
      const [title, rest] = split(node, "admonitionTitle");
      // The title that Myst gives a callout without one is English, in every language.
      const words = title && textOf(title);
      const isDefault = words && words.toLowerCase().replaceAll(/[^a-z]/g, "") === (node.kind ?? "").toLowerCase();
      const shown = title && (isDefault && labels[node.kind] ? escapeHtml(labels[node.kind]) : inner(title));
      return box(node.kind, shown, rest);
    },
    admonitionTitle: node => `<p class="admonition-title">${inner(node)}</p>\n`,
    details: node => {
      const [summary, rest] = split(node, "summary");
      return box("", summary ? inner(summary) : escapeHtml(labels.details), rest, { dropdown: true });
    },
    summary: wrap("p"),
    proof: node => numbered(node), exercise: node => numbered(node), solution: node => numbered(node),
    aside: node => {
      const [title, rest] = split(node, "admonitionTitle");
      return `<aside${attributes({ id: idOf(node), class: classes("aside", node.kind, node.class) })}>\n${title ? nodes.admonitionTitle(title) : ""}${inner(rest)}</aside>\n`;
    },
    margin: node => nodes.aside(node),
    grid: node => {
      const columns = [node.columns ?? [1, 2, 2, 3]].flat();
      const [xs, sm, md, lg] = columns.length === 4 ? columns : Array(4).fill(columns[0] ?? 3);
      return `<div class="grid-container">\n<div${attributes({ id: idOf(node), class: classes("grid", node.class), style: `--columns-xs: ${xs}; --columns-sm: ${sm}; --columns-md: ${md}; --columns-lg: ${lg}` })}>\n${inner(node)}</div>\n</div>\n`;
    },
    "grid-item": node => `<div class="grid-item">\n${inner(node)}</div>\n`, gridItem: node => `<div class="grid-item">\n${inner(node)}</div>\n`,
    card: node => {
      if (!node.url) return `<div${attributes({ id: idOf(node), class: classes("card", node.class) })}>\n${inner(node)}</div>\n`;
      // The title of a card that is a link holds the link, which the stylesheet stretches over the card.
      const titled = node.children?.some(child => child.type === "cardTitle");
      const children = titled ? node.children.map(child => (child.type !== "cardTitle" ? child
        : { ...child, children: [{ type: "link", url: node.url, static: node.static, children: child.children }] }))
        : [{ type: "cardTitle", children: [{ type: "link", url: node.url, static: node.static, children: [] }] }, ...node.children ?? []];
      return `<div${attributes({ id: idOf(node), class: classes("card card-link", node.class) })}>\n${all(children)}</div>\n`;
    },
    cardTitle: node => `<p class="card-title">${inner(node)}</p>\n`, header: node => `<div class="card-header">${tight(node)}</div>\n`,
    footer: node => `<div class="card-footer">${tight(node)}</div>\n`,
    // Tabs without Javascript: radio buttons, which the keyboard reaches, with a panel after each.
    tabSet: node => {
      const name = `${prefix}tabs-${++count}`;
      const items = (node.children ?? []).filter(child => child.type === "tabItem");
      const first = Math.max(0, items.findIndex(item => item.selected));
      return `<div${attributes({ id: idOf(node), class: classes("tabs", node.class), role: "group", "aria-label": labels.tabs })}>\n${items.map((item, index) =>
        `<input type="radio" name="${name}" id="${name}-${index}"${index === first ? " checked" : ""}><label for="${name}-${index}">${escapeHtml(item.title ?? index + 1)}</label>\n<div${attributes({ id: idOf(item), class: "tab" })}>\n${inner(item)}</div>\n`).join("")}</div>\n`;
    },
    tabItem: inner,
    // {myst} shows its source; the stock theme shows an editor beside it.
    myst: node => nodes.code({ lang: "markdown", value: node.value }),
    outputs: node => {
      warn(`${location}: this theme does not show the outputs of notebooks.`);
      return node.children?.some(child => child.type !== "output") ? all(node.children.filter(child => child.type !== "output")) : "";
    },
    output: () => "",
    definitionList: wrap("dl"), definitionTerm: wrap("dt"), definitionDescription: wrap("dd"), glossary: node => labelled(node, inner(node)),
    footnoteReference: node => {
      const definition = noteOf(node.identifier);
      if (!definition) return "";
      let at = notes.findIndex(note => note.definition === definition);
      if (at === -1) at = notes.push({ definition, references: 0 }) - 1;
      const again = ++notes[at].references;
      return `<sup class="footnote-ref"><a href="#${prefix}fn:${at + 1}" id="${prefix}fnref:${at + 1}${again > 1 ? `:${again}` : ""}" role="doc-noteref">${at + 1}</a></sup>`;
    },
    cite: node => {
      const source = cited[node.label];
      // Myst has put the words before and after the source, such as "see" and "chap. 1", into its text.
      const text = inner(node) || escapeHtml(node.label);
      if (!source) return text;
      if (!sources.includes(node.label)) sources.push(node.label);
      return `<a href="#${prefix}cite-${escapeHtml(encodeURIComponent(node.label))}">${text}</a>`;
    },
    citeGroup: node => (node.kind === "narrative" ? node.children.map(render).join(", ") : `(${node.children.map(render).join("; ")})`),
    bibliography: () => {
      if (isPlaced) return "";
      isPlaced = true;
      return placeOfSources;
    },
    include: inner, embed: inner, toc: inner, icon: node => element("span", { class: classes("icon", node.class), "aria-hidden": "true" }, ""), genindex: () => "",
    si: node => escapeHtml(node.value ?? [node.number, node.unit].filter(Boolean).join(" ")), chemicalFormula: node => escapeHtml(node.value ?? ""),
    // Source for other formats, such as LaTeX, is not for a website.
    raw: node => (node.lang === "html" ? node.value ?? "" : ""),
    inlineExpression: node => inner(node) || escapeHtml(node.value ?? ""),
    anywidget: node => component("componentAnywidget", node, { settings: widgetSettings({ ...node, esm: link(node.esm, { file: true }), css: node.css && link(node.css, { file: true }) }), content: "" }),
    // The templates use the id of a component for its parts, so that of the author goes around it.
    blyssComponent: node => (isComponent(node.name) ? labelled(node, component(node.name, node, { id: `${prefix}${node.name}-${++count}` })) : ""),
    blyssContribution: node => {
      const by = node.by === "agent" ? "agent" : "human";
      return `<section${attributes({ class: `contribution contribution-${by}`, id: idOf(node) })}>\n<p class="contribution-meta"><span class="contribution-by">${escapeHtml(labels[by === "agent" ? "contributionAgent" : "contributionHuman"])}</span>${
        node.author ? ` <span class="contribution-author">${escapeHtml(node.author)}</span>` : ""}${node.date ? ` ${timeOf(node.date)}` : ""}</p>\n${inner(node)}</section>\n`;
    },
    blyssRecentPosts: node => labelled(node, recentPosts())
  };
  function numbered(node) {
    const [title, rest] = split(node, "admonitionTitle");
    const kind = node.kind ?? node.type;
    const name = title && /^(?:proof|exercise|solution)$/i.test(textOf(title)) ? "" : title && inner(title);
    const heading = `${escapeHtml(kind.charAt(0).toUpperCase() + kind.slice(1))}${node.enumerator ? ` ${escapeHtml(node.enumerator)}` : ""}`;
    return box(kind, name ? `${heading} (${name})` : heading, rest);
  }
  function render(node) {
    const show = Object.hasOwn(nodes, node.type) ? nodes[node.type] : undefined;
    if (show) return show(node);
    warn(`${location}: this theme does not show "${node.type}" yet${node.children?.length ? "; its text shows without its look" : ""}.`);
    return inner(node);
  }

  // The notes come after the text, since a note can hold references of its own.
  function renderNotes() {
    const items = [];
    for (let index = 0; index < notes.length; index++) {
      const html = inner(notes[index].definition).trimEnd();
      const back = Array.from({ length: notes[index].references }, (_, again) => `<a href="#${prefix}fnref:${index + 1}${again ? `:${again + 1}` : ""}" role="doc-backlink" aria-label="${escapeHtml(labels.backToText)}">↩</a>`).join(" ");
      items.push(`<li id="${prefix}fn:${index + 1}">${html.endsWith("</p>") ? `${html.slice(0, -4)} ${back}</p>` : `${html} ${back}`}</li>`);
    }
    return items.length ? `<section class="footnotes" role="doc-endnotes" aria-label="${escapeHtml(labels.footnotes)}">\n<ol>\n${items.join("\n")}\n</ol>\n</section>\n` : "";
  }
  function renderSources() {
    if (!sources.length) return "";
    // Where {bibliography} stands, the author has written the heading.
    const id = isPlaced ? undefined : claim("references");
    if (id) headings.push({ depth: 2, id, html: escapeHtml(labels.references), text: labels.references, backMatter: true });
    return `<section${attributes({ class: "references", role: "doc-bibliography", "aria-label": labels.references })}>\n${id ? `<h3 id="${id}">${escapeHtml(labels.references)}</h3>\n` : ""}<ol>\n${
      sources.map(label => `<li id="${prefix}cite-${escapeHtml(encodeURIComponent(label))}">${cited[label].html ?? escapeHtml(label)}</li>`).join("\n")}\n</ol>\n</section>\n`;
  }

  return {
    render, headings, sources,
    // The text of the page, with its sources and its notes below it.
    page() {
      page.footnotes = new Map();
      const collect = node => {
        if (node.type === "footnoteDefinition") page.footnotes.set(node.identifier, node);
        if (!node.implicit && !["crossReference", "cite", "footnoteReference", "footnoteDefinition", "captionNumber"].includes(node.type) && nameOf(node)) named.add(nameOf(node));
        node.children?.forEach(collect);
      };
      collect(page.content.mdast);
      const body = render(page.content.mdast);
      // A note can cite a source, so the notes are rendered before the list of the sources.
      const endnotes = renderNotes();
      const list = renderSources();
      return isPlaced ? `${body}${endnotes}`.replace(placeOfSources, () => list) : `${body}${list}${endnotes}`;
    }
  };
}
