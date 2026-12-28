import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { readBibtex } from "../src/build/bibtex.js";
import { indexSources } from "../src/build/citations.js";
import { ownDirectives, ownRoles } from "../src/build/directives.js";
import { parseFrontMatter } from "../src/build/front-matter.js";
import { citeWith, renderDocument } from "../src/build/markdown.js";
import { content } from "./site.js";

// scripts/compare-markdown.sh --test compares the two readers of Markdown only on what these texts hold.
test("the texts of the tests hold every directive and role of Blyss, in each language, and Blyss reads them all", async () => {
  const { default: { site: { languages } } } = await import("../starters/lean/blyss.config.js");
  citeWith(indexSources(readBibtex(await readFile(join(content, "bib", "sources.bib"), "utf8"), "sources.bib")), languages);
  for (const language of ["en", "de"]) {
    const { markdown } = parseFrontMatter(await readFile(join(content, language, "books", "demo", "syntax.md"), "utf8"));
    const directives = new Set([...markdown.matchAll(/^ *(?:`{3,}|:{3,})\{([\w:-]+)\}/gm)].map(([, name]) => name));
    const roles = new Set([...markdown.matchAll(/\{([\w:-]+)\}`(?!`)/g)].map(([, name]) => name));
    assert.deepEqual([...ownDirectives].filter(name => !directives.has(name)), [], `directives missing in ${language}`);
    assert.deepEqual([...ownRoles].filter(name => !roles.has(name)), [], `roles missing in ${language}`);
    // What Blyss does not read stays in the text with its braces. Only the build, which knows the posts, reads {recentPosts}.
    const html = renderDocument(markdown, "syntax.md", languages[language].labels);
    assert.deepEqual([...ownDirectives, ...ownRoles].filter(name => name !== "recentPosts" && html.includes(`{${name}}`)), [], `names left as text in ${language}`);
  }
});
