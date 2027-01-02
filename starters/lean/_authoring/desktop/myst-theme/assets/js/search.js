// The search field of the top bar. It searches the index that the build writes for the language of the page,
// /<language>/search.json, in the browser: the index loads once a visitor uses the field, and no word leaves the page.

// Without case and accents, so that "uber" finds "Über".
const foldWord = word => word.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replaceAll("ß", "ss");
const wordsIn = text => Array.from(text.matchAll(/[\p{L}\p{M}\p{N}]+/gu), ({ 0: word, index }) => ({ word: foldWord(word), start: index, end: index + word.length }));

// A word with one typo: a letter that is missing, wrong or too much, or two that are swapped. It can be the start of a
// longer word, unless its last letter is the wrong one.
function typosOf(term) {
  const letters = Array.from(term);
  const patterns = new Set();
  letters.forEach((letter, index) => {
    const before = letters.slice(0, index).join("");
    const after = letters.slice(index + 1).join("");
    const end = after ? "" : "$";
    patterns.add(`${before}.${letter}${after}`);
    patterns.add(`${before}.${after}${end}`);
    if (letters.length > 4) patterns.add(`${before}${after}${end}`);
    if (after) patterns.add(`${before}${letters[index + 1]}${letter}${letters.slice(index + 2).join("")}`);
  });
  return new RegExp(`^(?:${[...patterns].join("|")})`, "u");
}

// The sections of the pages, and for each word the sections that hold it, with the weight of its place there.
function indexSections(records) {
  const sections = new Map();
  const words = new Map();
  let page;
  let path = []; // the sections from the top of the page down to the current one
  for (const { type, url, hierarchy, content = "", description = "", tags = [] } of records) {
    if (type === "lvl1") {
      path = [];
      page = { url, title: hierarchy.lvl1, description };
    }
    if (!sections.has(url)) {
      const depth = Object.keys(hierarchy).length;
      path = path.filter(section => section.depth < depth);
      sections.set(url, { page, url, depth, above: path, titles: Object.values(hierarchy).slice(1), content: "" });
      path = [...path, sections.get(url)];
    }
    const section = sections.get(url);
    section.content += content;
    const texts = type === "content" ? [[content, 1]] : [[Object.values(hierarchy).at(-1), type === "lvl1" ? 10 : 6], [tags.join(" "), 5], [description, 4]];
    for (const [text, weight] of texts) {
      for (const { word } of wordsIn(text)) {
        if (!words.has(word)) words.set(word, new Map());
        const places = words.get(word);
        // A word that a section repeats counts a little more, but never as much as one in the next better place.
        const known = places.get(section) ?? 0;
        places.set(section, known < weight ? weight : known + (1 - known % 1) * .1);
      }
    }
  }
  return words;
}

// The pages that hold every word of the query, the best first, each with its best section and the words found there. A
// word of the query can be the start or a part of a word; only one that no text holds is read as a typo.
function findPages(words, query) {
  const found = new Set();
  const pages = new Map();
  const terms = [...new Set(wordsIn(query).map(({ word }) => word))];
  terms.forEach((term, index) => {
    const typos = () => {
      const pattern = typosOf(term);
      return word => (pattern.test(word) ? .3 : 0);
    };
    const isLetter = /^[a-z\d]$/.test(term);
    // German writes "ue" for "ü" where a keyboard lacks it.
    const plain = term.replace(/([aou])e/g, "$1");
    const exact = word => (word === term ? 1 : isLetter ? 0 : word.startsWith(term) ? .7 : word.includes(term) ? .3
      : plain === term || plain.length < 3 ? 0 : word.startsWith(plain) ? .5 : plain.length > 3 && word.includes(plain) ? .2 : 0);
    const matching = rate => [...words.keys()].map(word => [word, rate(word)]).filter(([, rating]) => rating);
    let matches = matching(exact);
    // A pasted text can be one endless word, whose typos would be too many.
    const { length } = Array.from(term);
    if (!matches.length && length > 3 && length <= 32) matches = matching(typos());
    for (const [word, rating] of matches) {
      found.add(word);
      for (const [section, weight] of words.get(word)) {
        if (!pages.has(section.page)) pages.set(section.page, { best: terms.map(() => 0), sections: new Map() });
        const { best, sections } = pages.get(section.page);
        if (!sections.has(section)) sections.set(section, terms.map(() => 0));
        const ratings = sections.get(section);
        ratings[index] = Math.max(ratings[index], weight * rating);
        best[index] = Math.max(best[index], weight * rating);
      }
    }
  });
  const sum = numbers => numbers.reduce((total, number) => total + number, 0);
  const results = [...pages.values()].filter(({ best }) => best.every(Boolean)).map(({ best, sections }) => {
    // What the sections above one hold, such as the title of the page, counts for it too, so that it outdoes them with a
    // further word of the query. Of two that hold the same, the upper one is the better.
    const rated = [...sections.keys()].map(section => ({ section,
      rating: sum(terms.map((term, index) => Math.max(...[...section.above, section].map(each => sections.get(each)?.[index] ?? 0)))) }));
    rated.sort((left, right) => right.rating - left.rating || left.section.depth - right.section.depth);
    return { score: sum(best), section: rated[0].section };
  });
  return { found, results: results.sort((left, right) => right.score - left.score) };
}

