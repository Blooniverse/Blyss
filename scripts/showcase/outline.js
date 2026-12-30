// Turns the texts of the showcase illustration into outlines, so that it looks the same everywhere without fonts.
//
// Usage, from the root of the Blyss repository:
//   node scripts/showcase/outline.js
//
// Edit the texts in scripts/showcase/blyss-showcase-github.svg, then run this script: it writes
// starters/lean/static/assets/img/blyss/blyss-showcase-github.svg. The source may use the typefaces of FONTS only, with
// a <text> element on one line each; a <g> passes on its font-family and font-size.
//
// Needs an internet connection: it downloads the fonts from Google Fonts and opentype.js from npm into a temporary
// folder, which it removes at the end. Blyss itself gains no dependency.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";

const source = "scripts/showcase/blyss-showcase-github.svg";
const target = "starters/lean/static/assets/img/blyss/blyss-showcase-github.svg";
const OPENTYPE = "opentype.js@1.3.4";
const FONTS = {
  "Fira Sans Condensed": "Fira+Sans+Condensed:wght@400;600;700",
  "Fira Mono": "Fira+Mono",
  "STIX Two Text": "STIX+Two+Text:ital@0;1",
};
const NOTICE = "  <!-- The texts are outlines of the typefaces Fira Sans Condensed, Fira Mono and STIX Two Text, licensed under the SIL Open Font License 1.1. -->";

const attribute = (attributes, name) => attributes.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];
const decode = (text) => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&amp;/g, "&");
const round = (value) => +value.toFixed(2);

// Google Fonts answers a client that is not a browser with TrueType files, which opentype.js reads.
async function download(folder, opentype) {
  const fonts = new Map();
  for (const query of Object.values(FONTS)) {
    const response = await fetch(`https://fonts.googleapis.com/css2?family=${query}`, { headers: { "User-Agent": "Wget/1.0" } });
    if (!response.ok) throw new Error(`Google Fonts answered ${response.status} for ${query}`);
    for (const [, face] of (await response.text()).matchAll(/@font-face\s*{([^}]*)}/g)) {
      const family = face.match(/font-family:\s*'([^']+)'/)[1];
      const style = face.match(/font-style:\s*(\w+)/)[1];
      const weight = face.match(/font-weight:\s*(\d+)/)[1];
      const url = face.match(/url\((\S+?\.ttf)\)/)[1];
      const file = join(folder, `${fonts.size}.ttf`);
      writeFileSync(file, Buffer.from(await (await fetch(url)).arrayBuffer()));
      fonts.set(`${family}/${style}/${weight}`, { id: `f${fonts.size}`, font: opentype.loadSync(file) });
    }
  }
  return fonts;
}

function outline(svg, fonts) {
  const glyphs = new Map();
  const groups = [];
  const lines = [];
  for (const line of svg.split("\n")) {
    const group = line.match(/^\s*<g\b([^>]*)>/);
    if (group) {
      groups.push({ family: attribute(group[1], "font-family"), size: attribute(group[1], "font-size") });
      lines.push(line.replace(/\s+font-(family|size)="[^"]*"/g, ""));
      continue;
    }
    if (/^\s*<\/g>/.test(line)) {
      groups.pop();
      lines.push(line);
      continue;
    }
    const text = line.match(/^(\s*)<text\b([^>]*)>(.*)<\/text>\s*$/);
    if (!text) {
      if (/<text\b/.test(line)) throw new Error(`a <text> element must stand on one line of its own: ${line.trim()}`);
      lines.push(line);
      continue;
    }
    const [, indent, attributes, content] = text;
    const inherited = (name) => attribute(attributes, `font-${name}`) ?? groups.findLast((group) => group[name])?.[name];
    const family = inherited("family")?.match(/^\s*'?([^',]+)/)?.[1];
    const key = `${family}/${attribute(attributes, "font-style") ?? "normal"}/${attribute(attributes, "font-weight") ?? "400"}`;
    if (!fonts.has(key)) throw new Error(`no font for ${key}: ${content}`);
    const { id, font } = fonts.get(key);
    const size = Number(inherited("size") ?? 16);
    const em = font.unitsPerEm;
    const spacing = Number(attribute(attributes, "letter-spacing") ?? 0) / size * em;
    const list = font.stringToGlyphs(decode(content));
    const uses = [];
    let pen = 0;
    list.forEach((glyph, index) => {
      const name = `${id}g${glyph.index}`;
      const path = glyph.getPath(0, 0, em).toPathData(0);
      if (path) {
        glyphs.set(name, path);
        uses.push(`<use href="#${name}"${pen ? ` x="${Math.round(pen)}"` : ""}/>`);
      }
      const next = list[index + 1];
      pen += glyph.advanceWidth + (next ? font.getKerningValue(glyph, next) + spacing : 0);
    });
    const width = pen * size / em;
    const anchor = attribute(attributes, "text-anchor");
    const x = Number(attribute(attributes, "x")) - (anchor === "end" ? width : anchor === "middle" ? width / 2 : 0);
    const fill = attribute(attributes, "fill");
    lines.push(`${indent}<g${fill ? ` fill="${fill}"` : ""} transform="translate(${round(x)} ${round(Number(attribute(attributes, "y")))}) scale(${+(size / em).toPrecision(5)})">${uses.join("")}</g>`);
  }
  const definitions = [...glyphs].map(([name, path]) => `    <path id="${name}" d="${path}"/>`).join("\n");
  lines.splice(1, 0, NOTICE);
  return lines.join("\n").replace("  </defs>", `${definitions}\n  </defs>`);
}

const folder = mkdtempSync(join(tmpdir(), "blyss-outline-"));
try {
  // npm runs in the folder, so that no path goes through the shell that Windows needs for npm.cmd.
  writeFileSync(join(folder, "package.json"), "{}");
  execFileSync("npm", ["install", "--no-audit", "--no-fund", "--silent", OPENTYPE], { cwd: folder, stdio: "inherit", shell: process.platform === "win32" });
  const opentype = createRequire(join(folder, "package.json"))("opentype.js");
  const fonts = await download(folder, opentype);
  writeFileSync(target, outline(readFileSync(source, "utf8"), fonts));
  console.log(`ok: ${target}`);
} finally {
  rmSync(folder, { recursive: true, force: true });
}
