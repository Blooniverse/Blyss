import { escapeHtml, escapeXml } from "./html.js";

// The RSS feed of the posts of a language, the newest 20.
export function renderFeed({ title, description, language, link, self, posts, urlOf }) {
  const items = posts.slice(0, 20).map(post => ["    <item>", `      <title>${escapeXml(post.title)}</title>`, `      <link>${escapeXml(urlOf(post.url))}</link>`,
    `      <guid isPermaLink="true">${escapeXml(urlOf(post.url))}</guid>`,
    // A description of RSS is HTML, but that of a page is text: escaping it twice keeps a literal "<details>".
    post.description && `      <description>${escapeXml(escapeHtml(post.description))}</description>`,
    ...post.authors.map(({ name }) => `      <dc:creator>${escapeXml(name)}</dc:creator>`),
    post.date && `      <pubDate>${new Date(post.date).toUTCString()}</pubDate>`,
    ...post.tags.map(tag => `      <category>${escapeXml(tag.name)}</category>`), "    </item>"].filter(Boolean).join("\n"));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">\n  <channel>\n` +
    [`    <title>${escapeXml(title)}</title>`, `    <link>${escapeXml(link)}</link>`, `    <description>${escapeXml(escapeHtml(description))}</description>`, `    <language>${escapeXml(language)}</language>`,
      `    <atom:link href="${escapeXml(self)}" rel="self" type="application/rss+xml"/>`, ...items].join("\n") + "\n  </channel>\n</rss>\n";
}

export function renderSitemap(pages, urlOf, alternatesOf) {
  const entries = [...pages].sort((left, right) => (left.url < right.url ? -1 : 1)).map(page => {
    const date = page.dateModified ?? page.date;
    return ["  <url>", `    <loc>${escapeXml(urlOf(page.url))}</loc>`, date && `    <lastmod>${escapeXml(date)}</lastmod>`,
      ...alternatesOf(page).map(({ hreflang, url }) => `    <xhtml:link rel="alternate" hreflang="${escapeXml(hreflang)}" href="${escapeXml(urlOf(url))}"/>`), "  </url>"].filter(Boolean).join("\n");
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join("\n")}\n</urlset>\n`;
}
