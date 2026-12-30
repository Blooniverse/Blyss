function absoluteUrl(baseUrl, pathname = "/") {
  return new URL(pathname.replace(/^\//, ""), `${baseUrl.replace(/\/$/, "")}/`).href;
}

// The contributors of a page, once each: the authors of its contributions (see directives.js). A human without a name
// is the publisher of the website; an agent is software, named as its contribution names it or by its kind.
function contributorsOf(contributions, publisherId) {
  const contributors = new Map();
  for (const { by, author, word } of contributions) {
    const contributor = by === "agent" ? { "@type": "SoftwareApplication", name: author || word }
      : author ? { "@type": "Person", name: author } : { "@id": publisherId };
    contributors.set(JSON.stringify(contributor), contributor);
  }
  return [...contributors.values()];
}

const oneOrMany = values => (values.length > 1 ? values : values[0]);
const distinct = values => [...new Map(values.map(value => [JSON.stringify(value), value])).values()];

// Unites two descriptions of the same node. Each can name other accounts and affiliations of a person, so those of both
// count; of any other field, the later one does.
export function uniteNodes(earlier = {}, later) {
  const united = { ...earlier, ...later };
  for (const field of ["sameAs", "affiliation"]) {
    if (earlier[field] && later[field]) united[field] = oneOrMany(distinct([earlier[field], later[field]].flat()));
  }
  return united;
}

// Describes people and their affiliations (see people.js) as nodes of a graph. What an ORCID or an id identifies gets a
// node of its own in nodes, which the graph names by its @id: an id of blyss.config.js counts for the whole website, one
// of a text only for its page. Two people can share a name, so a name alone gives none. It is the publisher if it is
// the publisher's name.
function describePeople({ publisher, people }, { publisherId, siteUrl, canonicalUrl }) {
  const nodes = new Map();
  const isPerson = publisher.type === "Person";
  // A publisher who is a person can be an author of blyss.config.js as well, by the same name.
  const publishing = isPerson ? [...people?.authors.values() ?? []].find(({ name }) => name === publisher.name) : undefined;
  // A field without a value would take that of another page away once their graphs are united (see renderGraph).
  const add = fields => {
    const node = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
    if (!node["@id"]) return node;
    nodes.set(node["@id"], uniteNodes(nodes.get(node["@id"]), node));
    return { "@id": node["@id"] };
  };
  const idOf = (kind, { id, ofSite }) => id && `${ofSite ? siteUrl : canonicalUrl}#${kind}-${encodeURIComponent(id)}`;
  const isPublisher = entry => entry === publishing || (entry.name === publisher.name && Object.keys(entry).length === 1);
  const affiliationOf = ({ affiliations = [] }) => oneOrMany(affiliations.map(place => (!isPerson && isPublisher(place) ? { "@id": publisherId }
    : add({ "@type": "Organization", "@id": idOf("organization", place), name: place.name, url: place.url }))));
  const personOf = person => (isPublisher(person) ? { "@id": publisherId } : add({
    "@type": "Person", "@id": person.orcid ?? idOf("person", person), name: person.name, url: person.url,
    sameAs: person.github, affiliation: affiliationOf(person)
  }));
  const ofPublisher = publishing && {
    sameAs: oneOrMany([publishing.orcid, publishing.url === publisher.url ? undefined : publishing.url, publishing.github].filter(Boolean)),
    affiliation: affiliationOf(publishing)
  };
  return { nodes, personOf, ofPublisher };
}

const typeOf = record => record.metadata.type || { post: "BlogPosting", book: "TechArticle", list: "CollectionPage" }[record.type] || "WebPage";

// trail names the pages from the top of a page's part of the website to the page itself: for a doc, the start pages
// of its book and of its sections (see book.js); for a post or a list, the lists above it, from the archive or the
// tags (see lists.js). A BreadcrumbList follows a trail of two pages or more. A doc is part of the start page above
// it, up to the start page of its book, which is part of the website; a post is only listed in the archive, so it
// and every other page are part of the website.
// translations are the pages that translate the page (see translations.js). Which text is the original is unknown, so
// each page names the others as its workTranslation, by their @id: their nodes are in the graphs of their languages.
export function createJsonLd({ site, record, contributions = [], trail = [], translations = [] }) {
  const siteUrl = absoluteUrl(site.baseUrl, "/");
  const canonicalUrl = absoluteUrl(site.baseUrl, record.url);
  const publisherId = `${siteUrl}#publisher`;
  const websiteId = `${siteUrl}#website`;
  const pageId = `${canonicalUrl}#webpage`;
  const urlOf = item => absoluteUrl(site.baseUrl, item.url);
  const nameOf = item => item.metadata.title || site.name;
  const above = record.type === "book" ? trail.slice(0, -1) : [];
  // What the page at a depth below the start page of the book is part of; the start page itself is part of the website.
  const partOf = depth => ({ "@id": depth ? `${urlOf(above[depth - 1])}#webpage` : websiteId });

  const { nodes, personOf, ofPublisher } = describePeople(site, { publisherId, siteUrl, canonicalUrl });
  const graph = [
    {
      "@type": site.publisher.type,
      "@id": publisherId,
      name: site.publisher.name,
      url: site.publisher.url,
      ...ofPublisher
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: siteUrl,
      name: site.name,
      inLanguage: Object.values(site.languages).map(({ locale }) => locale),
      publisher: { "@id": publisherId },
      license: site.license
    },
    {
      "@type": typeOf(record),
      "@id": pageId,
      url: canonicalUrl,
      name: nameOf(record),
      description: record.metadata.description || record.languageConfig.description,
      inLanguage: record.languageConfig.locale,
      isPartOf: partOf(above.length),
      publisher: { "@id": publisherId }
    },
    ...above.map((item, depth) => ({
      "@type": typeOf(item),
      "@id": `${urlOf(item)}#webpage`,
      url: urlOf(item),
      name: nameOf(item),
      isPartOf: partOf(depth)
    }))
  ];
  if (trail.length > 1) {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${canonicalUrl}#breadcrumb`,
      itemListElement: trail.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: nameOf(item), item: urlOf(item) }))
    });
  }

  const page = graph[2];
  if (translations.length) page.workTranslation = translations.map(item => ({ "@id": `${urlOf(item)}#webpage` }));
  // A list is a CollectionPage whose main entity is the list of the pages that it shows, each by its URL, as in a
  // BreadcrumbList: the nodes of those pages are in their own graphs.
  if (record.itemList?.items.length) {
    const { order, start, items } = record.itemList;
    page.mainEntity = { "@id": `${canonicalUrl}#itemlist` };
    graph.push({
      "@type": "ItemList",
      "@id": `${canonicalUrl}#itemlist`,
      itemListOrder: `https://schema.org/ItemListOrder${order}`,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem", position: start + index + 1, name: item.name, item: urlOf(item)
      }))
    });
  }
  // Posts and docs are articles: they have a headline and an author, and they are the main entity of their
  // page. The author is the publisher of the website, unless the text names its own authors. A page that is no article
  // has an author only if it names one.
  const authors = distinct((record.authors ?? []).map(personOf));
  if (authors.length) page.author = oneOrMany(authors);
  if (record.type === "post" || record.type === "book") {
    page.headline = page.name;
    page.author ??= { "@id": publisherId };
    if (record.tags?.length) page.keywords = record.tags.map(tag => tag.name);
    page.mainEntityOfPage = { "@id": pageId };
  }
  if (record.metadata.date) page.datePublished = record.metadata.date;
  if (record.metadata.dateModified) page.dateModified = record.metadata.dateModified;
  if (record.license) page.license = record.license;
  if (record.image) page.image = absoluteUrl(site.baseUrl, record.image);
  if (contributions.length) page.contributor = contributorsOf(contributions, publisherId);
  graph.push(...nodes.values());

  return { "@context": "https://schema.org", "@graph": graph };
}

// Unicode escapes keep "</script>" and "<!--" in values from ending or altering the script element.
export function renderJsonLd(data) {
  const json = JSON.stringify(data, null, 2)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026");
  return `<script type="application/ld+json">\n${json}\n</script>`;
}
