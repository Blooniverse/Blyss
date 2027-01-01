import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { entriesOf, readBibtex, sourcesOf } from "../src/build/bibtex.js";
import { indexSources, sourceNamed } from "../src/build/citations.js";
import { languagesOf } from "../src/build/languages.js";
import { describeSource } from "../src/build/source-nodes.js";
import { citeWith, readWith, renderDocument, renderMarkdown, withoutSources } from "../src/build/markdown.js";
import { useTestContent } from "./site.js";

const cli = join(fileURLToPath(new URL("..", import.meta.url)), "bin", "blyss.js");

// The labels of a language whose texts can cite the sources of a .bib file, read by marked or by another reader.
function labelsWith(bibtex, reader) {
  const { languages } = languagesOf({ site: { languages: { en: { label: "English", locale: "en" } } } });
  citeWith(indexSources(readBibtex(bibtex, "sources.bib")), languages);
  readWith(reader, languages);
  return languages.en.labels;
}

const textOf = html => html.replace(/ <a [^>]*role="doc-backlink".*?<\/a>/g, "").replace(/<\/?em>/g, "*").split(/<[^>]*>/).join("")
  .replace(/&(?:amp|quot|#39);/g, entity => ({ "&amp;": "&", "&quot;": '"', "&#39;": "'" })[entity]);
// What a page shows of a source: the citation in its text and the reference below it.
function shown(entry, role = "cite") {
  const html = renderDocument(`{${role}}\`x\``, "text.md", labelsWith(entry));
  return [/<p>(.*)<\/p>/, /<li id="bib:1">(.*)<\/li>/].map(pattern => textOf(pattern.exec(html)[1]));
}

const library = `
@article{ada, author = {Lovelace, Ada}, title = {Notes}, journal = {Memoirs}, volume = 3, number = 2, pages = {666--731}, year = 1843, doi = {10.1000/Ada}}
@book{two, author = {Grace Hopper and Alan Turing}, title = {Machines}, publisher = {Press}, year = {1950}}
@book{three, author = {One, A. and Two, B. and Three, C.}, title = {Many}, publisher = {Press}, year = {2001}}
@article{sici, author = {Four, D.}, title = {Marks}, year = {1997}, doi = {10.1002/(SICI)1097-0258(19970215)16:3<251::AID-SIM392>3.0.CO;2-C}}
`;
const sici = "10.1002/(SICI)1097-0258(19970215)16:3<251::AID-SIM392>3.0.CO;2-C";

describe("a citation", () => {
  test("names the authors and the year of its source, in a sentence or in brackets, with a text before and after it", () => {
    const labels = labelsWith(library);
    const cited = markdown => textOf(/<p>(.*)<\/p>/s.exec(renderDocument(markdown, "text.md", labels))[1]);
    assert.equal(cited("{cite}`ada`"), "Lovelace (1843)");
    assert.equal(cited("{cite:t}`two`"), "Hopper & Turing (1950)");
    assert.equal(cited("{cite:p}`three`"), "(One *et al.*, 2001)");
    assert.equal(cited("{cite:p}`{see}ada{p. 7, note}; two,three`"), "(see Lovelace, 1843, p. 7, note; Hopper & Turing, 1950; One *et al.*, 2001)");
    assert.equal(cited("{cite}`{as}ada{p. 7}, two`"), "as Lovelace (1843, p. 7), Hopper & Turing (1950)");
    for (const doi of ["10.1000/ADA", "https://doi.org/10.1000/ada", "doi:10.1000/ada"]) assert.equal(cited(`{cite}\`${doi}\``), "Lovelace (1843)");
    assert.equal(cited(`{cite}\`${sici}\``), "Four (1997)");
    assert.equal(cited(`{cite:p}\`two; {see}https://doi.org/${sici}{p. 2}; ada\``), "(Hopper & Turing, 1950; see Four, 1997, p. 2; Lovelace, 1843)");
  });

  test("links to its source, which the page lists once, before the footnotes, in the order in which it cites the sources", () => {
    const html = renderDocument("{cite}`two`[^n] {cite:p}`ada, two`\n\n[^n]: See {cite}`three`.\n", "text.md", labelsWith(library));
    assert.ok(html.includes('<a href="#bib:1" id="citeref:1" role="doc-biblioref">Hopper &amp; Turing (1950)</a>'), html);
    assert.ok(html.includes('<a href="#bib:1" id="citeref:1:2" role="doc-biblioref">Hopper &amp; Turing, 1950</a>'), html);
    const [, list] = html.split('<section class="references" role="doc-bibliography" aria-label="References">\n<h3>References</h3>\n<ol>\n');
    assert.ok(html.indexOf('class="references"') < html.indexOf('class="footnotes"'));
    assert.deepEqual([...list.matchAll(/<li id="bib:(\d)">(\w+)/g)].map(([, number, name]) => `${number} ${name}`), ["1 Hopper", "2 Lovelace", "3 One"]);
    assert.match(list, /<a href="#citeref:1" role="doc-backlink" aria-label="Back to the text">↩︎<\/a> <a href="#citeref:1:2" [^>]*>↩︎<sup>2<\/sup><\/a><\/li>/);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(` id="${id}"`), id);
  });

  test("becomes text where a link cannot hold it: in a reference to its heading and in the title of a card with a URL", () => {
    const html = renderDocument("(h)=\n## On {cite}`ada`\n\nSee [](#h).\n\n:::{card} By {cite}`two`\n:link: https://example.org/\n:::\n", "text.md", labelsWith(library));
    assert.ok(html.includes('See <a href="#h">On Lovelace (1843)</a>.'), html);
    assert.ok(html.includes('<a href="https://example.org/">By <span id="citeref:2">Hopper &amp; Turing (1950)</span></a>'), html);
  });

  test("stays as it is written within a link, in the text of a component and without sources, as in the browser", () => {
    const labels = labelsWith(library);
    const written = "{cite}<code>ada</code>";
    assert.equal(renderDocument("[a {cite}`ada`](/b)", "text.md", labels), `<p><a href="/b">a ${written}</a></p>\n`);
    assert.equal(renderMarkdown("{cite}`ada`", "text.md", labels), `<p>${written}</p>\n`);
    assert.equal(renderDocument("{cite}`ada`", "text.md", withoutSources(labels)), `<p>${written}</p>\n`);
  });

  test("stops the build if it names no source, as does a label with the id of a citation", () => {
    const labels = labelsWith(library);
    for (const [markdown, key] of [["{cite}`adda`", "adda"], ["{cite:p}`ada; Ada`", "Ada"], ["{cite}` `", ""]]) {
      assert.throws(() => renderDocument(markdown, "text.md", labels), { name: "BlyssError",
        message: `Cannot build text.md: its citation ${markdown} names no source: no .bib file of the website has an entry with the key or the DOI "${key}".\n` +
          "Add the entry to a .bib file in the directory of the content, or correct the key." });
    }
    assert.throws(() => renderDocument("(bib:1)=\n## H\n\n{cite}`ada`", "text.md", labels), /its label "bib:1" is the id of a citation/);
  });

  test("reads the same with myst-parser", async context => {
    const { readMyst } = await import("../src/build/myst.js").catch(() => ({}));
    if (!readMyst) return context.skip("myst-parser is not installed");
    for (const markdown of [
      "## {cite}`ada`\n\n{ cite:p }`{see *a*}ada{p. 7}; two` **{cite:t}``three``** {cite:year}`ada`\n",
      "[a {cite}`ada`](/b) ![c {cite:p}`ada`](/d.png) `{cite}` \\{cite}`ada` H{sub}`{cite}``ada``\n",
      "- {cite}`ada`[^n]\n\n| {cite:p}`two` |\n| - |\n| {cite}`ada,\n\n[^n]: {cite}`three`\n",
      "Text {cite:p}`ada,\ntwo` <a href=\"/a\">{cite}`ada`</a>\n",
      `{cite:p}\`ada; ${sici}\`\n`
    ]) {
      assert.equal(renderDocument(markdown, "text.md", labelsWith(library, readMyst)), renderDocument(markdown, "text.md", labelsWith(library)), markdown);
      assert.equal(renderDocument(markdown, "text.md", withoutSources(labelsWith(library, readMyst))),
        renderDocument(markdown, "text.md", withoutSources(labelsWith(library))), markdown);
    }
  });
});

describe("a reference", () => {
  test("shows who, when, what and where, as APA has it", () => {
    for (const [entry, citation, reference] of [
      ["@article{x, author={Lovelace, Ada}, title={Notes}, journaltitle={Memoirs}, volume=3, number=2, pages={666-731}, date={1843-09-01}, doi={https://doi.org/10.1/a}}",
        "Lovelace (1843)", "Lovelace, A. (1843). Notes. *Memoirs*, *3*(2), 666–731. https://doi.org/10.1/a"],
      ["@book{x, author={Knuth, Donald E.}, title={The Book}, edition={2nd}, publisher={Press}, year=1984}",
        "Knuth (1984)", "Knuth, D. E. (1984). *The Book* (2nd ed.). Press."],
      ["@incollection{x, author={A. Bee}, title={Why?}, booktitle={Book}, editor={C. Dee and E. Eff}, pages={5}, volume=2, publisher={P}, year=2000}",
        "Bee (2000)", "Bee, A. (2000). Why? In C. Dee & E. Eff (Eds.), *Book* (Vol. 2, p. 5). P."],
      ["@techreport{x, author={Doe, J. and Roe, R.}, title={A report}, institution={Lab}, number=7, year=2010}",
        "Doe & Roe (2010)", "Doe, J., & Roe, R. (2010). *A report* (No. 7). Lab."],
      ["@book{x, editor={Doe, Jane}, title={Collected}, year={2010}}", "Doe (2010)", "Doe, J. (Ed.). (2010). *Collected*."],
      ["@online{x, title={A page}, url={https://example.org/a\\_b?c=1&d=2}}", "A page (n.d.)", "*A page*. (n.d.). https://example.org/a_b?c=1&d=2"],
      ["@misc{x, author={Euler, L. and others}, title={P}, eprint={2101.1}, archiveprefix={arXiv}, year={in press}}",
        "Euler *et al.* (in press)", "Euler, L., et al. (in press). *P*. https://arxiv.org/abs/2101.1"]
    ]) {
      assert.deepEqual(shown(entry), [citation, reference]);
    }
    for (const [edition, words] of [["1", "1st ed."], ["22", "22nd ed."], ["3rd", "3rd ed."], ["11", "11th ed."], ["{Revised}", "Revised ed."], ["2nd ed.", "2nd ed."], ["{3. Auflage}", "3rd ed."]]) {
      assert.ok(shown(`@book{x, title={T}, edition={${edition}}}`)[1].includes(`(${words})`), edition);
    }
    const many = Array.from({ length: 21 }, (_, at) => `N${String.fromCharCode(97 + at)}, A.`);
    assert.ok(shown(`@book{x, title={T}, year=1, author={${many.join(" and ")}}}`)[1].includes(", Ns, A., … Nu, A. ("));
  });

  test("reads the names of BibTeX in each of their forms", () => {
    for (const [name, citation, reference] of [
      ["Ludwig van Beethoven", "van Beethoven", "van Beethoven, L."], ["de la Cruz, María", "de la Cruz", "de la Cruz, M."],
      ["King, Jr., Martin Luther", "King", "King, M. L., Jr."], ["{Barnes and Noble}", "Barnes and Noble", "Barnes and Noble."],
      ["Jean-Luc Picard", "Picard", "Picard, J.-L."], ["Plato", "Plato", "Plato."], ['Kurt G{\\"o}del', "Gödel", "Gödel, K."],
      ["{\\'E}mile Zola", "Zola", "Zola, É."], ["Sartre, J.-P.", "Sartre", "Sartre, J.-P."],
      ["family=Gogh, given={Vincent Willem}, given-i=VW, prefix=van, useprefix=true", "van Gogh", "van Gogh, V. W."],
      ["family=Alembert, given=Jean, prefix=d'", "d'Alembert", "d'Alembert, J."]
    ]) {
      const [inText, inList] = shown(`@book{x, title={T}, year=2000, author={${name}}}`);
      assert.deepEqual([inText, inList], [`${citation} (2000)`, `${reference} (2000). *T*.`]);
    }
  });

  test("shows LaTeX as text, with its accents, letters, signs and formulas, and escapes HTML", () => {
    const title = written => shown(`@misc{x, title={${written}}, year=2000}`)[0].replace(/ \(2000\)$/, "");
    for (const [written, text] of [
      ["\\'{e} \\`a \\^{\\i} {\\~n} \\c{c} \\v{s} \\H{o} \\\"{\\i}", "é à î ñ ç š ő ï"], ["{\\ss} \\o{} \\AE{} \\L{}\\'od\\'z", "ß ø Æ Łódź"],
      ["A {DNA} \\& B -- 5\\% \\emph{big}", "A DNA & B – 5% big"], ["``Quoted'' and so-called", '"Quoted" and so-called'],
      ["R\\&D &amp; more", "R&D & more"], ["a~b\n  c", "a\u00a0b c"], ["\\$5 and <b>", "$5 and &lt;b&gt;"],
      ["A {\\textbar} B: p {\\textless} 0.05", "A | B: p &lt; 0.05"], ["The \\{\\vphantom{\\}}x\\vphantom{\\{}\\} package", "The {x} package"], ["z.\\,B. a\\;b\\!c\\@", "z.\u202fB. a bc"]
    ]) assert.equal(title(written), text);
    const html = renderDocument("{cite}`x`", "text.md", labelsWith("@misc{x, title={On $x^2$}, year=2000}"));
    assert.match(html, /<em>On <math>.*<\/math><\/em>/);
  });
});

describe("a .bib file", () => {
  test("can hold comments, macros, quotes, brackets and entries that take fields from another one", () => {
    const sources = readBibtex(`Mail me@example.org.\n% @misc{old,\n%   title = {Old}\n% }\n@comment{ @misc{no, title={No}} }\n@preamble{"x"}\n@string{p = "Press"}\n` +
      '@Book(one, Title = "A {"}quoted{"} " # {title}, publisher = p # " Ltd", year = 2000)\n' +
      "@inproceedings{two, title={Talk}, crossref={three}} @proceedings{three, title={Talks}, subtitle={All}, year={2001},}\n" +
      "@article{four, title={Text}, crossref={five}} @periodical{five, title={Journal}, volume=3, year=2002}", "sources.bib");
    assert.deepEqual(sources.map(({ key, line, year }) => [key, line, year]), [["one", 8, "2000"], ["two", 9, "2001"], ["three", 9, "2001"],
      ["four", 10, "2002"], ["five", 10, "2002"]]);
    assert.equal(sources[0].title[0].text, 'A "quoted" title');
    assert.equal(sources[0].publisher[0].text, "Press Ltd");
    assert.deepEqual([sources[1].book[0].text, sources[1].bookSubtitle[0].text, sources[1].subtitle], ["Talks", "All", []]);
    assert.deepEqual([sources[3].journal[0].text, sources[3].book], ["Journal", []]);
  });

  test("gives an entry no field that says otherwise than its own, and a DOI to the book before its chapters", () => {
    const sources = readBibtex("@proceedings{all, title={Talks}, date={2024-05-01}, number=1, url={https://doi.org/10.1/all}}\n" +
      "@inproceedings{own, title={Own}, crossref={all}, year={2025}, issue=2}\n@inproceedings{other, title={Other}, crossref={all}, eprinttype={arxiv}, eprint={2001.1}}\n" +
      "@inproceedings{third, title={Third}, crossref={all}}", "sources.bib");
    assert.deepEqual(sources.map(({ year }) => year), ["2024", "2025", "2024", "2024"]);
    assert.deepEqual(sources.map(({ doi }) => doi), ["10.1/all", "10.1/all", undefined, "10.1/all"]);
    assert.equal(sources[1].number, "2");
    assert.equal(indexSources(sources).byDoi.get("10.1/all").key, "all");
  });

  test("gives a chapter what its book takes from a work in volumes, and its own address before any of theirs", () => {
    const [chapter, book] = readBibtex("@inbook{a, title={A}, crossref={b}, eprinttype={arxiv}, eprint={2101.1}} @book{b, title={B}, crossref={c}, volume=2}\n" +
      "@mvbook{c, title={C}, publisher={Press}, year=2001, howpublished={https://example.org/c}, crossref={a}}", "sources.bib");
    assert.deepEqual([chapter.year, chapter.volume, chapter.publisher[0].text, chapter.book[0].text], ["2001", "2", "Press", "B"]);
    assert.equal(chapter.url, "https://arxiv.org/abs/2101.1");
    assert.equal(book.book[0].text, "C");
    const [article, talk] = readBibtex("@article{a, title={A}, crossref={p}} @inbook{t, title={T}, crossref={h}, doi={10.1/t}}\n" +
      "@periodical{p, journaltitle={Journal}, year=2001} @book{h, title={H}, howpublished={Printed}, doi={10.1/h}}", "sources.bib");
    assert.deepEqual([article.journal[0].text, talk.publisher[0].text, talk.doi], ["Journal", "Printed", "10.1/t"]);
  });

  test("can use a macro of another file, whichever comes first, but its own before that", () => {
    const files = [["a.bib", "@misc{a, title={A}, publisher=press # { } # city}"], ["b.bib", "@string{press={Press}} @string{city={Bern}}"],
      ["c.bib", "@string{press={Own}} @misc{c, title={C}, publisher=press}"], ["d.bib", "@string{press={Press}}"]];
    const sources = sourcesOf(files.map(([file, text]) => entriesOf(text, file)));
    assert.deepEqual(sources.map(({ publisher }) => publisher[0].text), ["Press Bern", "Own"]);
    // A macro below its use counts as well, also for a macro that another file uses.
    const below = [["a.bib", "@misc{a, title={A}, publisher=press} @misc{b, title={B}, publisher=full} @string{press={Own}}"],
      ["b.bib", "@string{full=press # { Ltd}} @string{press={Other}}"], ["c.bib", "@string{press={Last}} @string{loop=loop} @misc{c, title={C}, publisher=loop}"]];
    assert.deepEqual(sourcesOf(below.map(([file, text]) => entriesOf(text, file))).map(({ publisher }) => publisher[0].text), ["Own", "Other Ltd", "loop"]);
  });

  test("gives each formula the file and the line on which it stands, also in a macro or in the entry that holds another", () => {
    const files = [["a.bib", "\n@inbook{a,\r\n  title={A},\r\n  subtitle={$a$}, publisher=press, crossref={b}}\n@string{own = {$o$}}\n@misc{c, title={C}, subtitle=own, publisher=\"$\" # {x$}}"],
      ["b.bib", "@string{city={Bern}}\n@string{\n  press={Press $p$}}\n@book{b,\n  title={B $b$}}"]];
    const [chapter, other] = sourcesOf(files.map(([file, text]) => entriesOf(text, file)));
    const placesOf = (...fields) => fields.flat().filter(({ type }) => type === "inlineMath").map(({ raw, file, line }) => [raw, file, line]);
    assert.deepEqual(placesOf(chapter.subtitle, chapter.publisher, chapter.book), [["$a$", "a.bib", 4], ["$p$", "b.bib", 3], ["$b$", "b.bib", 5]]);
    assert.deepEqual(placesOf(other.subtitle, other.publisher), [["$o$", "a.bib", 5], ["$x$", "a.bib", 6]]);
    // The same formula also stands in a macro that no entry uses and in a field that no citation shows.
    const alike = [["a.bib", "@string{unused = {$o$}}"], ["b.bib", "@misc{d,\n  abstract={$o$},\n  title={On $o$ and\n $o$},\n  publisher=used}\n@string{used={$o$}}"]];
    const [source] = sourcesOf(alike.map(([file, text]) => entriesOf(text, file)));
    assert.deepEqual(placesOf(source.title, source.publisher), [["$o$", "b.bib", 3], ["$o$", "b.bib", 4], ["$o$", "b.bib", 6]]);
  });

  test("keeps a dollar sign that starts no formula, also in a key, a name or an address", () => {
    const [source] = readBibtex("@misc{a, title={From $5}, author={Lee, A$AP}, year={$2024}, pages={$1}, crossref={b$c}, howpublished={https://example.org/$a}}\n" +
      "@book{b$c, title={Whole $}}", "sources.bib");
    assert.deepEqual([source.title[0].text, source.authors.names, source.year, source.pages, source.url, source.book[0].text],
      ["From $5", [{ family: "Lee", given: "A$AP" }], "2024", "$1", "https://example.org/$a", "Whole $"]);
  });

  test("can hold a DOI as a URL with encoded characters, which a citation names either way", () => {
    const encoded = `https://doi.org/${encodeURIComponent(sici)}`;
    for (const written of [`doi={${sici}}`, `url={${encoded}}`, `doi={${encoded.replaceAll("%", "\\%")}}`]) {
      const sources = indexSources(readBibtex(`@misc{x, title={X}, ${written}}`, "sources.bib"));
      for (const key of [sici, encoded]) assert.equal(sourceNamed(key, sources)?.doi, sici, `${written} ${key}`);
    }
  });

  test("stops the build with the line of an entry that is broken", () => {
    for (const [broken, problem] of [
      ["@misc{a, title={x}", 'does not end: it lacks a "}".'], ["@misc{a, title={x", 'does not end: it lacks a "}".'],
      ['@misc{a, title="x}', "does not end: it lacks a quotation mark or a brace."], ["@misc{ , title={x}}", "has no key, such as smith2024 in @article{smith2024, …}."],
      ["@misc{a, title}", "has something on line 3 that is no field, such as year = {2024}."], ["@misc{a, title=}", "has a field without a value."]
    ]) {
      assert.throws(() => readBibtex(`@misc{ok, title={Fine}}\n\n${broken}`, "sources.bib"),
        { name: "BlyssError", message: `Cannot build sources.bib: the entry on line 3 ${problem}`, file: "sources.bib", line: 3 });
    }
  });
});

describe("a source in the JSON-LD", () => {
  const described = (entry, at = 0) => describeSource([...indexSources(readBibtex(entry, "sources.bib")).byKey.values()][at]);

  test("has the type of its entry and what the list of sources shows of it", () => {
    assert.deepEqual(described(library), {
      "@type": "ScholarlyArticle", "@id": "https://doi.org/10.1000/ada", name: "Notes", url: "https://doi.org/10.1000/Ada",
      author: [{ "@type": "Person", name: "Ada Lovelace" }], datePublished: "1843", pagination: "666–731",
      isPartOf: { "@type": "PublicationIssue", issueNumber: "2", isPartOf: {
        "@type": "PublicationVolume", volumeNumber: "3", isPartOf: { "@type": "Periodical", name: "Memoirs" } } }
    });
    assert.deepEqual(described("@book{x, title={{T}he $x^2$ Book}, subtitle={Sub}, editor={{Open Group} and Lee, Ann}, edition={2nd}, publisher={P \\& Q}, year={in press}, url={https://example.org/a}}"), {
      "@type": "Book", name: "The $x^2$ Book: Sub", url: "https://example.org/a", editor: [{ "@type": "Person", name: "Ann Lee" }],
      bookEdition: "2nd", publisher: { "@type": "Organization", name: "P & Q" }
    });
    assert.deepEqual(described("@techreport{x, title={T}, author={{Open Group} and Plato and family=Aristotle}, institution={I}, number=7, pages={1-2}}"), {
      "@type": "Report", name: "T", author: [{ "@type": "Organization", name: "Open Group" }, { "@type": "Person", name: "Plato" }, { "@type": "Person", name: "Aristotle" }],
      publisher: { "@type": "Organization", name: "I" }, reportNumber: "7", pagination: "1–2"
    });
    // How something was published names no publisher, and pages belong only to what Schema.org gives them.
    assert.deepEqual(described("@misc{x, title={T}, howpublished={Talk}, pages={1}, year=2001}"), { "@type": "CreativeWork", name: "T", datePublished: "2001" });
  });

  test("leaves the DOI, the editors and the publisher of a book to the book that holds it", () => {
    assert.deepEqual(described("@incollection{x, title={Part}, crossref={y}} @book{y, title={Whole}, editor={Lee, Ann}, publisher={P}, year=2001, doi={10.1/Y}}"), {
      "@type": "Chapter", name: "Part", url: "https://doi.org/10.1/Y", datePublished: "2001",
      isPartOf: { "@type": "Book", name: "Whole", editor: [{ "@type": "Person", name: "Ann Lee" }], publisher: { "@type": "Organization", name: "P" } }
    });
    const repeated = "@incollection{x, title={Part}, crossref={y}, doi={10.1/y}} @book{y, title={Whole}, doi={10.1/Y}} @misc{z, title={A}, doi={10.1/z}} @misc{w, title={B}, doi={10.1/Z}}";
    assert.deepEqual([0, 1, 2, 3].map(at => described(repeated, at)["@id"]), [undefined, "https://doi.org/10.1/y", undefined, "https://doi.org/10.1/z"]);
  });

  test("takes an inbook without a booktitle for the book that its title names", () => {
    assert.deepEqual(described("@inbook{x, title={Whole}, chapter=3, edition={2nd}, pages={10-20}}"), { "@type": "Book", name: "Whole", bookEdition: "2nd" });
  });
});

describe("the build of a website with .bib files", () => {
  let site;
  const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: site, encoding: "utf8" });
  before(async () => {
    site = await mkdtemp(join(tmpdir(), "blyss-citations-"));
    assert.equal(run("init", ".").status, 0);
    await useTestContent(site);
    for (const language of ["en", "de"]) {
      await writeFile(join(site, "_content", language, "pages", "cited.md"), "---\ntitle: Cited\ntranslationKey: cited\n---\n\n{cite}`x-one` {cite}`x-two` {cite}`x-talk`\n");
      const demo = join(site, "_content", language, "components", "componentLiveDemo.md");
      await writeFile(demo, `${await readFile(demo, "utf8")}\n### Cited\n\n\`\`\`markdown\nSee {cite}\`x-one\` and {cite}\`nobody\`.\n\`\`\`\n`);
    }
    await writeFile(join(site, "_content", "one.bib"), "@misc{x-one, title={One}, year=2000}\n@misc{x-same, title={Same}}\n@inproceedings{x-talk, title={Talk}, crossref={x-all}}\n@misc{x-again, title={Again}, booktitle={Talks}, year=2002}\n");
    await writeFile(join(site, "_content", "de", "two.bib"), "@book{x-two, title={Two}, edition={2nd}}\n@misc{x-same, title={Same}}\n@proceedings{x-all, title={Talks}, year=2002} @misc{x-again, title={Again}, crossref={x-all}}\n");
    await writeFile(join(site, "_content", "._one.bib"), "@misc{");
  });
  after(() => rm(site, { recursive: true, force: true }));

  test("lists the sources of a doc in its table of contents beside its sections, not within the last one", async () => {
    await mkdir(join(site, "_content", "en", "books", "cited"));
    await writeFile(join(site, "_content", "en", "books", "cited", "index.md"),
      "---\ntitle: Cited doc\ntranslationKey: cited-doc\n---\n\n## Last\n\n### Within\n\n{cite}`x-one`\n");
    const result = run("build");
    assert.equal(result.status, 0, result.stderr);
    const html = await readFile(join(site, "public", "en", "books", "cited", "index.html"), "utf8");
    assert.ok(html.includes('<h3 id="references">References</h3>'));
    assert.ok(html.includes('<li><a href="#last">Last</a>\n    <ul>\n      <li><a href="#within">Within</a></li>\n    </ul>\n  </li>\n' +
      '  <li class="back-matter"><a href="#references">References</a></li>\n</ul>\n</nav>'), html);
  });

  test("names the sources of a text in its JSON-LD, once each: one with a DOI as a node that the texts share", async () => {
    await writeFile(join(site, "_content", "doi.bib"), "@article{x-doi, title={Shared}, doi={10.1/S<1>}}\n" +
      [1, 2].map(volume => `@incollection{x-intro-${volume}, title={Introduction}, booktitle={Whole}, volume=${volume}}\n`).join(""));
    const post = "---\ntitle: Cited post\ndate: 2026-11-10\n---\n\n{cite}`x-doi`[^n] {cite}`x-one` {cite}`x-one`\n\n[^n]: {cite}`x-two`\n\n[^unused]: {cite}`x-talk`\n";
    await writeFile(join(site, "_content", "en", "posts", "cited-post.md"), post);
    await writeFile(join(site, "_content", "en", "pages", "cited-page.md"), "---\ntitle: Cited page\n---\n\n{cite}`10.1/s<1>; x-intro-1; x-intro-2`\n");
    const result = run("build");
    assert.equal(result.status, 0, result.stderr);
    const graph = JSON.parse(await readFile(join(site, "public", "en", "graph.jsonld"), "utf8"))["@graph"];
    const citationsOf = id => graph.find(node => node["@id"].endsWith(id)).citation;
    const shared = { "@id": "https://doi.org/10.1/s%3C1%3E" };
    assert.deepEqual(citationsOf("/en/posts/cited-post/#article"), [shared, { "@type": "CreativeWork", name: "One", datePublished: "2000" },
      { "@type": "Book", name: "Two", bookEdition: "2nd" }]);
    // Two sources stay two, even if their descriptions are the same.
    const introduction = { "@type": "Chapter", name: "Introduction", isPartOf: { "@type": "Book", name: "Whole" } };
    assert.deepEqual(citationsOf("/en/pages/cited-page/#webpage"), [shared, introduction, introduction]);
    assert.equal(citationsOf("/en/posts/cited-post/#webpage"), undefined);
    assert.deepEqual(graph.filter(node => node["@id"] === shared["@id"]),
      [{ "@type": "ScholarlyArticle", ...shared, name: "Shared", url: "https://doi.org/10.1/S%3C1%3E" }]);
  });

  test("reads them all for the texts of every language, with the words of that language, and publishes none", async () => {
    const result = run("build");
    assert.equal(result.status, 0, result.stderr);
    assert.doesNotMatch(result.stdout, /x-same|x-again|\.bib/);
    const read = language => readFile(join(site, "public", language, "pages", "cited", "index.html"), "utf8");
    assert.ok((await read("en")).includes(">Two (n.d.)</a>"));
    assert.ok((await read("en")).includes("Talk. (2002). In <em>Talks</em>."), await read("en"));
    // An example of the live demo stays as the browser shows it, which has no sources.
    assert.ok((await readFile(join(site, "public", "en", "index.html"), "utf8")).includes("<p>See {cite}<code>x-one</code> and {cite}<code>nobody</code>.</p>"));
    const german = await read("de");
    assert.ok(german.includes(">Two (o. J.)</a>"));
    assert.ok(german.includes('<h3 id="quellen">Quellen</h3>'));
    assert.ok(german.includes("<em>Two</em> (2. Aufl.)"));
  });

  test("warns of a key of two different sources, and names the file and the line of a broken entry", async () => {
    const file = join("_content", "de", "two.bib");
    const source = await readFile(join(site, file), "utf8");
    await writeFile(join(site, file), `${source}@misc{x-one, title={Another}, year=2001}\n`);
    const { ok, warnings } = JSON.parse(run("check", "--json").stdout);
    assert.equal(ok, true);
    assert.deepEqual(warnings.filter(({ message }) => message.includes("x-one")), [{ file: join("_content", "one.bib"),
      message: `Its entry "x-one" on line 1 replaces another one with that key on line 4 of ${file}: give each source a key of its own.` }]);
    await writeFile(join(site, file), `${source}@inbook{x-lost, title={Lost}, crossref={x-none}}\n`);
    assert.deepEqual(JSON.parse(run("check", "--json").stdout).warnings.filter(({ message }) => message.includes("x-lost")), [{ file,
      message: 'Its entry "x-lost" on line 4 has the crossref "x-none", which no .bib file has: add that entry or correct the key.' }]);
    await writeFile(join(site, file), source.replace("title={Talks}", "title={Talks $\\nope$}"));
    assert.deepEqual(JSON.parse(run("check", "--json").stdout).errors.map(error => [error.file, error.line, error.message.split("\n")[0]]),
      [[file, 3, `Cannot build ${file}: its formula $\\nope$ on line 3 is not valid LaTeX.`]]);
    await writeFile(join(site, file), `${source}@misc{x-one, title}\n`);
    const { errors } = JSON.parse(run("check", "--json").stdout);
    assert.deepEqual(errors.map(error => [error.file, error.line]), [[file, 4]]);
    await writeFile(join(site, file), source);
  });
});
