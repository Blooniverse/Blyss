import { itemsIn } from "./front-matter.js";
import { isWebAddress, listOf } from "./settings.js";

// The authors of a text and their affiliations, with the fields of MyST: a text names each by its name or by the id of
// one that is described elsewhere, or describes it by fields of its own. What Blyss reads, what only MyST uses, which
// the author is warned of, and MyST's other names of fields:
const links = ["bluesky", "mastodon", "linkedin", "threads", "twitter", "youtube", "discourse", "discord", "slack", "facebook", "telegram"];
const otherLinks = { website: "url", x: "twitter", bsky: "bluesky", instagram: "threads" };
const contact = ["email", "phone", "fax"];
const kinds = {
  author: {
    known: ["id", "name", "by", "orcid", "url", "github", "affiliations"],
    ignores: ["userId", "nameParsed", "corresponding", "equal_contributor", "equal-contributor", "deceased", "roles", "role", "collaborations",
      "collaboration", "note", ...contact, ...links],
    aliases: { ref: "id", affiliation: "affiliations", ...otherLinks }
  },
  affiliation: {
    known: ["id", "name", "url"],
    ignores: ["department", "address", "city", "state", "region", "province", "postal_code", "zipcode", "zip_code", "country", "collaboration",
      "isni", "ringgold", "ror", "doi", "github", ...contact, ...links],
    aliases: { ref: "id", institution: "name", ...otherLinks }
  }
};

// Who an author can be.
const writers = ["human", "organization", "agent"];

const isGroup = value => typeof value === "object" && value !== null && !Array.isArray(value);
const quoted = value => JSON.stringify(value);

// Whether a field has no value, also as YAML writes that.
export const isEmpty = value => value === undefined || value === null || ["", "null", "~"].includes(value);

// The affiliations that a value names: a list, a list in square brackets, or a text with semicolons between them.
const affiliationsIn = value => (isEmpty(value) ? [] : typeof value === "string" ? itemsIn(value) ?? value.split(";") : [value].flat())
  .map(item => (typeof item === "string" ? item.trim() : item)).filter(item => item !== "");

// An ORCID as its URL, or undefined for anything else. Its last character is a check digit (ISO 7064, MOD 11-2), so that a
// mistyped one names nobody else.
function orcidUrl(value) {
  const [, id] = /^(?:https?:\/\/(?:www\.)?orcid\.org\/)?(\d{4}-\d{4}-\d{4}-\d{3}[\dX])\/?$/i.exec(value) ?? [];
  if (!id) return undefined;
  const digits = id.toUpperCase().replaceAll("-", "");
  const total = [...digits.slice(0, -1)].reduce((sum, digit) => (sum + Number(digit)) * 2, 0);
  return digits.at(-1) === "0123456789X"[(12 - (total % 11)) % 11] ? `https://orcid.org/${id.toUpperCase()}` : undefined;
}

const githubUrl = value => {
  const [, name] = /^(?:@|https?:\/\/(?:www\.)?github\.com\/)?([a-z\d](?:[a-z\d-]*[a-z\d])?)\/?$/i.exec(value) ?? [];
  return name && `https://github.com/${name}`;
};

