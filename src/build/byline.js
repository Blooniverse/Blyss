// The names of the authors of a text. One whom the text describes twice, by the same ORCID, counts once; two authors can
// share a name.
export const authorNamesOf = ({ authors = [] }) => authors
  .filter(({ orcid }, index) => !orcid || authors.findIndex(author => author.orcid === orcid) === index).map(({ name }) => name);

// The names of the authors of a text, as its language lists them, such as "Ada and Grace", or an empty text.
export const authorsOf = record => (record.authors?.length
  ? new Intl.ListFormat(record.languageConfig.locale, { type: "conjunction" }).format(authorNamesOf(record)) : "");

// The date of a record, and that of its change after it, as in "2026-11-10 (updated 2026-11-12)"; a record with only the
// date of a change shows it on its own, as in "Updated 2026-11-12". text and time write the words and a date in the
// format of the output, such as HTML.
export function datesOf(record, { text, time = text }) {
  const { date, dateModified } = record.metadata;
  const { labels: { updated }, locale } = record.languageConfig;
  if (!dateModified || dateModified === date) return date ? time(date) : "";
  if (!date) return `${text(updated.charAt(0).toLocaleUpperCase(locale) + updated.slice(1))} ${time(dateModified)}`;
  return `${time(date)} (${text(updated)} ${time(dateModified)})`;
}
