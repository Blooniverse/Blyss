import { BlyssError } from "../errors.js";
import { itemsIn } from "./front-matter.js";
import { isEmpty } from "./people.js";
import { isWebAddress, refuse } from "./settings.js";

// The statements that a website adds to its JSON-LD, with terms of Schema.org or of vocabularies of its own, whose prefixes
// site.vocabularies declares: those of site.statements describe nodes of the website, and those of the field statements
// the text that has it.

const quoted = value => JSON.stringify(value);
const isObject = value => typeof value === "object" && value !== null && !Array.isArray(value);
const name = String.raw`[\p{L}_][\p{L}\p{N}_.-]*`;
const prefixPattern = new RegExp(`^${name}$`, "u");
const termPattern = new RegExp(`^(?:(${name}):)?${name}$`, "u");
// In the context of Schema.org, these two are other names of @id and @type.
const aliases = ["id", "type"];
const keywords = ["@id", "@type", "@value", "@language", "@list", "@set"];

// What site.provenance describes contributions with (see json-ld.js), PROV-O, and the types of its dates. AI agents need
// PROV-O also without it.
const ofProvenance = { prov: "http://www.w3.org/ns/prov#", xsd: "http://www.w3.org/2001/XMLSchema#" };

// The prefixes of site.vocabularies, each with the URL that its terms start with, and those that site.provenance needs.
export function vocabulariesOf({ vocabularies = {}, provenance = false }) {
  if (typeof provenance !== "boolean") throw refuse("site.provenance", provenance, "true or false");
  if (!isObject(vocabularies)) {
    throw refuse("site.vocabularies", vocabularies, 'an object of prefixes and their URLs, such as { dcterms: "http://purl.org/dc/terms/" }');
  }
  for (const [prefix, url] of Object.entries(vocabularies)) {
    if (!prefixPattern.test(prefix) || aliases.includes(prefix)) {
      throw new BlyssError(`Cannot use site.vocabularies: ${quoted(prefix)} cannot be a prefix.\nWrite a name such as "dcterms", without a colon.`);
    }
    // A term is this URL with a name after it. Without its last character, dcterms:subject would be ".../termssubject".
    if (!isWebAddress(url) || !/[/#]$/.test(url)) {
      throw refuse(`site.vocabularies.${prefix}`, url, 'a URL that ends in "/" or "#", such as "http://purl.org/dc/terms/"');
    }
    if (/^https?:\/\/(?:www\.)?schema\.org\/$/i.test(url)) {
      throw new BlyssError(`Cannot use site.vocabularies.${prefix}: it is Schema.org, whose terms need no prefix.\nRemove it, and write a term as in "about".`);
    }
  }
  if (!provenance) return vocabularies;
  for (const [prefix, url] of Object.entries(ofProvenance)) {
    if (Object.hasOwn(vocabularies, prefix) && vocabularies[prefix] !== url) {
      throw refuse(`site.vocabularies.${prefix}`, vocabularies[prefix], `"${url}" with site.provenance, which uses that prefix`);
    }
  }
  return { ...ofProvenance, ...vocabularies };
}

function assertTerm(term, vocabularies, fail) {
  const [match, prefix] = termPattern.exec(term) ?? [];
  if (match === undefined || aliases.includes(term)) {
    throw fail(`${quoted(term)} is no term.\nWrite a term of Schema.org, as in "about", or one with a prefix, as in "dcterms:subject".`);
  }
  if (prefix !== undefined && !Object.hasOwn(vocabularies, prefix)) throw undeclared(term, prefix, fail);
}

const undeclared = (value, prefix, fail) => fail(`${quoted(value)} has the prefix "${prefix}", which site.vocabularies does not declare.\n` +
  (prefix === "schema" ? 'Write a term of Schema.org without a prefix, as in "Person", or as its URL.'
    : "Add it to site.vocabularies of blyss.config.js, with the URL that its terms start with."));

// The prefixes that the context of Schema.org declares. The pages have that context, but the graphs do not (see
// renderGraph in exports.js), so a value with one of these would mean something else there.
const ofSchema = new RegExp("^(?:bibo|brick|cmns-(?:cls|col|dt|ge|id|loc|q|txt)|csvw|dc|dcam|dcat|dct|dctype|doap|eli|" +
  "fibo-(?:be|fbc|fnd|pay)(?:-[a-z]+)+|foaf|gleif-L1|gs1|hydra|lcc-(?:3166-1|4217|cr|lr)|lrmoo|mo|odrl|og|org|owl|prof|prov|qb|rdf|rdfs|" +
  "sarif|schema|sh|skos|snomed|sosa|ssn|time|unece|vann|vcard|void|wgs|xml|xsd)$");

// Refuses an @id or a type whose prefix the website does not declare, such as foaf:Document, but no other URI, such as
// urn:isbn:… or mailto:….
function assertPrefix(value, vocabularies, fail) {
  const [, prefix] = /^([^:]+):(?!\/\/)/.exec(value) ?? [];
  if (prefix === undefined || Object.hasOwn(vocabularies, prefix)) return;
  if (termPattern.test(value) || ofSchema.test(prefix)) throw undeclared(value, prefix, fail);
}

// An @id with its URL in place of a prefix, so that ex:publisher and the URL that it stands for are the same node.
function expandId(id, vocabularies) {
  const [, prefix, rest] = /^([^:]+):(?!\/\/)(.*)$/.exec(id) ?? [];
  return prefix !== undefined && Object.hasOwn(vocabularies, prefix) ? vocabularies[prefix] + rest : id;
}

// The nodes of site.statements, in JSON-LD. An @id that starts with # is one of the website, such as #publisher.
export function siteStatementsOf({ statements = [], baseUrl }, vocabularies) {
  const fail = problem => new BlyssError(`Cannot use site.statements: ${problem}`);
  if (!Array.isArray(statements) || !statements.every(isObject)) {
    throw fail('they must be a list of nodes, such as [{ "@id": "#publisher", sameAs: "https://example.com/about" }].');
  }
  const siteUrl = new URL(`${baseUrl.replace(/\/$/, "")}/`).href;
  function read(value) {
    if (Array.isArray(value)) return value.map(read);
    if (["string", "boolean"].includes(typeof value) || Number.isFinite(value)) return value;
    if (!isObject(value)) throw fail(`${quoted(value) ?? String(value)} is no value.\nWrite a text, a number, true, false, a node or a list of these.`);
    return Object.fromEntries(Object.entries(value).map(([term, item]) => {
      if (term === "@id") {
        if (typeof item !== "string" || !(/^#./.test(item) || URL.canParse(expandId(item, vocabularies)))) {
          throw fail(`the @id ${quoted(item)} must be a URL, or start with # for a node of the website, as in "#publisher".`);
        }
        assertPrefix(item, vocabularies, fail);
        return [term, item.startsWith("#") ? siteUrl + item : expandId(item, vocabularies)];
      }
      if (term === "@type") {
        for (const type of [item].flat()) {
          if (typeof type !== "string") throw fail(`the @type ${quoted(type)} is no text.\nWrite a type, as in "Organization".`);
          if (type.includes(":")) assertPrefix(type, vocabularies, fail);
          else assertTerm(type, vocabularies, fail);
        }
        // The type of a text in HTML is the only term of Schema.org's context that is not one of Schema.org itself.
        return [term, item === "HTML" ? "http://www.w3.org/1999/02/22-rdf-syntax-ns#HTML" : item];
      }
      if (!keywords.includes(term)) assertTerm(term, vocabularies, fail);
      return [term, read(item)];
    }));
  }
  const nodes = statements.map(read);
  const ids = new Set();
  for (const { "@id": id } of nodes) {
    if (id === undefined) throw fail('one of its nodes has no @id.\nName what it describes, as in "@id": "#publisher".');
    if (ids.has(id)) throw fail(`two of its nodes have the @id ${quoted(id)}.\nUnite them.`);
    ids.add(id);
  }
  // Without a home page, no page has these terms, only the graph of its language.
  contextOf(vocabularies, nodes);
  return nodes;
}

// Refuses a type, or one of a list, with a prefix that the website does not declare. where starts the message.
export function assertType(type, vocabularies, where) {
  for (const value of [type].flat()) {
    if (typeof value === "string") assertPrefix(value, vocabularies, problem => new BlyssError(`${where}: its type ${problem}`));
  }
}

// The fields of the JSON-LD that the field statements of a text gives it: a web address names another node, and
// anything else is a text, also one that starts with an address.
export function statementsOf(file, { metadata, written }, vocabularies) {
  const { statements } = metadata;
  if (isEmpty(statements)) return undefined;
  const fail = problem => new BlyssError(`Cannot build ${file}: ${problem}`);
  if (!isObject(statements)) {
    throw fail('its statements must be a group of fields.\nWrite each on a line of its own below "statements:", as in "  about: https://example.com/topic".');
  }
  const fields = {};
  for (const [term, value] of Object.entries(statements)) {
    assertTerm(term, vocabularies, problem => fail(`in its statements, ${problem}`));
    const source = written.statements[term];
    const items = [(typeof source === "string" && itemsIn(source)) || value].flat().filter(item => !isEmpty(item));
    if (items.some(item => typeof item !== "string")) {
      throw fail(`in its statements, ${quoted(term)} holds a group of fields.\nWrite a web address, a text or a list of these.`);
    }
    const values = items.map(item => (isWebAddress(item) && !/\s/.test(item) ? { "@id": item } : item));
    if (values.length) fields[term] = values.length > 1 ? values : values[0];
  }
  return fields;
}

// Refuses statements about a node that set what Blyss tells of it. where names the setting or the field that holds them.
export function assertAdds(node, statements, where) {
  const taken = Object.keys(statements).find(term => term !== "@id" && node[term] !== undefined);
  if (taken !== undefined) {
    throw new BlyssError(`${where}: Blyss already writes ${quoted(taken)} of ${node["@id"]}.\nRemove that statement: statements only add to the JSON-LD.`);
  }
}

// The nodes that statements describe, also within one another. An @id alone only names a node.
const describedIn = value => (Array.isArray(value) ? value.flatMap(describedIn) : !isObject(value) ? []
  : [...(value["@id"] !== undefined && Object.keys(value).length > 1 ? [value] : []), ...Object.values(value).flatMap(describedIn)]);

// Refuses the statements of the website that set what a graph tells of its nodes, before they are added to it.
export function assertSiteAdds(graph, statements) {
  for (const described of describedIn(statements)) {
    const node = graph.find(({ "@id": id }) => id === described["@id"]);
    if (node) assertAdds(node, described, "Cannot use site.statements");
  }
}

// The context of the JSON-LD, with the prefix of PROV-O if the graph names an AI agent. A prefix that is also a term of
// the graph would change what that term means.
export function contextOf(declared, graph) {
  const { prov } = ofProvenance;
  const hasAgent = graph.some(({ "@type": type }) => Array.isArray(type) && type.includes("prov:SoftwareAgent"));
  if (hasAgent && Object.hasOwn(declared, "prov") && declared.prov !== prov) {
    throw refuse("site.vocabularies.prov", declared.prov, `"${prov}", as the JSON-LD of AI agents uses that prefix`);
  }
  const vocabularies = hasAgent ? { prov, ...declared } : declared;
  if (!Object.keys(vocabularies).length) return "https://schema.org";
  const check = value => {
    if (Array.isArray(value)) return value.forEach(check);
    if (!isObject(value)) return undefined;
    for (const [term, item] of Object.entries(value)) {
      const taken = [term, ...(term === "@type" ? [item].flat() : [])].find(used => Object.hasOwn(vocabularies, used));
      if (taken) {
        throw new BlyssError(`Cannot use site.vocabularies.${taken}: the JSON-LD has a term of Schema.org with that name.\nChoose another prefix.`);
      }
      check(item);
    }
  };
  check(graph);
  return ["https://schema.org", vocabularies];
}
