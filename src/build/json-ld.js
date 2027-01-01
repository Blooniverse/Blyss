import { describeSource } from "./source-nodes.js";
import { assertAdds, assertSiteAdds, contextOf } from "./statements.js";

function absoluteUrl(baseUrl, pathname = "/") {
  return new URL(pathname.replace(/^\//, ""), `${baseUrl.replace(/\/$/, "")}/`).href;
}

// xsd:dateTime needs the seconds, which a date may lack.
const dateTimeOf = date => date.replace(/(T\d{2}:\d{2})(?!:)/, "$1:00");

// The authors of the contributions of a page (see directives.js), once each: the humans, and those to whom PROV-O
// attributes the text. These are the AI agents, for which Schema.org has no property, and with site.provenance the
// humans too. A human without a name is the publisher of the website, and an agent without one is named by its kind.
// With site.provenance, each contribution is also a part of the text with its author, and a human has an @id for it: the
// same name is the same human within the page.
function attribute(contributions, { provenance, publisherId, canonicalUrl, addNode, agentOf }) {
  const humans = [];
  const attributed = [];
  const parts = contributions.map(({ by, author, word, date, label }, index) => {
    const isAgent = by === "agent";
    const reference = isAgent ? agentOf({ name: author || word }) : !author ? { "@id": publisherId }
      : addNode({ "@type": "Person", "@id": provenance ? `${canonicalUrl}#human-${encodeURIComponent(author)}` : undefined, name: author });
    if (!isAgent) humans.push(reference);
    if (isAgent || provenance) attributed.push(reference);
    return provenance && addNode({
      "@type": "CreativeWork",
      // Not its label, which could be the name of another node, such as article.
      "@id": `${canonicalUrl}#contribution-${index + 1}`,
      url: label === undefined ? undefined : `${canonicalUrl}#${encodeURIComponent(label)}`,
      dateCreated: date,
      // Only a date with its time tells when.
      "prov:generatedAtTime": date?.includes("T") ? { "@value": dateTimeOf(date), "@type": "xsd:dateTime" } : undefined,
      "prov:wasAttributedTo": reference
    });
  });
  return { humans: distinct(humans), attributed, parts: provenance ? parts : [] };
}

// The sections of a text, one for each ## heading and, as parts of it, one for each ### heading below it, as in the table
// of contents. Each links its heading and names its place, as the lists of a graph have no order.
function describeSections(headings, { canonicalUrl, addNode }) {
  const sections = [];
  for (const { depth, id, name } of headings.filter(heading => heading.depth === 2 || heading.depth === 3)) {
    const siblings = depth === 3 && sections.length ? sections.at(-1).parts : sections;
    siblings.push({ id, name, parts: [] });
  }
  const describe = ({ id, name, parts }, index) => addNode({
    "@type": "WebPageElement",
    // Not the id alone, which could be that of another node, such as article.
    "@id": `${canonicalUrl}#section-${encodeURIComponent(id)}`,
    url: `${canonicalUrl}#${encodeURIComponent(id)}`,
    name,
    position: index + 1,
    hasPart: parts.length ? parts.map(describe) : undefined
  });
  return sections.map(describe);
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
  const publishing = isPerson ? [...people?.authors.values() ?? []].find(({ name, by }) => name === publisher.name && !by) : undefined;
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
  const organizationOf = ({ by, ...organization }) => (!isPerson && isPublisher(organization) ? { "@id": publisherId } : add({
    "@type": "Organization", "@id": idOf("organization", organization), name: organization.name, url: organization.url, sameAs: organization.github
  }));
  const personOf = person => (person.by === "organization" ? organizationOf(person) : isPublisher(person) ? { "@id": publisherId } : add({
    "@type": "Person", "@id": person.orcid ?? idOf("person", person), name: person.name, url: person.url,
    sameAs: person.github, affiliation: affiliationOf(person)
  }));
  // Without an id, an agent goes by its name within the page. The two differ in their kind, as the id of one agent can be
  // the name of another.
  const agentOf = agent => add({
    "@type": ["SoftwareApplication", "prov:SoftwareAgent"], "@id": idOf("software", agent) ?? idOf("agent", { id: agent.name }),
    name: agent.name, url: agent.url, sameAs: agent.github
  });
  const ofPublisher = publishing && {
    sameAs: oneOrMany([publishing.orcid, publishing.url === publisher.url ? undefined : publishing.url, publishing.github].filter(Boolean)),
    affiliation: affiliationOf(publishing)
  };
  return { nodes, addNode: add, personOf, agentOf, ofPublisher };
}

// Posts and docs are articles: each is a node of its own, apart from the page that shows it. Any other page is one node.
const articleTypes = { post: "BlogPosting", book: "TechArticle" };
const isArticle = record => Object.hasOwn(articleTypes, record.type);
// The type that a post or a doc gives itself is that of its page if it is a type of page, such as FAQPage, or else that
// of the article. Of several types, each goes where it belongs.
const isPageType = type => /Page$/.test(type);
const typesOf = ({ metadata }) => [metadata.type || []].flat();
const articleTypeOf = record => oneOrMany(typesOf(record).filter(type => !isPageType(type))) ?? articleTypes[record.type];
function pageTypeOf(record) {
  const types = typesOf(record).filter(type => !isArticle(record) || isPageType(type));
  return oneOrMany(types) ?? (record.type === "list" ? "CollectionPage" : "WebPage");
}

// trail names the pages from the top of a page's part of the website to the page itself: for a doc, the start pages
// of its book and of its sections (see book.js); for a post or a list, the lists above it, from the archive or the
// tags (see lists.js). A BreadcrumbList follows a trail of two pages or more. A doc is part of the start page above
// it, up to the start page of its book, which is part of the website; a post is only listed in the archive, so it
// and every other page are part of the website.
// translations are the pages that translate the page (see translations.js). Which text is the original is unknown, so
// each names the others as its workTranslation, by their @id: their nodes are in the graphs of their languages.
// sections are the headings of the text with their ids (see render.js).
// statements are the nodes of site.statements, which only a home page gets, and file is the one of the page, for errors.
export function createJsonLd({ site, record, file, contributions = [], sections = [], sources = [], trail = [], translations = [], statements = [] }) {
  const siteUrl = absoluteUrl(site.baseUrl, "/");
  const canonicalUrl = absoluteUrl(site.baseUrl, record.url);
  const publisherId = `${siteUrl}#publisher`;
  const websiteId = `${siteUrl}#website`;
  const urlOf = item => absoluteUrl(site.baseUrl, item.url);
  const pageIdOf = item => `${urlOf(item)}#webpage`;
  // The node of what a page says: its article, or the page itself.
  const textIdOf = item => (isArticle(item) ? `${urlOf(item)}#article` : pageIdOf(item));
  const nameOf = item => item.metadata.title || site.name;
  const above = record.type === "book" ? trail.slice(0, -1) : [];
  // What the page at a depth below the start page of the book is part of; the start page itself is part of the website.
  const partOf = depth => ({ "@id": depth ? pageIdOf(above[depth - 1]) : websiteId });

  const { nodes, addNode, personOf, agentOf, ofPublisher } = describePeople(site, { publisherId, siteUrl, canonicalUrl });
  const described = {
    url: canonicalUrl,
    name: nameOf(record),
    description: record.metadata.description || record.languageConfig.description,
    inLanguage: record.languageConfig.locale,
    publisher: { "@id": publisherId }
  };
  const page = { "@type": pageTypeOf(record), "@id": pageIdOf(record), ...described, isPartOf: partOf(above.length) };
  const article = isArticle(record) ? { "@type": articleTypeOf(record), "@id": textIdOf(record), ...described } : undefined;
  if (article) {
    page.mainEntity = { "@id": article["@id"] };
    article.mainEntityOfPage = { "@id": page["@id"] };
  }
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
    page,
    ...(article ? [article] : []),
    ...above.map((item, depth) => ({
      "@type": pageTypeOf(item),
      "@id": pageIdOf(item),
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
  // What belongs to the text. The author of an article is the publisher of the website, unless the text names its own
  // authors. A page that is no article has an author only if it names one. An AI agent is none for Schema.org, which
  // expects a person or an organisation: PROV-O attributes the text to it.
  const text = article ?? page;
  if (translations.length) text.workTranslation = translations.map(item => ({ "@id": textIdOf(item) }));
  const isAgent = ({ by }) => by === "agent";
  const authors = distinct((record.authors ?? []).filter(author => !isAgent(author)).map(personOf));
  const agents = (record.authors ?? []).filter(isAgent).map(agentOf);
  if (authors.length) text.author = oneOrMany(authors);
  if (article) {
    article.headline = article.name;
    article.author ??= { "@id": publisherId };
  }
  if (record.metadata.subtitle) text.alternativeHeadline = record.metadata.subtitle;
  // A tag is a term, which its page explains by what it lists. The texts of a language with the same tag name the same term.
  if (record.tags?.length) {
    text.keywords = record.tags.map(tag => addNode({ "@type": "DefinedTerm", "@id": `${urlOf(tag)}#term`, name: tag.name, url: urlOf(tag) }));
  }
  if (sources.length) text.citation = sources.map(source => addNode(describeSource(source)));
  if (record.metadata.date) text.datePublished = record.metadata.date;
  if (record.metadata.dateModified) text.dateModified = record.metadata.dateModified;
  if (record.license) text.license = record.license;
  if (record.image) text.image = absoluteUrl(site.baseUrl, record.image);
  // An agent of the authors can also write a contribution, which names it by its name or its id.
  const known = ({ name }) => ["name", "id"].map(field => record.authors?.find(author => isAgent(author) && author[field] === name)).find(Boolean);
  const { humans, attributed, parts } = attribute(contributions, { provenance: site.provenance, publisherId, canonicalUrl, addNode,
    agentOf: agent => agentOf(known(agent) ?? agent) });
  if (humans.length) text.contributor = humans;
  if (agents.length || attributed.length) text["prov:wasAttributedTo"] = distinct([...agents, ...attributed]);
  const allParts = [...describeSections(sections, { canonicalUrl, addNode }), ...parts];
  if (allParts.length) text.hasPart = allParts;
  if (record.statements) {
    assertAdds(text, record.statements, `Cannot build ${file}`);
    Object.assign(text, record.statements);
  }
  graph.push(...nodes.values());
  assertSiteAdds(graph, statements);
  for (const added of statements) {
    const node = graph.find(({ "@id": id }) => id === added["@id"]);
    if (node) Object.assign(node, added);
    else graph.push(added);
  }

  return { "@context": contextOf(site.vocabularies ?? {}, graph), "@graph": graph };
}

// Unicode escapes keep "</script>" and "<!--" in values from ending or altering the script element.
export function renderJsonLd(data) {
  const json = JSON.stringify(data, null, 2)
    .replaceAll("<", "\\u003c")
    .replaceAll(">", "\\u003e")
    .replaceAll("&", "\\u0026");
  return `<script type="application/ld+json">\n${json}\n</script>`;
}
