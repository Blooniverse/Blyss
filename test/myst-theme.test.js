import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const starter = fileURLToPath(new URL("../starters/lean/", import.meta.url));
const place = "_authoring/desktop/blyss-myst-theme";
const directory = mkdtempSync(join(tmpdir(), "blyss-myst-theme-"));
after(() => rmSync(directory, { recursive: true, force: true }));

// The words in src/labels/ come from the texts of the starter, whose change must not break a test.
const filesOf = root => new Map(readdirSync(join(root, place), { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile() && !entry.parentPath.endsWith("labels"))
  .map(entry => [join(entry.parentPath, entry.name).slice(join(root, place).length + 1), readFileSync(join(entry.parentPath, entry.name), "utf8")]));

test("the theme for Myst has the same stylesheet, scripts and components as the starter", () => {
  const website = join(directory, "website");
  cpSync(starter, website, { recursive: true });
  execFileSync(process.execPath, [join(website, place, "scripts/sync.js")]);
  const [before, now] = [filesOf(starter), filesOf(website)];
  assert.deepEqual([...now.keys()].sort(), [...before.keys()].sort());
  const changed = [...now].filter(([file, content]) => content !== before.get(file)).map(([file]) => file);
  assert.deepEqual(changed, [], `Run: node starters/lean/${place}/scripts/sync.js`);
});

test("the theme for Myst keeps what its website lacks", () => {
  const website = join(directory, "smaller");
  cpSync(starter, website, { recursive: true });
  for (const path of ["components/componentVideoPlayer", "_content/en/components", "static/assets/js/zoom.js"]) rmSync(join(website, path), { recursive: true });
  execFileSync(process.execPath, [join(website, place, "scripts/sync.js")]);
  assert.deepEqual([...filesOf(website)], [...filesOf(starter)]);
  const words = JSON.parse(readFileSync(join(website, place, "src/labels/en.json"), "utf8"));
  assert.ok(words.components.componentVideoPlayer.labelPlay);
});

// A pattern of .gitignore, here or in a new website, would leave a part of the theme out of the repository without a word.
test("Git ignores no file of the theme for Myst", () => {
  const website = join(directory, "repository");
  cpSync(starter, website, { recursive: true });
  cpSync(join(starter, "gitignore"), join(website, ".gitignore"));
  const git = (...options) => execFileSync("git", options, { cwd: website, encoding: "utf8" });
  git("init", "--quiet");
  assert.equal(git("ls-files", "--others", "--ignored", "--exclude-standard", place), "");
});