// The people of a front matter or, without site, of blyss.config.js, which describes authors and affiliations once for all
// texts: { authors, affiliations }, the authors in their order and the affiliations by id. site holds those of
// blyss.config.js, of which each author has an id. An author is { name, id, by, orcid, url, github, affiliations }, with URLs
// for orcid and github and with by only for an "organization" or an AI "agent", and an affiliation { name, id, url }; ofSite marks those of blyss.config.js, whose ids count for
// the whole website, unlike an id of one text. fail makes the error of a problem, and warn learns of what is ignored.
export function readPeople({ authors, affiliations }, { fail, warn, site }) {
  // The fields of a group by their names in Blyss, each a text, save the affiliations of an author.
  function fieldsOf(kind, group) {
    const { known, ignores, aliases } = kinds[kind];
    const name = [group.name, group.institution, group.id].find(value => typeof value === "string" && value);
    const shown = `its ${kind}${name ? ` ${quoted(name)}` : ""}`;
    const fields = {};
    for (const [written, value] of Object.entries(group)) {
      const field = Object.hasOwn(aliases, written) ? aliases[written] : written;
      if (ignores.includes(field)) {
        warn(`Its ${kind}s have the MyST field "${written}", which Blyss ignores.`);
        continue;
      }
      if (!known.includes(field)) {
        throw fail(`${shown} has the field ${quoted(written)}, which Blyss does not know.\nAn ${kind} can have ${listOf(known, "and")}; ` +
          `put a name with a colon in quotes, as in - "Ada: the first programmer".`);
      }
      if (isEmpty(value)) continue;
      if (field in fields) throw fail(`${shown} has the field "${field}" twice, once as "${written}".\nRemove one of the two.`);
      if (field !== "affiliations") {
        if (typeof value !== "string") throw fail(`${shown} has a "${written}" that is no text.\nWrite the text on the line of the field.`);
        if (!value.trim()) continue;
      }
      fields[field] = field === "affiliations" ? value : value.trim();
    }
    const check = (field, read, requirement) => {
      if (fields[field] === undefined) return;
      const value = read(fields[field]);
      if (!value) throw fail(`${shown} has the ${field} ${quoted(fields[field])}, which must be ${requirement}.`);
      fields[field] = value;
    };
    check("url", value => isWebAddress(value) && value, "a URL such as https://example.com");
    check("orcid", orcidUrl, "an ORCID such as 0000-0002-1825-0097, whose last character checks the others");
    check("github", githubUrl, "the name of an account on Github, such as ada");
    check("by", value => writers.includes(value) && value, `${listOf(writers)}, which tells who writes`);
    if (fields.by === "human") delete fields.by;
    const ofHumans = fields.by && ["orcid", "affiliations"].find(field => fields[field] !== undefined);
    if (ofHumans) throw fail(`${shown} has by: ${fields.by} and the field "${ofHumans}", which only a human can have.\nRemove one of the two.`);
    return fields;
  }

  const refuseValue = (kind, value) => fail(typeof value === "string"
    ? `its ${kind} ${quoted(value)} looks like a group of fields in braces.\nWrite each field on a line of its own, as in "- name: Ada Lovelace".`
    : `each of its ${kind}s is a name or a group of fields, but one of them is neither.`);
  const isName = value => typeof value === "string" && !value.startsWith("{");
  const own = site ? {} : { ofSite: true };

  // What a value stands for: described holds what has an id here, and others what blyss.config.js describes.
  function resolve(kind, value, described, others) {
    if (isName(value)) return described.get(value) ?? others?.get(value) ?? { name: value };
    if (!isGroup(value)) throw refuseValue(kind, value);
    const fields = fieldsOf(kind, value);
    if (fields.name) return fields.id ? { ...fields, ...own } : fields;
    if (!fields.id) throw fail(`one of its ${kind}s has no name.\nGive it a "name".`);
    const found = described.get(fields.id) ?? others?.get(fields.id);
    if (found && Object.keys(fields).length === 1) return found;
    if (found) {
      throw fail(`its ${kind} ${quoted(fields.id)} has further fields but no name.\n` +
        `Leave only the id, to use what describes it elsewhere, or give it a "name" too.`);
    }
    throw fail(`its ${kind} ${quoted(fields.id)} has no name, and no other ${kind} has that id.\n` +
      `Give it a "name", or describe it in site.${kind}s of blyss.config.js.`);
  }

  // Those of values that have an id and a name, by their ids: a text can describe one after it has named it.
  function describedIn(kind, values) {
    const described = new Map();
    for (const value of values.filter(isGroup)) {
      const { id, name, ...fields } = fieldsOf(kind, value);
      if (!id || !name) continue;
      const entry = { id, name, ...fields, ...own };
      if (described.has(id) && JSON.stringify(described.get(id)) !== JSON.stringify(entry)) {
        throw fail(`it describes two ${kind}s with the id ${quoted(id)}.\nGive each an id of its own.`);
      }
      described.set(id, entry);
    }
    return described;
  }

  const people = (isEmpty(authors) ? [] : [authors].flat()).map(value => (typeof value === "string" ? value.trim() : value)).filter(value => value !== "");
  const listed = affiliationsIn(affiliations);
  for (const value of listed) if (!isName(value) && !isGroup(value)) throw refuseValue("affiliation", value);
  const places = describedIn("affiliation", [...listed, ...people.filter(isGroup).flatMap(person => affiliationsIn(isEmpty(person.affiliations) ? person.affiliation : person.affiliations))]);
  // An affiliation of the list without an id goes by its name, or its fields would get lost.
  for (const value of listed.filter(isGroup)) {
    const fields = fieldsOf("affiliation", value);
    if (!fields.id && fields.name && !places.has(fields.name)) places.set(fields.name, fields);
  }
  const persons = describedIn("author", people);
  const read = people.map(value => {
    const person = resolve("author", value, persons, site?.authors);
    // Those of blyss.config.js have their affiliations already.
    if (person.affiliations === undefined || (site && person.ofSite)) return person;
    return { ...person, affiliations: affiliationsIn(person.affiliations).map(place => resolve("affiliation", place, places, site?.affiliations)) };
  });
  return { authors: [...new Map(read.map(person => [JSON.stringify(person), person])).values()], affiliations: places };
}

// The authors and affiliations that blyss.config.js describes in site.authors and site.affiliations, each by its id,
// by which the texts name it.
export function peopleOf({ authors, affiliations }, options) {
  const read = readPeople({ authors, affiliations }, options);
  const without = read.authors.find(({ id }) => !id);
  if (without) {
    throw options.fail(`its author ${quoted(without.name)} has no id, by which a text can name it.\n` +
      `Write it as in { id: "ada", name: "Ada Lovelace" }.`);
  }
  return { authors: new Map(read.authors.map(person => [person.id, person])), affiliations: read.affiliations };
}

// The licences of Creative Commons, by their identifiers of SPDX as MyST reads them, and CC-BY and CC0 without a version.
const creativeCommons = /^CC-(BY(?:-NC)?(?:-SA|-ND)?)-(2\.0|2\.5|3\.0|4\.0)$/;
const publicDomain = { CC0: "zero", "CC0-1.0": "zero", "CC-PDM-1.0": "mark" };

// The URL of a licence, given as that URL or as such an identifier, or undefined for anything else.
export function licenceUrl(value) {
  if (typeof value !== "string") return undefined;
  if (isWebAddress(value)) return value;
  const id = value.toUpperCase() === "CC-BY" ? "CC-BY-4.0" : value.toUpperCase();
  if (Object.hasOwn(publicDomain, id)) return `https://creativecommons.org/publicdomain/${publicDomain[id]}/1.0/`;
  const [, terms, version] = creativeCommons.exec(id) ?? [];
  return terms && `https://creativecommons.org/licenses/${terms.toLowerCase()}/${version}/`;
}
export const licenceRequirement = 'the URL of a licence or an identifier of Creative Commons, such as "CC-BY-4.0", "CC-BY-SA-4.0" or "CC0-1.0"';