// A part of a text around the first word found, or all of it without a length, as pieces that are found or not.
function excerptOf(text, found, length = 160) {
  const hits = wordsIn(text).filter(({ word }) => found.has(word));
  let from = length === Infinity ? 0 : Math.max(0, (hits[0]?.start ?? 0) - 50);
  if (from) from = text.indexOf(" ", from) + 1 || from;
  if (hits.length) from = Math.min(from, hits[0].start);
  const to = Math.min(text.length, Math.max(from + length, hits[0]?.end ?? 0));
  const pieces = [];
  let at = from;
  for (const { start, end } of hits.filter(hit => hit.end <= to)) {
    pieces.push({ text: text.slice(at, start) }, { text: text.slice(start, end), found: true });
    at = end;
  }
  pieces.push({ text: text.slice(at, to) + (to < text.length ? "…" : "") });
  if (from) pieces.unshift({ text: "… " });
  return pieces.filter(piece => piece.text);
}

const searchField = document.querySelector(".site-bar search");

// Without an index, as with search: false, the field stays hidden.
if (searchField?.dataset.index) {
  const input = searchField.querySelector("input");
  const panel = searchField.querySelector(".search-panel");
  const status = panel.querySelector('[role="status"]');
  const list = panel.querySelector("ul");
  const { index, results: resultsLabel, nothing, failed } = searchField.dataset;
  const maximum = 20;
  let loading;
  searchField.hidden = false;

  // A failed load is tried again at the next letter.
  const load = () => (loading ??= fetch(index).then(response => {
    if (!response.ok) throw new Error(`${index}: ${response.status}`);
    return response.json();
  }).then(({ records }) => indexSections(records)).catch(error => {
    loading = undefined;
    throw error;
  }));
  const textIn = (name, pieces) => {
    const element = document.createElement(name);
    for (const { text, found } of pieces) {
      const piece = document.createElement(found ? "mark" : "span");
      piece.textContent = text;
      element.append(piece);
    }
    return element;
  };
  const itemOf = ({ section }, found) => {
    const { page, titles, url, content } = section;
    const link = document.createElement("a");
    link.href = url;
    link.append(textIn("strong", excerptOf(page.title, found, Infinity)));
    if (titles.length) link.append(textIn("span", excerptOf(titles.join(" › "), found, Infinity)));
    const isInContent = wordsIn(content).some(({ word }) => found.has(word));
    link.append(textIn("small", excerptOf(isInContent ? content : page.description || content, found)));
    const item = document.createElement("li");
    item.append(link);
    return item;
  };
  // Closing the panel, or a later letter, makes what still loads for an earlier one come to nothing.
  let latest = 0;
  const close = () => {
    latest++;
    panel.hidden = true;
  };
  // Returns whether it shows the results, which no later letter and no closing came before.
  const update = async () => {
    const query = input.value;
    const own = ++latest;
    if (!wordsIn(query).length) {
      list.replaceChildren();
      close();
      return false;
    }
    let items = [];
    let message;
    try {
      const { found, results } = findPages(await load(), query);
      items = results.slice(0, maximum).map(result => itemOf(result, found));
      message = results.length ? `${resultsLabel}: ${results.length}` : nothing;
    } catch {
      message = failed;
    }
    if (own !== latest) return false;
    list.replaceChildren(...items);
    status.textContent = message;
    panel.hidden = false;
    return true;
  };

  input.addEventListener("focus", () => {
    load().catch(() => {});
    if (input.value) update();
  });
  input.addEventListener("input", update);
  searchField.addEventListener("keydown", async event => {
    if (event.isComposing) return;
    const links = [...list.querySelectorAll("a")];
    const current = links.indexOf(document.activeElement);
    if (event.key === "Escape") {
      if (!panel.hidden) input.focus();
      close();
    } else if (event.key === "Enter" && event.target === input) {
      if (await update()) list.querySelector("a")?.click();
    } else if (event.key === "ArrowDown" && !panel.hidden) {
      event.preventDefault();
      links[Math.min(current + 1, links.length - 1)]?.focus();
    } else if (event.key === "ArrowUp" && current !== -1) {
      event.preventDefault();
      (links[current - 1] ?? input).focus();
    }
  });
  // A result can be a section of this very page.
  list.addEventListener("click", close);
  document.addEventListener("click", event => { if (!searchField.contains(event.target)) close(); });
  searchField.addEventListener("focusout", event => { if (event.relatedTarget && !searchField.contains(event.relatedTarget)) close(); });
}
