import { plainOf, urlOfSource } from "./citations.js";

// Describes the sources that a text cites (see citations.js) for its JSON-LD, with the details of the list below it that
// Schema.org has a property for. It has none for the volume of a book, for instance.

// The types of Schema.org for the types of BibTeX and BibLaTeX. Any other, such as misc, tells too little for one of these.
const types = {
  ScholarlyArticle: ["article", "inproceedings", "conference"],
  Book: ["book", "mvbook", "collection", "mvcollection", "proceedings", "mvproceedings", "reference", "mvreference", "booklet"],
  Chapter: ["inbook", "incollection", "inreference", "suppbook", "suppcollection"],
  Thesis: ["thesis", "phdthesis", "mastersthesis"],
  Report: ["report", "techreport"],
  Periodical: ["periodical"],
  Dataset: ["dataset"],
  SoftwareApplication: ["software"],
  WebPage: ["online", "electronic", "www"]
};
const typeOf = new Map(Object.entries(types).flatMap(([type, names]) => names.map(name => [name, type])));
// Only these have the property pagination.
const withPages = ["ScholarlyArticle", "Chapter", "Report"];

const nameOf = (...parts) => parts.map(tokens => plainOf(tokens).trim()).filter(Boolean).join(": ") || undefined;
// A name in braces, which has no given name, not even an empty one, is that of an organisation (see nameOf in bibtex.js).
const isOrganization = ({ given }) => given === undefined;
const agentOf = name => ({ "@type": isOrganization(name) ? "Organization" : "Person", name: [name.given, name.family, name.suffix].filter(Boolean).join(" ") });
const listOf = names => (names.length ? names.map(agentOf) : undefined);
const withValues = fields => Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));

// The journal that holds an article, within which its volume and its issue are parts of their own.
function journalOf({ journal, volume, number }) {
  let whole = { "@type": "Periodical", name: nameOf(journal) };
  if (volume) whole = { "@type": "PublicationVolume", volumeNumber: volume, isPartOf: whole };
  if (number) whole = { "@type": "PublicationIssue", issueNumber: number, isPartOf: whole };
  return whole;
}

export function describeSource(source) {
  const inJournal = source.journal.length > 0;
  const inBook = !inJournal && source.book.length > 0;
  // In BibTeX, an inbook without a booktitle has the title of the book, of which it cites some pages.
  const type = source.type === "inbook" && !inJournal && !inBook ? "Book" : typeOf.get(source.type) ?? "CreativeWork";
  // The editors, the edition and the publisher are those of the whole. Schema.org knows only people as editors.
  const ofWhole = isBook => ({
    editor: listOf(source.editors.names.filter(name => !isOrganization(name))),
    bookEdition: isBook ? source.edition : undefined,
    publisher: source.hasPublisher ? { "@type": "Organization", name: nameOf(source.publisher) } : undefined
  });
  return withValues({
    "@type": type,
    // A DOI identifies one source (see indexSources), not also a chapter of it. Its upper and lower case mean the same.
    "@id": source.ownsDoi ? urlOfSource({ doi: source.doi.toLowerCase() }) : undefined,
    name: nameOf(source.title, source.subtitle),
    url: urlOfSource(source),
    author: listOf(source.authors.names),
    // Anything but a year, such as "in press", is no date.
    datePublished: /^\d{4}$/.test(source.year ?? "") ? source.year : undefined,
    ...(inJournal || inBook ? {} : ofWhole(type === "Book")),
    reportNumber: type === "Report" ? source.number : undefined,
    pagination: withPages.includes(type) ? source.pages : undefined,
    isPartOf: inJournal ? journalOf(source)
      : inBook ? withValues({ "@type": "Book", name: nameOf(source.book, source.bookSubtitle), ...ofWhole(true) }) : undefined
  });
}
