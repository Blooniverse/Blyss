import { readdirSync, readFileSync } from "node:fs";

// The words of the website for each of its languages (see scripts/sync.js), one file each, such as labels/de.json.
const folder = new URL("labels/", import.meta.url);
const copied = Object.fromEntries(readdirSync(folder).filter(file => /^\w[\w-]*\.json$/.test(file))
  .map(file => [file.replace(/\.json$/, "").toLowerCase(), JSON.parse(readFileSync(new URL(file, folder), "utf8"))]));

// What only this theme says, as Blyss has no such words.
const own = {
  en: { builtWith: "Built with", notFound: "Page not found", notFoundText: "This page does not exist.", tabs: "Tabs", showCode: "Show code", showMore: "Show more" },
  de: { builtWith: "Erstellt mit", notFound: "Seite nicht gefunden", notFoundText: "Diese Seite gibt es nicht.", tabs: "Registerkarten", showCode: "Code anzeigen", showMore: "Mehr anzeigen" }
};
const english = { ...copied.en, ...own.en };

// The words of a language, such as "de" or "de-CH". What a language lacks is in English.
export function labelsOf(language) {
  const key = language.toLowerCase();
  const found = [key, key.split("-")[0]].find(name => copied[name]);
  const components = Object.fromEntries(Object.entries({ ...english.components, ...copied[found]?.components }).map(([name, words]) => [name, { ...english.components?.[name], ...words }]));
  return { ...english, ...copied[found], ...own[key.split("-")[0]], components };
}

// The name of a language in itself, such as "Deutsch".
export function nameOfLanguage(language) {
  const name = new Intl.DisplayNames([language], { type: "language" }).of(language) ?? language;
  return name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
}
