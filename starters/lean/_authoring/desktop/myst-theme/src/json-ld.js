import { encodePath } from "./html.js";
import { contentTypeOf } from "./lists.js";

// JSON-LD of a page: one @graph with the publisher, the website, the page and, for a post or a doc, its article, as in
// Blyss. People with an ORCID and tags are nodes of their own, which the texts of a website share.
const oneOrMany = values => (values.length > 1 ? values : values[0]);
const orcidOf = value => (value ? `https://orcid.org/${String(value).replace(/^https?:\/\/orcid\.org\//, "")}` : undefined);
const githubOf = value => (value ? (/^https?:/.test(value) ? value : `https://github.com/${value}`) : undefined);

export function createJsonLd(site, page, { trail = [], translations = [], tags = [], items, sources = [] } = {}) {
  const urlOf = url => encodeURI(`${site.origin}${site.basePath}${url}`);
  const siteUrl = urlOf("/");
  const url = urlOf(page.url);
  const publisher = { "@id": `${siteUrl}#publisher` };
  const website = { "@id": `${siteUrl}#website` };
  const pageId = item => `${urlOf(item.url)}#webpage`;
  const article = contentTypeOf(page);
  const textId = item => (contentTypeOf(item) ? `${urlOf(item.url)}#article` : pageId(item));
  const nodes = new Map();
  const add = node => {
    nodes.set(node["@id"], node);
    return { "@id": node["@id"] };
  };
  const publisherName = site.options.publisher ?? site.title;

  const placeOf = reference => {
    const place = page.affiliations?.find(({ id }) => id === reference) ?? { name: String(reference) };
    const ror = place.ror && `https://ror.org/${String(place.ror).replace(/^https?:\/\/ror\.org\//, "")}`;
    const node = { "@type": "Organization", "@id": ror || undefined, name: place.name ?? place.institution ?? place.id, url: place.url };
    return ror ? add(node) : node;
  };
  const authorOf = author => {
    if (author.name === publisherName) return publisher;
    const id = orcidOf(author.orcid);
    const affiliation = oneOrMany((author.affiliations ?? []).map(placeOf));
    const node = { "@type": "Person", "@id": id, name: author.name, url: author.url, sameAs: githubOf(author.github), affiliation };
    return id ? add(node) : node;
  };

  const described = { url, name: page.title, description: page.description ?? site.description, inLanguage: page.language, publisher };
  const shown = { "@type": items ? "CollectionPage" : "WebPage", "@id": pageId(page), ...described, isPartOf: website };
  const graph = [
    { "@type": site.options.publisher_type ?? "Organization", "@id": publisher["@id"], name: publisherName, url: siteUrl },
    { "@type": "WebSite", "@id": website["@id"], url: siteUrl, name: site.title, description: site.description, inLanguage: oneOrMany(site.allLanguages), publisher },
    shown
  ];
  let text = shown;
  if (article) {
    text = { "@type": article, "@id": textId(page), ...described, headline: page.title, author: oneOrMany(page.authors.map(authorOf)) ?? publisher, mainEntityOfPage: { "@id": pageId(page) } };
    shown.mainEntity = { "@id": text["@id"] };
    graph.push(text);
  }
  text.alternativeHeadline = page.subtitle;
  text.datePublished = page.date;
  text.dateModified = page.dateModified;
  text.license = page.license?.url;
  // Myst leaves the path of an image as it is if there is none.
  if (/^(?:\/|https?:)/.test(page.thumbnail ?? "")) text.image = page.thumbnail.startsWith("/") ? `${site.origin}${site.basePath}${encodePath(page.thumbnail)}` : page.thumbnail;
  if (translations.length) text.workTranslation = translations.map(item => ({ "@id": textId(item) }));
  if (tags.length) text.keywords = tags.map(tag => add({ "@type": "DefinedTerm", "@id": `${urlOf(tag.url)}#term`, name: tag.name, url: urlOf(tag.url) }));
  if (sources.length) text.citation = sources.map(source => ({ "@type": "CreativeWork", url: source.url, name: source.name }));
  if (trail.length > 1) graph.push({
    "@type": "BreadcrumbList", "@id": `${url}#breadcrumb`,
    itemListElement: trail.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.title, item: item.url && urlOf(item.url) }))
  });
  if (items?.list.length) {
    shown.mainEntity = { "@id": `${url}#itemlist` };
    graph.push({
      "@type": "ItemList", "@id": `${url}#itemlist`, itemListOrder: `https://schema.org/ItemListOrder${items.order}`,
      itemListElement: items.list.map((item, index) => ({ "@type": "ListItem", position: items.start + index + 1, name: item.name ?? item.title, item: urlOf(item.url) }))
    });
  }
  return { "@context": "https://schema.org", "@graph": [...graph, ...nodes.values()] };
}

// Unicode escapes keep "</script>" in a value from ending the element.
export const renderJsonLd = data => `<script type="application/ld+json">\n${JSON.stringify(data, null, 2).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e").replaceAll("&", "\\u0026")}\n</script>`;
