import assert from "node:assert/strict";
import { fork, spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { chmod, cp, mkdir, mkdtemp, readdir, readFile, realpath, rename, rm, stat, symlink, writeFile } from "node:fs/promises";
import { connect, createServer } from "node:net";
import { tmpdir } from "node:os";
import { basename, dirname, join, posix, relative, sep, win32 } from "node:path";
import { after, before, describe as group, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readRenderer } from "../src/build/browser.js";
import { listOrValue, parseFrontMatter } from "../src/build/front-matter.js";
import { escapeHtml, withExternalLinks } from "../src/build/html.js";
import { languagesOf } from "../src/build/languages.js";
import { parseTags } from "../src/build/lists.js";
import { isSystemFile } from "../src/build/paths.js";
import { orderBooks } from "../src/build/settings.js";
import { fileFor, listenAddress, rangeOf } from "../src/server/server.js";
import { content, useTestContent } from "./site.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const cli = join(root, "bin", "blyss.js");
// script of util-linux runs a command in a terminal of its own.
const noTerminal = process.platform !== "linux" ||
  !/util-linux/.test(spawnSync("script", ["--version"], { encoding: "utf8" }).stdout ?? "");
const starter = join(root, "starters", "lean");
const blyss = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
const validPackageName = /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/;
// chmod cannot make a file unreadable on Windows or for the superuser.
const cannotRestrict = process.platform === "win32" || process.getuid?.() === 0;

let sandbox;
before(async () => { sandbox = await realpath(await mkdtemp(join(tmpdir(), "blyss-test-"))); });
after(() => rm(sandbox, { recursive: true, force: true }));

// A group of tests, which deletes its websites once it is done: all of them together could fill a small /tmp.
function describe(name, tests) {
  group(name, () => {
    tests();
    // The last hook of the group, which runs once its servers have stopped.
    after(async () => {
      for (const entry of await readdir(sandbox)) await rm(join(sandbox, entry), { recursive: true, force: true });
    });
  });
}

function run(args, cwd, env = process.env) {
  return spawnSync(process.execPath, [cli, ...args], { cwd, encoding: "utf8", env });
}

// Builds a website with the starter's own texts, always with marked: the experimental reader is tested with the texts
// of the tests, so that a change to the starter's cannot fail it.
function buildStarter(site) {
  return run(["build"], site, { ...process.env, BLYSS_MARKDOWN: "marked" });
}

// Creates a website with blyss init, whose texts are those of the tests: they stay as they are when the starter's change.
async function createSite(site) {
  const result = run(["init", site], sandbox);
  assert.equal(result.status, 0, result.stderr);
  await useTestContent(site);
}

async function listFiles(directory) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  return entries.filter(entry => entry.isFile())
    .map(entry => relative(directory, join(entry.parentPath, entry.name)).split(sep).join("/"))
    .sort();
}

// Those of a directory of the starter that Blyss reads and copies: none that the operating system has written there,
// as the Finder of macOS does into each folder that it shows.
async function listStarterFiles(directory) {
  return (await listFiles(directory)).filter(file => !isSystemFile(file));
}

async function starterFiles() {
  return (await listStarterFiles(starter)).map(file => file === "gitignore" ? ".gitignore" : file).sort();
}

async function contentPosts(language) {
  const directory = join(content, language, "posts");
  return Promise.all((await listStarterFiles(directory)).filter(file => file.endsWith(".md")).map(async file => {
    const { metadata, markdown } = parseFrontMatter(await readFile(join(directory, file), "utf8"));
    const parent = posix.dirname(file);
    const slug = posix.join(parent === "." ? "" : parent, metadata.slug || basename(file, ".md"));
    return { file, slug, metadata, markdown };
  })).then(posts => posts.filter(post => post.metadata.draft !== "true"));
}

const englishPosts = await contentPosts("en");
const germanPosts = await contentPosts("de");
const englishPost = englishPosts.find(post =>
  post.metadata.translationKey && germanPosts.some(other => other.metadata.translationKey === post.metadata.translationKey));
const germanPost = germanPosts.find(post => post.metadata.translationKey === englishPost.metadata.translationKey);
const { default: starterConfig } = await import(pathToFileURL(join(starter, "blyss.config.js")).href);
// The pages that the texts of a language make in a website with the starter's configuration, as paths in public/: one
// for each page, post and doc that is no draft, with its section and its translationKey, and the lists of the posts and
// of the tags, each with a page for every pageSize of its texts.
async function readPages(texts, language) {
  const directory = join(texts, language);
  const pageSize = starterConfig.pagination?.pageSize ?? 10;
  const pages = [];
  let posts = 0;
  // Every language with a text has the lists, even without a post: its 404 page counts as well.
  let published = false;
  // The number of texts with each tag, by its slug.
  const tags = new Map();
  for (const section of ["pages", "posts", "books"]) {
    const files = await listStarterFiles(join(directory, section)).catch(error => error.code === "ENOENT" ? [] : Promise.reject(error));
    for (const file of files.filter(file => file.endsWith(".md"))) {
      const frontMatter = parseFrontMatter(await readFile(join(directory, section, file), "utf8"));
      const { metadata } = frontMatter;
      if (metadata.draft === "true") continue;
      published = true;
      if (section === "pages" && file === "404.md") continue;
      const name = basename(file, ".md");
      // An index.md is the page of its directory, whatever its slug; a post has no such page.
      const isIndex = section !== "posts" && name === "index";
      const parts = [section, ...posix.dirname(file).split("/").filter(part => part !== "."), ...isIndex ? [] : [metadata.slug || name]];
      if (section === "pages" && parts.length === 1) parts.shift();
      pages.push({ path: `${language}/${parts.map(part => `${part}/`).join("")}index.html`, section, translationKey: metadata.translationKey });
      if (section === "posts") posts += 1;
      for (const tag of parseTags(listOrValue(frontMatter, "tags"), language, file)) tags.set(tag.slug, (tags.get(tag.slug) ?? 0) + 1);
    }
  }
  // The first page of a list keeps its path; the further ones add page/<n>/.
  const paged = (path, count) => Array.from({ length: Math.ceil(count / pageSize) }, (_, index) => index ? `${path}page/${index + 1}/` : path);
  const lists = published ? [...paged("posts/", Math.max(posts, 1)), "tags/", ...[...tags].flatMap(([tag, count]) => paged(`tags/${tag}/`, count))]
    .map(path => `${language}/${path}index.html`) : [];
  return [...pages, ...lists.map(path => ({ path, section: "lists" }))];
}

// The HTML of a page without its button "Copy Markdown", which copies the text as it is written.
const withoutCopy = html => html.replace(/\s*<div class="copy-markdown"[\s\S]*?<\/div>/, "");

const contentPages = { en: await readPages(content, "en"), de: await readPages(content, "de") };
// The doc of the German books that lies deepest within its sections.
const deepGermanDoc = contentPages.de.filter(page => page.section === "books")
  .sort((a, b) => b.path.split("/").length - a.path.split("/").length)[0].path;
// The first book in the order of blyss.config.js, as blyss new doc chooses it: the tests of the docs use it.
const contentBooks = orderBooks(starterConfig.books ?? [], [...contentPages.en, ...contentPages.de]
  .filter(page => page.section === "books").map(page => page.path.split("/")[2]));
const [firstBook] = contentBooks;
// The line of books in the starter's blyss.config.js, and the label of its link "blyss:books" in the top bar.
const booksSetting = `books: [${(starterConfig.books ?? []).map(book => `"${book}"`).join(", ")}],`;
const booksLabel = starterConfig.mainNavigation.find(link => link.translationKey === "blyss:books")?.label;
const sliderPost = englishPosts.find(post => post.markdown.includes("```{componentSlider}"));

// The title, description, subtitle and section headings of a text, as the pages show them.
function wordingOf(source, heading = /^### (.+)$/gm) {
  const field = name => escapeHtml(source.match(new RegExp(`^${name}: (.*)$`, "m"))?.[1] ?? "");
  return { title: field("title"), description: field("description"), subtitle: field("subtitle"),
    headings: [...source.matchAll(heading)].map(match => escapeHtml(match[1])) };
}

// Those of a text of the tests.
async function contentText(language, ...file) {
  const source = await readFile(join(content, language, ...file), "utf8");
  return wordingOf(source, file.at(-1) === "footer.md" ? /^#### (.+)$/gm : undefined);
}

// The cards that a region of the content, the hero or the overlay, shows outside its comments: the title of the
// nearest heading above their {grid}, a ### one, and the titles of its {card}s. Other blocks can stand between the two.
async function contentCards(language, region) {
  const source = (await readFile(join(content, language, `${region}.md`), "utf8")).replace(/^<!--\n[\s\S]*?\n-->$/gm, "");
  const [grid] = source.match(/^### .+\n(?:(?!#{1,6} ).*\n)*?(:{4,})\{grid\}[^\n]*\n[\s\S]*?\n\1$/m) ?? [];
  assert.ok(grid, `the cards of ${language}/${region}.md`);
  return { title: escapeHtml(grid.match(/^### (.+)$/m)[1]), cards: [...grid.matchAll(/^:{3}\{card\} (.+)$/gm)].map(match => escapeHtml(match[1])) };
}

// Those of the block that shows a component in a region of the content, the hero or the overlay.
async function contentBlock(language, region, component) {
  const source = await readFile(join(content, language, `${region}.md`), "utf8");
  const [block] = source.match(new RegExp(`^\`\`\`\\{${component}\\}\\n[\\s\\S]*?^\`\`\`$`, "m")) ?? [];
  assert.ok(block, `${component} in ${language}/${region}.md`);
  return wordingOf(block);
}

// Shows a component in a region of a website, the hero or the overlay, as it is: with an empty block.
async function showInRegion(site, region, component) {
  for (const language of ["en", "de"]) {
    const file = join(site, "_content", language, `${region}.md`);
    await writeFile(file, `${await readFile(file, "utf8")}\n\`\`\`{${component}}\n\`\`\`\n`);
  }
}

// Shows every component that the regions of a website hide: each of their blocks stands alone in a comment of its own.
// Returns the number of regions that hid one.
async function showHiddenBlocks(site) {
  let count = 0;
  for (const file of await listFiles(join(site, "_content"))) {
    if (!/^[^/]+\/(?:hero|overlay)\.md$/.test(file)) continue;
    const path = join(site, "_content", file);
    const source = await readFile(path, "utf8");
    const shown = source.replace(/^<!--\n(```\{\w+\}\n(?:(?!```|.*--!?>[ \t]*$).*\n)*```)\n-->$/gm, "$1");
    if (shown === source) continue;
    await writeFile(path, shown);
    count += 1;
  }
  return count;
}

async function emptyDirectory(name) {
  const path = join(sandbox, name);
  await mkdir(path, { recursive: true });
  return path;
}

async function freePort() {
  const probe = createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const { port } = probe.address();
  probe.close();
  await once(probe, "close");
  return port;
}

// Waits until check holds, as for what a watching server does in its own time; what names it in the failure.
async function until(check, what) {
  const end = Date.now() + 20_000;
  while (!await check()) {
    assert.ok(Date.now() < end, `Waited in vain for ${typeof what === "function" ? what() : what}.`);
    await new Promise(resolve => setTimeout(resolve, 50));
  }
}

// Runs check with the base URL of blyss serve --watch for site, once its first build is done, and with a function
// that returns what the server has written by then; then stops the server. env adds to the environment of the server.
async function whileWatching(site, check, env = {}) {
  const port = await freePort();
  const server = spawn(process.execPath, [cli, "serve", "--watch", "--port", String(port)], { cwd: site, env: { ...process.env, ...env } });
  const exited = once(server, "exit");
  let output = "";
  for (const stream of [server.stdout, server.stderr]) stream.on("data", chunk => { output += chunk; });
  try {
    await until(() => output.includes("Rebuilt:"), () => `the first build of blyss serve --watch, which wrote: ${output}`);
    await check(`http://127.0.0.1:${port}`, () => output);
  } finally {
    server.kill();
    await exited;
  }
}

// Runs check with the base URL of blyss serve for site, then stops the server; returns what it wrote to stderr.
async function whileServing(site, check) {
  const port = await freePort();
  const server = spawn(process.execPath, [cli, "serve"], { cwd: site, env: { ...process.env, PORT: String(port) } });
  const exited = once(server, "exit");
  let stderr = "";
  server.stderr.on("data", chunk => { stderr += chunk; });
  try {
    await new Promise((resolve, reject) => {
      let stdout = "";
      server.stdout.on("data", chunk => {
        stdout += chunk;
        if (stdout.includes(`Blyss is serving public/ on port ${port}`)) resolve();
      });
      exited.then(() => reject(new Error(`blyss serve exited early: ${stderr}`)), reject);
    });
    await check(`http://127.0.0.1:${port}`);
  } finally {
    server.kill();
  }
  await exited;
  return stderr;
}

describe("blyss", () => {
  test("shows its commands for --help and its version for --version", () => {
    for (const args of [["--help"], ["-h"], ["build", "--help"]]) {
      const result = run(args, sandbox);
      assert.equal(result.status, 0, args.join(" "));
      assert.match(result.stdout, /^Usage: blyss init \[--starter <name\|path>\] \[directory\]\n {31}\S.+\n {7}blyss new .+\n {31}\S.+\n {7}blyss check .+\n {7}blyss build .+\n {7}blyss serve .+\n {31}\S.+\n {7}blyss --help .+\n {7}blyss --version .+\n$/);
      assert.equal(result.stderr, "");
    }
    for (const flag of ["--version", "-v"]) {
      const result = run([flag], sandbox);
      assert.equal(result.status, 0, flag);
      assert.equal(result.stdout, `${blyss.version}\n`);
    }
  });

  test("refuses a missing or unknown command and arguments of build and serve, and names the commands", async () => {
    const cwd = await emptyDirectory("commands");
    for (const [args, problem] of [[[], "Blyss needs a command."], [["bild"], "Unknown command: bild"],
      [["build", "now"], "Unexpected argument: now"], [["serve", "--verbose"], "Unexpected argument: --verbose"], [["serve", "--port"], "--port needs a value."],
      [["serve", "--port", "http"], 'Cannot use --port "http".'], [["serve", "--hostbind", " "], 'Cannot use --hostbind " ".']]) {
      const result = run(args, cwd);
      assert.equal(result.status, 1, args.join(" "));
      assert.ok(result.stderr.startsWith(`${problem}\nUsage: blyss init [--starter <name|path>] [directory]\n`), result.stderr);
      assert.equal(result.stdout, "");
    }
    assert.deepEqual(await readdir(cwd), []);
  });
});

describe("blyss init <new-directory>", () => {
  let result;
  let site;
  before(() => {
    site = join(sandbox, "new", "site");
    result = run(["init", join("new", "site")], sandbox);
  });

  test("creates the complete starter", async () => {
    assert.equal(result.status, 0, result.stderr);
    const files = await starterFiles();
    assert.deepEqual(await listFiles(site), files);
    for (const file of files.filter(file => file !== "package.json")) {
      const source = join(starter, file === ".gitignore" ? "gitignore" : file);
      assert.equal(await readFile(join(site, file), "utf8"), await readFile(source, "utf8"), file);
    }
  });

  test("prints the destination and next steps", () => {
    assert.equal(result.stdout, `Created a lean Blyss website in ${site}.\n\nNext steps:\n` +
      `  cd ${join("new", "site")}\n  npm install\n  npm run build\n  npm run start\n`);
  });

  test("greets a terminal with a banner above that message", { skip: noTerminal && "needs script of util-linux" }, async () => {
    const command = `"${process.execPath}" "${cli}" init "${join(sandbox, "terminal")}"`;
    const terminal = spawnSync("script", ["-qec", command, "/dev/null"], { encoding: "utf8" });
    assert.equal(terminal.status, 0, terminal.stdout);
    const output = terminal.stdout.replaceAll("\r\n", "\n");
    const { name, version } = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
    assert.match(output, /^\n╭─+╮\n(?:│ .+ │\n){8}╰─+╯\n\nCreated a lean Blyss website in /);
    assert.ok(output.includes(`NPM package: ${name} ${version}`));
    const frame = output.split("\n\n")[0].trim().split("\n");
    assert.ok(frame.every(line => line.length === frame[0].length), "a frame of even width");
  });

  test("copies dotfiles such as .gitignore", async () => {
    const gitignore = await readFile(join(site, ".gitignore"), "utf8");
    for (const pattern of ["node_modules/", "public/", "*.log", ".DS_Store"]) {
      assert.ok(gitignore.split("\n").includes(pattern), pattern);
    }
  });

  test("keeps the images and media of the starter in blyss/, apart from those of the authors", async () => {
    for (const type of ["img", "media"]) {
      const files = await listStarterFiles(join(starter, "static", "assets", type));
      assert.deepEqual(files.filter(file => !file.startsWith("blyss/")), []);
    }
  });

  test("leaves no replacement tokens in package.json", async () => {
    assert.doesNotMatch(await readFile(join(site, "package.json"), "utf8"), /__[A-Z_]+__/);
  });

  test("depends on the running Blyss version and its Node.js range", async () => {
    const sitePackage = JSON.parse(await readFile(join(site, "package.json"), "utf8"));
    assert.equal(sitePackage.name, "site");
    assert.equal(sitePackage.dependencies[blyss.name], `^${blyss.version}`);
    assert.equal(sitePackage.engines.node, blyss.engines.node);
  });
});

describe("blyss init", () => {
  test("accepts an existing empty directory", async () => {
    const site = await emptyDirectory("empty");
    const result = run(["init", site], sandbox);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(await listFiles(site), await starterFiles());
  });

  test("initializes an empty current working directory", async () => {
    const site = await emptyDirectory("current");
    const result = run(["init"], site);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, `Created a lean Blyss website in ${site}.\n\nNext steps:\n` +
      "  npm install\n  npm run build\n  npm run start\n");
    assert.deepEqual(await listFiles(site), await starterFiles());
  });

  test("accepts a directory that holds nothing but .git, which it leaves as it is", async () => {
    const site = await emptyDirectory("repository");
    await mkdir(join(site, ".git"));
    await writeFile(join(site, ".git", "HEAD"), "ref: refs/heads/main\n");
    const result = run(["init", site], sandbox);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(await listFiles(site), [".git/HEAD", ...await starterFiles()].sort());
    assert.equal(await readFile(join(site, ".git", "HEAD"), "utf8"), "ref: refs/heads/main\n");
  });

  test("refuses a non-empty directory or a file without changing it", async () => {
    const site = await emptyDirectory("occupied");
    await writeFile(join(site, "notes.txt"), "keep me");
    for (const destination of [site, join(site, "notes.txt")]) {
      const result = run(["init", destination], sandbox);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /^Cannot initialize .+: (the directory is not empty|it is not a directory)\./);
      assert.doesNotMatch(result.stderr, /\n\s+at /);
    }
    assert.deepEqual(await readdir(site), ["notes.txt"]);
    assert.equal(await readFile(join(site, "notes.txt"), "utf8"), "keep me");
  });

  test("rejects options and extra arguments", async () => {
    const cwd = await emptyDirectory("arguments");
    for (const args of [["init", "--force"], ["init", "one", "two"]]) {
      const result = run(args, cwd);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /^Unexpected argument: (--force|two)\nUsage: blyss init \[--starter/);
    }
    assert.deepEqual(await readdir(cwd), []);
  });

  test("copies a bundled starter by its name and a starter of your own by its path", async () => {
    const cwd = await emptyDirectory("starters");
    const lean = run(["init", "--starter", "lean", "lean"], cwd);
    assert.equal(lean.status, 0, lean.stderr);
    assert.match(lean.stdout, /^Created a lean Blyss website in /);
    assert.deepEqual(await listFiles(join(cwd, "lean")), await starterFiles());

    // A website in use as a starter: its repository, packages, output, output left by an interrupted build and links stay behind, and it gets a package.json.
    const own = join(cwd, "own");
    await cp(join(cwd, "lean"), own, { recursive: true });
    await rm(join(own, "package.json"));
    for (const file of [join(".git", "HEAD"), join("node_modules", "x", "index.js"), join("public", "index.html"),
      join(".blyss.deleting", "index.html"), join("static", ".blyss.deleting", "index.html")]) {
      await mkdir(dirname(join(own, file)), { recursive: true });
      await writeFile(join(own, file), "");
    }
    // Links stay behind, and the walk does not follow them: the package.json behind one is not read either.
    const outside = join(cwd, "outside");
    await mkdir(outside);
    await writeFile(join(outside, "package.json"), '{ "name": "outside" }\n');
    await symlink(join(cwd, "lean", "blyss.config.js"), join(own, "static", "link.js"));
    await symlink(outside, join(own, "static", "linked"), "dir");
    await symlink(cwd, join(own, "_content", "up"), "dir");
    await symlink(join(outside, "package.json"), join(own, "package.json"));
    const result = run(["init", "--starter", "./own", "copy"], cwd);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.startsWith(`Created a Blyss website from ${own} in `), result.stdout);
    assert.deepEqual(await listFiles(join(cwd, "copy")), await starterFiles());
    const sitePackage = JSON.parse(await readFile(join(cwd, "copy", "package.json"), "utf8"));
    assert.equal(sitePackage.name, "copy");
    assert.equal(sitePackage.dependencies[blyss.name], `^${blyss.version}`);

    // Its own package.json keeps the markers that Blyss does not know and gets those that it does.
    await rm(join(own, "package.json"));
    await writeFile(join(own, "package.json"), '{ "name": "__SITE_PACKAGE_NAME__", "scripts": { "tag": "echo __BUILD_TAG__" } }\n');
    const tagged = run(["init", "--starter", "./own", "tagged"], cwd);
    assert.equal(tagged.status, 0, tagged.stderr);
    assert.deepEqual(JSON.parse(await readFile(join(cwd, "tagged", "package.json"), "utf8")),
      { name: "tagged", scripts: { tag: "echo __BUILD_TAG__" } });
  });

  test("refuses a starter that it does not bundle, a directory without blyss.config.js and a destination in its starter", async () => {
    const cwd = await emptyDirectory("wrong-starters");
    await mkdir(join(cwd, "theme"));
    await writeFile(join(cwd, "theme", "blyss.config.js"), "export default {};\n");
    await mkdir(join(cwd, "folder", "package.json"), { recursive: true });
    await writeFile(join(cwd, "folder", "blyss.config.js"), "export default {};\n");
    await mkdir(join(cwd, "linked"));
    await symlink(join(cwd, "theme", "blyss.config.js"), join(cwd, "linked", "blyss.config.js"));
    await symlink(join(cwd, "theme"), join(cwd, "alias"));
    for (const [args, message] of [
      [["init", "--starter", "dark", "site"], 'Cannot use --starter "dark": Blyss bundles the starters "lean".\n'],
      [["init", "--starter", "./nowhere", "site"], "Cannot use --starter ./nowhere: it does not exist.\n"],
      [["init", "--starter", "./theme/blyss.config.js", "site"], "Cannot use --starter ./theme/blyss.config.js: it is not a directory.\n"],
      [["init", "--starter", ".", "site"], "Cannot use --starter .: it has no blyss.config.js.\n"],
      [["init", "--starter", "./folder", "site"], "Cannot use --starter ./folder: its package.json is a directory.\n"],
      [["init", "--starter", "./linked", "site"], "Cannot use --starter ./linked: it has no blyss.config.js.\n"],
      [["init", "--starter", "./theme", join("theme", "site")], `Cannot initialize ${join(cwd, "theme", "site")}: it lies in its starter, ${join(cwd, "theme")}.\n`],
      [["init", "--starter", "./theme", join("theme", "..copy")], `Cannot initialize ${join(cwd, "theme", "..copy")}: it lies in its starter, ${join(cwd, "theme")}.\n`],
      [["init", "--starter", "./theme", join("alias", "site")], `Cannot initialize ${join(cwd, "alias", "site")}: it lies in its starter, ${join(cwd, "theme")}.\n`],
      [["init", "--starter", "./alias", join("theme", "site")], `Cannot initialize ${join(cwd, "theme", "site")}: it lies in its starter, ${join(cwd, "alias")}.\n`]
    ]) {
      const result = run(args, cwd);
      assert.equal(result.status, 1, args.join(" "));
      assert.ok(result.stderr.startsWith(message), result.stderr);
    }
    assert.deepEqual((await readdir(cwd)).sort(), ["alias", "folder", "linked", "theme"]);
    assert.deepEqual(await readdir(join(cwd, "theme")), ["blyss.config.js"]);
  });

  test("derives npm-compatible package names from the directory", async () => {
    const cases = [
      ["My Blyss Site!", "my-blyss-site"],
      ["Über Straße", "uber-strasse"],
      [join("@acme", "site"), "@acme/site"],
      [join("@Acme", "Site"), "site"],
      ["http", "http-website"]
    ];
    for (const [index, [directory, expected]] of cases.entries()) {
      const cwd = await emptyDirectory(join("names", String(index)));
      assert.equal(run(["init", directory], cwd).status, 0, directory);
      const { name } = JSON.parse(await readFile(join(cwd, directory, "package.json"), "utf8"));
      assert.equal(name, expected);
      assert.match(name, validPackageName);
    }
  });

  const unreadableSkip = cannotRestrict ? "an unreadable starter file requires POSIX permissions and a non-root user" : false;
  test("removes only what it created when copying fails", { skip: unreadableSkip }, async () => {
    const copy = await emptyDirectory("unreadable-package");
    for (const path of ["package.json", "src", "starters"]) {
      await cp(join(root, path), join(copy, path), { recursive: true });
    }
    await chmod(join(copy, "starters", "lean", "templates", "post.html"), 0o000);
    const { init } = await import(pathToFileURL(join(copy, "src", "init", "init.js")).href);
    const failure = { name: "BlyssError", message: /^Cannot initialize .+:\n {2}EACCES: permission denied/ };

    await assert.rejects(init(sandbox, join("rollback", "new", "site")), failure);
    await assert.rejects(stat(join(sandbox, "rollback")), { code: "ENOENT" });

    const existing = await emptyDirectory("rollback-existing");
    await assert.rejects(init(sandbox, existing), failure);
    assert.deepEqual(await readdir(existing), []);
  });

  test("copies, reads and publishes no file that the operating system writes into a folder", async t => {
    // A copy of Blyss, and then the website that it creates, in folders that macOS and Windows have shown. The
    // content of ._index.md is that of such a file of macOS, which is no Markdown.
    const written = [".DS_Store", "._index.md", "Thumbs.db", "desktop.ini"];
    const strew = async directory => {
      for (const name of written) await writeFile(join(directory, name), "\u0000\u0005\u0016\u0007\u0000\u0002");
    };
    const isWritten = file => /(?:^|\/)(?:\.DS_Store|\._|Thumbs\.db|desktop\.ini)/.test(file);
    const folders = ["", "static", join("static", "assets"), join("components", "componentSlider"), join("_content", "en", "pages")];
    const copy = await emptyDirectory("system-files-package");
    for (const path of ["package.json", "src", "starters"]) {
      await cp(join(root, path), join(copy, path), { recursive: true });
    }
    for (const folder of folders) await strew(join(copy, "starters", "lean", folder));
    const { init } = await import(pathToFileURL(join(copy, "src", "init", "init.js")).href);
    const site = join(sandbox, "system-files");
    t.mock.method(console, "log", () => {});
    await init(sandbox, site);
    assert.deepEqual((await listFiles(site)).filter(isWritten), []);

    for (const folder of folders) await strew(join(site, folder));
    await mkdir(join(site, "static", ".well-known"));
    await writeFile(join(site, "static", ".well-known", "security.txt"), "Contact: mailto:security@example.com\n");
    const result = buildStarter(site);
    assert.equal(result.status, 0, result.stderr);
    const published = await listFiles(join(site, "public"));
    assert.deepEqual(published.filter(isWritten), []);
    assert.ok(published.includes(".well-known/security.txt"));
  });
});

// What holds for the starter whatever its texts are: these tests never expect a text, a component or a number of them.
describe("a generated starter", () => {
  let site;
  // Those of the starter as it is: its languages, the pages that its texts make and its not-found pages.
  let languages;
  let pages;
  let notFoundPages;
  before(async () => {
    site = join(sandbox, "starter");
    const created = run(["init", site], sandbox);
    assert.equal(created.status, 0, created.stderr);
    const result = buildStarter(site);
    assert.equal(result.status, 0, result.stderr);
    const texts = join(starter, "_content");
    languages = Object.keys(starterConfig.site.languages);
    pages = (await Promise.all(languages.map(async language => (await readPages(texts, language)).map(page => ({ ...page, language }))))).flat();
    notFoundPages = [];
    for (const language of languages) {
      const source = await readFile(join(texts, language, "pages", "404.md"), "utf8").catch(error => error.code === "ENOENT" ? undefined : Promise.reject(error));
      if (source !== undefined && parseFrontMatter(source).metadata.draft !== "true") notFoundPages.push(`${language}/404.html`);
    }
    if (notFoundPages.includes(`${starterConfig.site.defaultLanguage}/404.html`)) notFoundPages.push("404.html");
  });

  test("publishes a page for each text, and the files of the starter and of Blyss", async () => {
    const paths = pages.map(page => page.path);
    const placeholders = new Set();
    for (const directory of ["templates", "components"]) {
      for (const file of (await listStarterFiles(join(starter, directory))).filter(file => file.endsWith(".html"))) {
        for (const [, name] of (await readFile(join(starter, directory, file), "utf8")).matchAll(/{{(\w+)}}/g)) placeholders.add(name);
      }
    }
    assert.ok(placeholders.size);
    // A text may name a placeholder, as the docs on templates do, and its heading then stands in the contents as well.
    for (const file of (await listStarterFiles(join(starter, "_content"))).filter(file => file.endsWith(".md"))) {
      for (const [, name] of (await readFile(join(starter, "_content", file), "utf8")).matchAll(/{{(\w+)}}/g)) placeholders.delete(name);
    }
    // Static files are copied as they are; components publish the files of their directories but their templates,
    // their data files and what has a name that starts with a dot or an underscore, and the renderer of Blyss, which
    // the live demo asks for. The widgets are published at /widgets/, but not the sources of those that are finished.
    const componentFiles = (await listStarterFiles(join(starter, "components")))
      .filter(file => file.includes("/") && !/(?:^|\/)[._]/.test(file) && !/\.(?:html|data\.js)$/.test(file));
    const rendererFiles = Object.keys(await readRenderer()).map(file => `blyss-renderer/${file}`);
    // Each language has a feed of its posts, and each book one beside its start page: the feeds that the pages link.
    const feeds = (await listFiles(join(site, "public"))).filter(file => file.endsWith("/feed.xml"));
    const linked = new Set();
    for (const { path: page } of pages) {
      const html = await readFile(join(site, "public", page), "utf8");
      for (const [, href] of html.matchAll(/<link rel="alternate" type="application\/rss\+xml" title="[^"]+" href="\/([^"]+)">/g)) linked.add(href);
    }
    assert.deepEqual(feeds, [...linked].sort());
    for (const feed of feeds) assert.ok(languages.some(language => feed === `${language}/feed.xml`) || paths.includes(feed.replace(/feed\.xml$/, "index.html")), feed);
    assert.deepEqual(await listFiles(join(site, "public")), [...await listStarterFiles(join(starter, "static")),
      ...[...componentFiles, ...rendererFiles].map(file => `components/${file}`),
      ...(await listStarterFiles(join(starter, "widgets"))).filter(file => !/^(_shared|blyss\/sources)\//.test(file)).map(file => `widgets/${file}`), "sitemap.xml", "staticwebapp.config.json", ...paths,
      ...notFoundPages, ...feeds, "llms.txt", ...languages.flatMap(language => [`${language}/graph.jsonld`, `${language}/search.json`]),
      // The Markdown of each page, post and doc; the build makes the lists itself.
      ...pages.filter(page => page.section !== "lists").map(page => page.path.replace(/index\.html$/, "index.md"))].sort());
    for (const page of [...paths, ...notFoundPages]) {
      const html = await readFile(join(site, "public", page), "utf8");
      for (const [, name] of html.matchAll(/{{(\w+)}}/g)) assert.ok(!placeholders.has(name), `${page}: {{${name}}}`);
      const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
      assert.ok(Array.isArray(jsonLd["@graph"]), page);
      // Every node that the graph refers to, such as the start page of a doc's book, is in it, except the translations
      // of the page: they are in the graphs of their languages.
      const ids = new Set(jsonLd["@graph"].map(node => node["@id"]));
      const references = value => typeof value !== "object" || value === null ? []
        : Object.keys(value).length === 1 && value["@id"] ? [value["@id"]] : Object.entries(value).flatMap(([key, item]) => key === "workTranslation" ? [] : references(item));
      for (const id of references(jsonLd["@graph"])) assert.ok(ids.has(id), `${page}: ${id}`);
      // Only the not-found pages ask search engines to leave them out.
      assert.equal(html.includes('<meta name="robots" content="noindex">'), notFoundPages.includes(page), page);
    }
  });

  test("links each page, post and doc to its translations", async () => {
    const url = path => new URL(path.replace(/index\.html$/, ""), `${starterConfig.site.baseUrl}/`).href;
    for (const page of pages.filter(page => page.translationKey)) {
      const html = await readFile(join(site, "public", page.path), "utf8");
      const others = pages.filter(other => other !== page && other.translationKey === page.translationKey);
      for (const other of others) {
        assert.ok(html.includes(`hreflang="${other.language}" href="${escapeHtml(url(other.path))}"`), `${page.path}: ${other.path}`);
      }
      const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
      const isArticle = ({ section }) => ["posts", "books"].includes(section);
      const text = graph.find(node => node["@id"] === `${url(page.path)}#${isArticle(page) ? "article" : "webpage"}`);
      assert.deepEqual((text.workTranslation ?? []).map(node => node["@id"]).sort(),
        others.map(other => `${url(other.path)}#${isArticle(other) ? "article" : "webpage"}`).sort(), page.path);
    }
  });

  test("builds with every component that its regions hide, as their comments tell", async () => {
    const shown = join(sandbox, "starter-shown");
    assert.equal(run(["init", shown], sandbox).status, 0);
    if (!await showHiddenBlocks(shown)) return;
    const result = buildStarter(shown);
    assert.equal(result.status, 0, result.stderr);
  });

  test("marks every page with its kind and the layout of blyss.config.js", async () => {
    const { default: { layout } } = await import(pathToFileURL(join(site, "blyss.config.js")).href);
    const kindOf = { pages: "page", posts: "post", books: "book", lists: "list" };
    const kinds = Object.fromEntries(pages.map(page =>
      [page.path, page.path === `${page.language}/index.html` ? "home" : kindOf[page.section]]));
    for (const page of notFoundPages) kinds[page] = "not-found";
    for (const [path, kind] of Object.entries(kinds)) {
      const html = await readFile(join(site, "public", path), "utf8");
      const align = kind === "home" ? layout.alignHome : layout.alignOther;
      assert.ok(html.includes(`<body data-kind="${kind}" data-align="${align}" data-align-hero="${layout.alignHero}" ` +
        `data-align-overlay="${layout.alignOverlay}" style="--site-margin: ${layout.margin}; --hero-padding: ${layout.paddingHero}; ` +
        `--overlay-padding: ${layout.paddingOverlay}">`), path);
    }
  });

  test("ships the stylesheet and the font of the Temml version that writes the formulas", async () => {
    for (const file of ["Temml-Local.css", "Temml.woff2"]) {
      const shipped = await readFile(join(starter, "static", "assets", "temml", file));
      assert.ok(shipped.equals(await readFile(fileURLToPath(import.meta.resolve(`temml/dist/${file}`)))), file);
    }
  });
});

describe("a built website", () => {
  let site;
  // The website with every component that its hero and its overlay hide; the flower of the overlay has a petal more.
  let full;
  before(async () => {
    site = join(sandbox, "built");
    await createSite(site);
    await showInRegion(site, "hero", "componentSlider");
    const built = run(["build"], site);
    assert.equal(built.status, 0, built.stderr);
    full = join(sandbox, "built-full");
    await createSite(full);
    assert.equal(await showHiddenBlocks(full), 4);
    for (const language of ["en", "de"]) {
      const overlay = join(full, "_content", language, "overlay.md");
      const source = await readFile(overlay, "utf8");
      assert.ok(source.includes("petals: 4"));
      await writeFile(overlay, source.replace("petals: 4", "petals: 5"));
    }
    const result = run(["build"], full);
    assert.equal(result.status, 0, result.stderr);
  });

  test("leaves no placeholder of a template on any page", async () => {
    for (const directory of [site, full].map(site => join(site, "public"))) {
      for (const page of (await listFiles(directory)).filter(file => file.endsWith(".html"))) {
        const html = await readFile(join(directory, page), "utf8");
        assert.doesNotMatch(html.replace(/<code\b[^>]*>[\s\S]*?<\/code>/g, ""), /{{\w+}}/, page);
      }
    }
  });

  test("links a post to its translation, and shows the not-found page of each language", async () => {
    const post = await readFile(join(site, "public", "en", "posts", englishPost.slug, "index.html"), "utf8");
    assert.ok(post.includes(`<a lang="de" hreflang="de" href="/de/posts/${germanPost.slug}/">Deutsch</a>`));
    assert.equal(await readFile(join(site, "public", "404.html"), "utf8"), await readFile(join(site, "public", "en", "404.html"), "utf8"));
    assert.match(await readFile(join(site, "public", "de", "404.html"), "utf8"), /<h1>Seite nicht gefunden<\/h1>/);
  });

  test("configures Azure Static Web Apps like blyss serve", async () => {
    const { default: config } = await import(pathToFileURL(join(site, "blyss.config.js")).href);
    const azure = JSON.parse(await readFile(join(site, "public", "staticwebapp.config.json"), "utf8"));
    assert.deepEqual(azure.routes, [{ route: "/", redirect: `/${config.site.defaultLanguage}/`, statusCode: 302 }]);
    assert.ok((await stat(join(site, "public", azure.responseOverrides["404"].rewrite))).isFile());
  });

  test("shows the sections of footer.md as the columns of the footer of every page, from its #### headings", async () => {
    const columns = html => {
      const footer = html.slice(html.indexOf('<div class="footer-sections">'), html.indexOf("</footer>"));
      // The comment above the first #### heading makes no column of its own.
      assert.match(footer, /^<div class="footer-sections">\n<div>\n<h4>/);
      return [...footer.matchAll(/<div>\n<h4>([^<]+)<\/h4>/g)].map(match => match[1]);
    };
    for (const language of ["en", "de"]) {
      const { headings } = await contentText(language, "footer.md");
      assert.ok(headings.length > 1, language);
      for (const path of [`${language}/index.html`, `${language}/posts/index.html`, `${language}/books/${firstBook}/index.html`, `${language}/404.html`]) {
        assert.deepEqual(columns(await readFile(join(site, "public", path), "utf8")), headings, path);
      }
    }
  });

  test("renders the main navigation of blyss.config.js and marks the current page and the pages that hold it", async () => {
    const nav = async path => {
      const html = await readFile(join(site, "public", path, "index.html"), "utf8");
      return html.slice(html.indexOf('<nav aria-label="Main navigation">'), html.indexOf("</nav>") + "</nav>".length);
    };
    // With several books, "blyss:books" is a menu of their start pages, titled by its label.
    const englishBooks = [];
    for (const book of contentBooks) {
      const { title } = await contentText("en", "books", book, "index.md").catch(() => ({}));
      if (title !== undefined) englishBooks.push([book, title]);
    }
    const label = starterConfig.site.languages.en.labels[booksLabel];
    const books = englishBooks.length > 1
      ? `        <li><details>\n          <summary>${label}</summary>\n          <ul>\n` +
        englishBooks.map(([book, title]) => `            <li><a href="/en/books/${book}/">${title}</a></li>\n`).join("") +
        "          </ul>\n        </details></li>\n"
      : `        <li><a href="/en/books/${firstBook}/">${label ?? englishBooks[0][1]}</a></li>\n`;
    assert.equal(await nav("en/pages/about"), '<nav aria-label="Main navigation">\n      <ul>\n' +
      '        <li><a href="/en/">Home</a></li>\n        <li><a href="/en/posts/">Posts</a></li>\n' +
      '        <li><a href="/en/tags/">Tags</a></li>\n' + books +
      '        <li><a href="/en/pages/about/" aria-current="page">About</a></li>\n' +
      `        <li><a target=_blank rel=noopener href="https://github.com/Blooniverse/Blyss"><img src="/assets/img/blyss/github.svg" alt="${starterConfig.site.languages.en.labels.github}"></a></li>\n      </ul>\n    </nav>`);
    // The home page holds every page, but is current on itself only.
    const first = async directory => `en/${directory}/${(await readdir(join(site, "public", "en", directory), { withFileTypes: true }))
      .find(entry => entry.isDirectory() && entry.name !== "page").name}`;
    for (const [path, current] of [["en", '/en/" aria-current="page'], ["en/posts", '/en/posts/" aria-current="page'],
      [await first("posts"), '/en/posts/" aria-current="true'], [await first("tags"), '/en/tags/" aria-current="true'],
      [await first(`books/${firstBook}`), `/en/books/${firstBook}/" aria-current="true`]]) {
      assert.deepEqual((await nav(path)).match(/[^"]+" aria-current="[^"]+/g), [current], path);
    }
  });

  test("renders the home pages with a site header and the title and subtitle inside main", async () => {
    const { title, description, subtitle } = await contentText("en", "pages", "index.md");
    const english = (await readFile(join(site, "public", "en", "index.html"), "utf8")).replace(/>\s+</g, "><");
    assert.ok(english.includes(`<meta name="description" content="${description}">`));
    assert.ok(english.includes(`<header class="site-bar">`));
    assert.ok(english.includes(`<nav aria-label="Main navigation">`));
    assert.ok(english.includes(`</header><div class="page"><main><header><h1>${title}</h1><h2>${subtitle || description}</h2></header><article>`));
    assert.match(english, /<\/article><\/main><\/div><aside class="hero" aria-label="Highlights">.*<\/aside><section class="hero-after" [^>]*>.*<\/section><footer>/s);
    const german = await readFile(join(site, "public", "de", "index.html"), "utf8");
    const hero = await contentCards("de", "hero");
    for (const label of [`<h3>${hero.title}</h3>`,
      '<input type="search" aria-label="Suchen" placeholder="Suchen" ']) {
      assert.ok(german.includes(label), label);
    }
    assert.doesNotMatch(german, /<component-(?:gallery|flower|mermaid|flowchart|vega-lite) /);
    // The block of the gallery has no title, so only its name for screen readers shows; the block of the flower has one.
    const switchedOn = await readFile(join(full, "public", "de", "index.html"), "utf8");
    assert.match(switchedOn, /<component-gallery [^>]*aria-label="Galerie"[^>]*>\s*<div class="stage">/);
    const { title: heading } = await contentBlock("de", "hero", "componentFlower");
    assert.match(switchedOn, new RegExp(`<component-flower [^>]*aria-label="${heading}"[^>]*>\\s*<h3>${heading}</h3>`));
  });

  test("shows heroAfter.md after the hero of the home pages, its title as the heading, and on no other page", async () => {
    for (const language of ["en", "de"]) {
      const source = (await readFile(join(content, language, "heroAfter.md"), "utf8")).replace(/^<!--\n[\s\S]*?\n-->$/gm, "");
      const cards = [...source.matchAll(/^:{3}\{card\} (.+)$/gm)].map(match => escapeHtml(match[1]));
      const html = (await readFile(join(site, "public", language, "index.html"), "utf8")).replace(/>\s+</g, "><");
      const after = html.match(/<\/aside>(<section class="hero-after".*?<\/section>)<footer>/s)?.[1] ?? "";
      assert.ok(after.startsWith('<section class="hero-after" aria-labelledby="hero-after-title">' +
        `<h3 id="hero-after-title">${wordingOf(source).title}</h3>`), language);
      assert.deepEqual([...after.matchAll(/<p class="card-title">(?:<a [^>]*>)?(.+?)(?:<\/a>)?<\/p>/g)].map(match => match[1]), cards, language);
    }
    for (const path of ["en/pages/about/index.html", "de/posts/index.html", `en/books/${firstBook}/index.html`, "en/404.html"]) {
      assert.ok(!(await readFile(join(site, "public", path), "utf8")).includes('<section class="hero-after"'), path);
    }
  });

  test("shows the gallery of the overlay with its settings, its texts and its images, which load lazily and have a text each", async () => {
    const html = await readFile(join(full, "public", "de", "pages", "about", "index.html"), "utf8");
    assert.ok(html.includes('<component-gallery class="component" role="group" aria-label="Galerie" ' +
      'style="--height-overall: 8rem; --scale-center: 1.4; --height-expanded: 70; --speed-scrolling: 400ms; --speed-enlargement: 300ms; ' +
      '--font-size-text: 0.8">'));
    for (const label of ["Vorheriges Bild", "Nächstes Bild"]) assert.ok(html.includes(`<button type="button" aria-label="${label}">`), label);
    const images = [...html.matchAll(/<li><figure><img loading="lazy" src="\/(assets\/img\/blyss\/gallery\/[^"]+)" alt="[^"]+"><figcaption>[^\n]+<\/figcaption><\/figure><\/li>/g)]
      .map(match => match[1]);
    assert.equal(images.length, 7);
    for (const image of images) assert.ok((await stat(join(full, "public", image))).isFile(), image);
  });

  test("shows the flower of the hero with its colours, a button for each petal and the texts of its block, one for each petal", async () => {
    for (const [language, label] of [["en", "Petal"], ["de", "Blütenblatt"]]) {
      const { title, headings } = await contentBlock(language, "hero", "componentFlower");
      assert.equal(headings.length, 4, language);
      const html = await readFile(join(full, "public", language, "index.html"), "utf8");
      const flower = html.slice(html.indexOf("<component-flower "), html.indexOf("</component-flower>"));
      assert.ok(flower.startsWith('<component-flower class="component" role="group" aria-label="' + title + '" ' +
        'style="--hue-petals: 202; --hue-centre: 322; --hue-stem: 82; --petal-width: 0.9; --speed-falling: 3s; --speed-text: 3s; ' +
        '--speed-fading: 4s; --opacity-fallen: 0.2; --font-size-text: 0.6">'), language);
      assert.deepEqual([...flower.matchAll(/<button type="button" class="petal" style="--angle: ([\d.]+)deg" aria-label="([^"]+)" disabled><\/button>/g)]
        .map(match => match.slice(1)), [0, 90, 180, 270].map((angle, index) => [String(angle), `${label} ${index + 1}`]));
      assert.deepEqual([...flower.matchAll(/<li>\n<h3>([^<]+)<\/h3>\n<p>/g)].map(match => match[1]), headings, language);
      assert.equal(flower.match(/<span style="--lie: -?\d+deg"><\/span>/g).length, 4, language);
    }
  });

  test("shows every component of the content in its hero and in its overlay, once the comments around their blocks are gone", async () => {
    // The components that a region shows, in their order: the blocks that name them, outside comments.
    const shownIn = async (site, language, region) => [...(await readFile(join(site, "_content", language, `${region}.md`), "utf8"))
      .replace(/<!--[\s\S]*?-->/g, "").matchAll(/^```\{(component\w+|anywidget)\}.*$/gm)]
      .map(match => match[1].replace(/^anywidget$/, "componentAnywidget").replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`));
    const { default: { components: settings } } = await import(pathToFileURL(join(full, "blyss.config.js")).href);
    for (const [path, region] of [["en/index.html", "hero"], ["de/index.html", "hero"], ["en/pages/about/index.html", "overlay"],
      ["de/pages/about/index.html", "overlay"]]) {
      const language = path.slice(0, 2);
      const html = (await readFile(join(full, "public", path), "utf8")).match(new RegExp(`<aside class="${region}"[\\s\\S]*?</aside>`))[0];
      const shown = await shownIn(full, language, region);
      assert.deepEqual([...html.matchAll(/<(component-[a-z-]+) /g)].map(match => match[1]), shown, path);
      if (shown.includes("component-vega-lite")) assert.ok(html.includes(`data-library-vega="${settings.componentVegaLite.libraryVega}"`), path);
      assert.ok(shown.includes("component-mermaid"), path);
      // A diagram has the code of its block, whose arrows end no comment, and the libraries of blyss.config.js.
      const source = await readFile(join(full, "_content", language, `${region}.md`), "utf8");
      const block = source.match(/^```\{componentMermaid\}\n([\s\S]*?)^```$/m)[1];
      const diagram = html.slice(html.indexOf("<component-mermaid "), html.indexOf("</component-mermaid>"));
      assert.ok(diagram.includes(`data-library="${settings.componentMermaid.library}" data-theme="neutral"`), path);
      assert.ok(diagram.includes(`<pre tabindex="0">${escapeHtml(parseFrontMatter(block).markdown.trim())}`), path);
    }
    // As the content comes, its overlay shows the components whose blocks no comment holds.
    const overlay = (await readFile(join(site, "public", "en", "pages", "about", "index.html"), "utf8")).match(/<aside class="overlay"[\s\S]*?<\/aside>/)[0];
    assert.deepEqual([...overlay.matchAll(/<(component-[a-z-]+) /g)].map(match => match[1]), await shownIn(site, "en", "overlay"));
  });

  // A component without a block in the texts of the tests would never be shown, and so never be tested on a page.
  test("shows every component of the starter on a page of the test website, in each language", async () => {
    const components = (await listStarterFiles(join(starter, "components"))).map(file => file.split("/"))
      .filter(([name, file]) => file === `${name}.html`).map(([name]) => name);
    assert.ok(components.length);
    for (const language of ["en", "de"]) {
      const directory = join(full, "public", language);
      const pages = await Promise.all((await listFiles(directory)).filter(file => file.endsWith(".html"))
        .map(file => readFile(join(directory, file), "utf8")));
      // Each component has an element of its name, such as <component-slider> for componentSlider.
      const missing = components.filter(name => {
        const element = new RegExp(`<${name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)}[\\s>]`);
        return !pages.some(html => element.test(html));
      });
      assert.deepEqual(missing, [], `components that no page shows: give each a block in a text of test/content/${language}/, such as heroAfter.md`);
    }
  });

  test("gives the hero and the overlay each a component with settings of its own", async () => {
    const petals = async (path, region) => {
      const html = (await readFile(join(full, "public", path), "utf8")).match(new RegExp(`<aside class="${region}"[\\s\\S]*?</aside>`))[0];
      return html.match(/<button type="button" class="petal" /g).length;
    };
    assert.equal(await petals("en/index.html", "hero"), 4);
    assert.equal(await petals("en/pages/about/index.html", "overlay"), 5);
  });

  test("shows a component in a post that names it in an empty block or in one of its own, next to the overlay's", async () => {
    const html = await readFile(join(site, "public", "en", "posts", sliderPost.slug, "index.html"), "utf8");
    const [article, overlay] = html.split('<aside class="overlay"');
    const [empty] = article.match(/<component-slider [\s\S]*?<\/component-slider>/);
    assert.ok(!empty.includes("<h3>") && empty.includes(' aria-label="Slider">'), empty);
    const source = [...sliderPost.markdown.matchAll(/^```\{componentSlider\}\n[\s\S]*?^```$/gm)].at(-1)?.[0];
    assert.ok(source);
    const code = article.match(/<pre tabindex="0"><code class="language-markdown">([\s\S]*?)<\/code><\/pre>/);
    assert.ok(code);
    assert.equal(code[1].replace(/<\/?span[^>]*>/g, ""), escapeHtml(`${source}\n`));
    assert.ok(article.indexOf(code[0]) < article.indexOf('id="componentSlider-2-input"'));
    const { metadata } = parseFrontMatter(source.slice(source.indexOf("\n") + 1, -3));
    const value = Math.floor((Number(metadata.start) + Number(metadata.end)) / 2);
    assert.ok(article.includes(`<h3>${escapeHtml(metadata.title)}</h3>`));
    assert.ok(article.includes(`<input id="componentSlider-2-input" type="range" min="${metadata.start}" max="${metadata.end}" value="${value}" aria-label="${escapeHtml(metadata.title)}">`));
    // The slider of the overlay is a block of the overlay.md, with a title and a text of its own and with
    // steps that are described in its language alone.
    const own = await contentBlock("en", "overlay", "componentSlider");
    assert.ok(own.title && own.title !== metadata.title);
    assert.ok(overlay.includes(`<h3>${own.title}</h3>`));
    const text = html => html.match(/<\/ol>\n(<p>[\s\S]*?<\/p>)\s*<\/component-slider>/)?.[1];
    assert.ok(text(overlay) && text(article) && text(overlay) !== text(article));
    assert.ok(overlay.includes(`<input id="componentSlider-3-input" type="range" min="1" max="10000" value="5000" aria-label="${own.title}">`));
    assert.ok(overlay.includes('<li style="--position: 100%"><data value="10000">10000</data> <span>And Full</span></li>'));
    assert.equal(html.match(/ id="[^"]+"/g).length, new Set(html.match(/ id="[^"]+"/g)).size);
  });

  test("is served for a smoke test and terminates cleanly", { timeout: 15_000 }, async () => {
    const stderr = await whileServing(site, async base => {
      const home = await fetch(`${base}/`, { redirect: "manual" });
      await home.text();
      assert.equal(home.status, 302);
      assert.equal(home.headers.get("location"), "/en/");
      for (const [path, status] of [["/en/", 200], [`/de/posts/${germanPost.slug}/`, 200], ["/en/posts/", 200], ["/de/tags/", 200],
        [`/${deepGermanDoc.replace(/index\.html$/, "")}`, 200], ["/de/404.html", 200], ["/sitemap.xml", 200], ["/assets/css/main.css", 200], ["/assets/img/blyss/logo.svg", 200],
        ["/components/componentSlider/componentSlider.js", 200], ["/components/componentSlider/componentSlider.html", 404],
        ["/components/componentSlider/componentSlider.data.js", 404], ["/missing/", 404]]) {
        const response = await fetch(base + path);
        await response.text();
        assert.equal(response.status, status, path);
      }
      const font = await fetch(`${base}/assets/temml/Temml.woff2`);
      await font.arrayBuffer();
      assert.equal(font.headers.get("content-type"), "font/woff2");
      const missing = await fetch(`${base}/de/missing/`);
      assert.equal(missing.status, 404);
      assert.equal(missing.headers.get("content-type"), "text/html; charset=utf-8");
      assert.match(await missing.text(), /<h1>Page not found<\/h1>/);

      await rm(join(site, "public", "404.html"));
      const plain = await fetch(`${base}/missing/`);
      assert.equal(plain.status, 404);
      assert.equal(await plain.text(), "404 Not Found");
    });
    assert.equal(stderr, "");
  });
});

describe("blyss serve", () => {
  let site;
  before(async () => {
    site = join(sandbox, "served");
    await createSite(site);
    assert.equal(run(["build"], site).status, 0);
  });

  test("names no file outside public/, not even on another drive of Windows", () => {
    assert.equal(fileFor("/site/public", "/en/index.html", posix), "/site/public/en/index.html");
    assert.equal(fileFor("/site/public", "/../blyss.config.js", posix), undefined);
    assert.equal(fileFor("C:\\site\\public", "/en/index.html", win32), "C:\\site\\public\\en\\index.html");
    for (const pathname of ["/../blyss.config.js", "/en/..\\..\\blyss.config.js", "/D:/notes.txt", "/d:\\notes.txt", "\\\\D:\\notes.txt"]) {
      assert.equal(fileFor("C:\\site\\public", pathname, win32), undefined, pathname);
    }
  });

  test("answers 404 for a file that it cannot read and keeps serving", { skip: cannotRestrict && "an unreadable file requires POSIX permissions and a non-root user", timeout: 15_000 }, async () => {
    const file = join(site, "public", "unreadable.txt");
    await writeFile(file, "Text.");
    await chmod(file, 0o000);
    const stderr = await whileServing(site, async base => {
      for (const [path, status] of [["/unreadable.txt", 404], ["/en/", 200]]) {
        const response = await fetch(base + path);
        await response.text();
        assert.equal(response.status, status, path);
      }
    });
    assert.equal(stderr, "");
  });

  test("leads a directory that is requested without its final slash to its page, never to another host", { timeout: 15_000 }, async () => {
    const stderr = await whileServing(site, async base => {
      for (const [path, location] of [["/en", "/en/"], ["/de/posts?page=2", "/de/posts/?page=2"], [`/en/posts/${englishPost.slug}`, `/en/posts/${englishPost.slug}/`]]) {
        const response = await fetch(base + path, { redirect: "manual" });
        await response.text();
        assert.equal(response.status, 302, path);
        assert.equal(response.headers.get("location"), location, path);
      }
      // A directory without a page, a file and a missing path are answered as they are.
      for (const [path, status] of [["/assets", 404], ["/assets/css/main.css", 200], ["/en/missing", 404]]) {
        const response = await fetch(base + path, { redirect: "manual" });
        await response.text();
        assert.equal(response.status, status, path);
      }
      // fetch would resolve this path itself, so the request is written as it is: a redirect to //en/ would lead to
      // the host "en".
      const answer = await new Promise((resolve, reject) => {
        const socket = connect(Number(new URL(base).port), "127.0.0.1", () => {
          socket.write("GET /.//en HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n");
        });
        let received = "";
        socket.setEncoding("utf8").on("data", chunk => { received += chunk; }).on("end", () => resolve(received)).on("error", reject);
      });
      assert.ok(answer.startsWith("HTTP/1.1 302 "), answer);
      assert.match(answer, /\r\nLocation: \/en\/\r\n/);
    });
    assert.equal(stderr, "");
  });

  test("reads one range of bytes from the header Range, and leaves several and malformed ones to the whole file", () => {
    for (const [header, range] of [
      ["bytes=0-99", { start: 0, end: 99 }], ["bytes=100-", { start: 100, end: 999 }], ["bytes=-100", { start: 900, end: 999 }],
      ["bytes=900-2000", { start: 900, end: 999 }], ["bytes=-2000", { start: 0, end: 999 }],
      [undefined, undefined], ["bytes=-", undefined], ["bytes=0-1,5-9", undefined], ["items=0-9", undefined], ["bytes=9-0", undefined],
      ["bytes=1000-", null], ["bytes=-0", null]
    ]) {
      assert.deepEqual(rangeOf(header, 1000), range, header);
    }
  });

  test("sends a video with its content type, and the part of it that a range asks for", { timeout: 15_000 }, async () => {
    const path = "/assets/media/blyss/books/demo/dawn.mp4";
    const file = await readFile(join(site, "public", path));
    const stderr = await whileServing(site, async base => {
      const whole = await fetch(base + path);
      assert.equal(whole.status, 200);
      assert.equal(whole.headers.get("content-type"), "video/mp4");
      assert.equal(whole.headers.get("accept-ranges"), "bytes");
      assert.ok(Buffer.from(await whole.arrayBuffer()).equals(file));
      const part = await fetch(base + path, { headers: { Range: "bytes=10-19" } });
      assert.equal(part.status, 206);
      assert.equal(part.headers.get("content-range"), `bytes 10-19/${file.length}`);
      assert.ok(Buffer.from(await part.arrayBuffer()).equals(file.subarray(10, 20)));
      const beyond = await fetch(base + path, { headers: { Range: `bytes=${file.length}-` } });
      assert.equal(beyond.status, 416);
      assert.equal(beyond.headers.get("content-range"), `bytes */${file.length}`);
      assert.equal(await beyond.text(), "");
      // A HEAD describes the whole file, as does a GET with If-Range, whose validator the server does not check.
      const head = await fetch(base + path, { method: "HEAD", headers: { Range: "bytes=10-19" } });
      assert.equal(head.status, 200);
      assert.equal(head.headers.get("content-length"), String(file.length));
      const ifRange = await fetch(base + path, { headers: { Range: "bytes=10-19", "If-Range": '"stale"' } });
      assert.equal(ifRange.status, 200);
      assert.equal((await ifRange.arrayBuffer()).byteLength, file.length);
      // A missing file is no range of the page that answers it.
      const missing = await fetch(`${base}/missing.mp4`, { headers: { Range: "bytes=0-9" } });
      assert.equal(missing.status, 404);
      assert.ok((await missing.text()).length > 10);
    });
    assert.equal(stderr, "");
  });

  test("keeps serving when visitors leave before their answer starts", { timeout: 30_000 }, async () => {
    const stderr = await whileServing(site, async base => {
      const port = Number(new URL(base).port);
      // Whether a visitor leaves while the server opens the file is a matter of timing, so many do.
      for (let visit = 0; visit < 500; visit += 1) {
        const socket = connect(port, "127.0.0.1").on("error", () => {});
        const closed = new Promise(resolve => { socket.on("close", resolve); });
        socket.on("connect", () => {
          socket.write("GET /assets/css/main.css HTTP/1.1\r\nHost: localhost\r\n\r\n");
          setImmediate(() => socket.resetAndDestroy());
        });
        await closed;
      }
      const response = await fetch(`${base}/en/`);
      assert.equal(response.status, 200);
      await response.text();
    });
    assert.equal(stderr, "");
  });

  test("answers the requests that read, GET and HEAD, and no other", { timeout: 15_000 }, async () => {
    const stderr = await whileServing(site, async base => {
      const head = await fetch(`${base}/en/`, { method: "HEAD" });
      assert.equal(head.status, 200);
      assert.equal(await head.text(), "");
      for (const method of ["POST", "PUT", "DELETE"]) {
        const response = await fetch(`${base}/en/`, { method });
        assert.equal(response.status, 405, method);
        assert.equal(response.headers.get("allow"), "GET, HEAD", method);
        assert.equal(await response.text(), "");
      }
    });
    assert.equal(stderr, "");
  });

  test("listens on 127.0.0.1 unless an option, BLYSS_HOSTBIND or server.hostBind names another address", () => {
    const config = { server: { hostBind: "192.168.1.2", fallbackPort: 4000 } };
    assert.deepEqual(listenAddress({}, {}, {}), { hostBind: "127.0.0.1", port: 3000 });
    assert.deepEqual(listenAddress(config, {}, {}), { hostBind: "192.168.1.2", port: 4000 });
    // An empty variable, as a compose.yaml passes on for one that is not set, counts as unset.
    assert.deepEqual(listenAddress(config, {}, { BLYSS_HOSTBIND: "", PORT: "" }), { hostBind: "192.168.1.2", port: 4000 });
    assert.deepEqual(listenAddress(config, {}, { BLYSS_HOSTBIND: "0.0.0.0", PORT: "5000" }), { hostBind: "0.0.0.0", port: 5000 });
    assert.deepEqual(listenAddress(config, { hostBind: "::1", port: 6000 }, { BLYSS_HOSTBIND: "0.0.0.0", PORT: "5000" }),
      { hostBind: "::1", port: 6000 });
    assert.throws(() => listenAddress({ server: { hostBind: 127 } }, {}, {}), /^BlyssError: Cannot use server\.hostBind 127: /);
  });

  test("takes its address and port from the command line before the environment", { timeout: 15_000 }, async () => {
    const port = await freePort();
    const server = spawn(process.execPath, [cli, "serve", "--hostbind", "127.0.0.1", "--port", String(port)],
      { cwd: site, env: { ...process.env, BLYSS_HOSTBIND: "0.0.0.0", PORT: "1" } });
    const exited = once(server, "exit");
    try {
      let stdout = "";
      for await (const chunk of server.stdout) {
        stdout += chunk;
        if (stdout.includes("\n")) break;
      }
      assert.equal(stdout, `Blyss is serving public/ on port ${port} of 127.0.0.1: http://127.0.0.1:${port}/\n`);
      assert.equal((await fetch(`http://127.0.0.1:${port}/`, { redirect: "manual" })).status, 302);
    } finally {
      server.kill();
    }
    await exited;
  });

  test("greets a terminal with the banner before it serves", { skip: noTerminal && "needs script of util-linux", timeout: 15_000 }, async () => {
    const port = await freePort();
    const server = spawn("script", ["-qec", `"${process.execPath}" "${cli}" serve --port ${port}`, "/dev/null"], { cwd: site });
    const exited = once(server, "exit");
    server.stdout.setEncoding("utf8");
    try {
      let stdout = "";
      for await (const chunk of server.stdout) {
        stdout += chunk;
        if (/Blyss is serving[^\n]*\n/.test(stdout)) break;
      }
      assert.match(stdout.replaceAll("\r\n", "\n"), /^\n╭─+╮\n(?:│ .+ │\n){8}╰─+╯\n\nBlyss is serving public\//);
    } finally {
      server.kill();
    }
    await exited;
  });

  test("names an address that the computer does not have without a stack trace", () => {
    // 192.0.2.1 is reserved for documentation, so no computer has it.
    const result = spawnSync(process.execPath, [cli, "serve", "--hostbind", "192.0.2.1"], { cwd: site, encoding: "utf8" });
    assert.equal(result.status, 1);
    assert.equal(result.stderr, "Cannot serve on 192.0.2.1: this computer has no such address.\n" +
      "Set BLYSS_HOSTBIND or server.hostBind to one of its addresses, such as 127.0.0.1.\n");
  });

  test("names a port that is in use without a stack trace", { timeout: 15_000 }, async () => {
    await whileServing(site, async base => {
      const { port } = new URL(base);
      const second = spawnSync(process.execPath, [cli, "serve"], { cwd: site, encoding: "utf8", env: { ...process.env, PORT: port } });
      assert.equal(second.status, 1);
      assert.equal(second.stderr, `Cannot serve on port ${port}: the port is already in use.\n` +
        `Stop the program that uses it, or set the environment variable PORT to another port, such as ${Number(port) + 1}.\n`);
    });
  });
  test("says in the terminal and in the browser that a website has not been built yet", { timeout: 15_000 }, async () => {
    const unbuilt = join(sandbox, "unbuilt");
    await createSite(unbuilt);
    const hint = "There is no public/ yet. Build the website first: npm run build\n";
    const stderr = await whileServing(unbuilt, async base => {
      const response = await fetch(`${base}/en/`);
      assert.equal(response.status, 404);
      assert.equal(await response.text(), `404 Not Found\n\n${hint}`);
    });
    assert.equal(stderr, hint);
  });
});

describe("a page with quoted front matter", () => {
  test("takes the values between the quotes, also after a byte order mark", async () => {
    const site = join(sandbox, "quoted");
    await createSite(site);
    await writeFile(join(site, "_content", "en", "pages", "quoted.md"),
      '\uFEFF---\ntitle: "Quotes: \\"double\\""\nslug: \'in-quotes\'\ndescription: \'It\'\'s single\'\ntranslationKey: "quoted"\n---\n\nText.\n');
    await writeFile(join(site, "_content", "de", "pages", "zitiert.md"), "---\ntitle: Zitiert\ntranslationKey: quoted\n---\n\nText.\n");
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
    const html = await readFile(join(site, "public", "en", "pages", "in-quotes", "index.html"), "utf8");
    assert.ok(html.includes("<h1>Quotes: &quot;double&quot;</h1>"));
    assert.ok(html.includes('<meta name="description" content="It&#39;s single">'));
    assert.ok(html.includes('<li><a lang="de" hreflang="de" href="/de/pages/zitiert/">Deutsch</a></li>'));
  });
});

describe("a post with only the date of a change", () => {
  test("shows that date on its own, after the label of the change", async () => {
    const site = join(sandbox, "modified-only");
    await createSite(site);
    await writeFile(join(site, "_content", "en", "posts", "modified.md"), "---\ntitle: Modified\ndateModified: 2026-11-12\ntranslationKey: modified\n---\n\nText.\n");
    await writeFile(join(site, "_content", "de", "posts", "geaendert.md"), "---\ntitle: Geändert\ndateModified: 2026-11-12\ntranslationKey: modified\n---\n\nText.\n");
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
    const html = async (...path) => readFile(join(site, "public", ...path, "index.html"), "utf8");
    assert.ok((await html("en", "posts", "modified")).includes('<p>Updated <time datetime="2026-11-12">2026-11-12</time></p>'));
    assert.ok((await html("de", "posts", "geaendert")).includes('<p>Aktualisiert am <time datetime="2026-11-12">2026-11-12</time></p>'));
  });
});

describe("a website below a path", () => {
  let site;
  const page = (...path) => readFile(join(site, "public", ...path), "utf8");
  before(async () => {
    site = join(sandbox, "below");
    await createSite(site);
    await showInRegion(site, "hero", "componentSlider");
    // The website lies below /docs, hosts Mermaid itself and names its path in a template.
    const configFile = join(site, "blyss.config.js");
    const config = await readFile(configFile, "utf8");
    const library = 'library: "https://cdn.jsdelivr.net/npm/mermaid@12.3.0/dist/mermaid.esm.min.mjs"';
    assert.ok(config.includes('baseUrl: "https://example.com"') && config.includes(library));
    await writeFile(configFile, config.replace('baseUrl: "https://example.com"', 'baseUrl: "https://example.com/docs/"')
      .replace(library, 'library: "/assets/mermaid/mermaid.esm.min.mjs"'));
    const document = join(site, "templates", "document.html");
    await writeFile(document, (await readFile(document, "utf8")).replace("<body ", '<body data-base="{{basePath}}" '));
    await writeFile(join(site, "_content", "en", "pages", "paths.md"), "---\ntitle: Paths\n---\n\n[Posts](/en/posts/)\n\n" +
      "```{figure} /assets/img/blyss/logo.svg\n---\nalt: Logo\n---\nThe logo.\n```\n\n```mermaid\ngraph TD\n```\n");
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
  });

  test("starts the links and the files of every page with the path, and leaves its absolute URLs as they are", async () => {
    for (const file of (await listFiles(join(site, "public"))).filter(file => file.endsWith(".html"))) {
      const html = await page(file);
      assert.equal(html.match(/\s(?:href|src)="\/(?!docs\/)[^"]*"/), null, file);
      assert.doesNotMatch(html, /docs\/docs/, file);
    }
    const home = await page("en", "index.html");
    for (const expected of ['<link rel="canonical" href="https://example.com/docs/en/">', '<link rel="stylesheet" href="/docs/assets/css/main.css">',
      '<a class="logo" href="/docs/en/"><img src="/docs/assets/img/blyss/logo.svg"', '<li><a href="/docs/en/posts/">Posts</a></li>',
      '<script type="module" src="/docs/components/componentSlider/componentSlider.js"></script>', '<body data-base="/docs" ']) {
      assert.ok(home.includes(expected), expected);
    }
    // A link of the Markdown, the image of a figure, and the URL of a library in static/, which its component writes
    // into a data attribute.
    const paths = await page("en", "pages", "paths", "index.html");
    assert.ok(paths.includes('<a href="/docs/en/posts/">'));
    assert.ok(paths.includes('<img src="/docs/assets/img/blyss/logo.svg" '));
    assert.ok(paths.includes('data-library="/docs/assets/mermaid/mermaid.esm.min.mjs"'));
    assert.ok((await page("sitemap.xml")).includes("<loc>https://example.com/docs/en/</loc>"));
    assert.ok((await page("en", "feed.xml")).includes('<atom:link href="https://example.com/docs/en/feed.xml" rel="self"'));
  });

  test("is served below the path, to which / redirects", { timeout: 15_000 }, async () => {
    const stderr = await whileServing(site, async base => {
      for (const path of ["/", "/docs", "/docs/"]) {
        const response = await fetch(base + path, { redirect: "manual" });
        await response.text();
        assert.equal(response.status, 302, path);
        assert.equal(response.headers.get("location"), "/docs/en/", path);
      }
      for (const [path, status] of [["/docs/en/", 200], ["/docs/de/posts/", 200], ["/docs/assets/css/main.css", 200], ["/docs/missing/", 404],
        ["/en/", 404], ["/assets/css/main.css", 404]]) {
        const response = await fetch(base + path);
        await response.text();
        assert.equal(response.status, status, path);
      }
    });
    assert.equal(stderr, "");
  });
});

describe("a site with a third language and German as its default", () => {
  let site;
  let configFile;
  const frenchPostSlug = posix.join(posix.dirname(englishPost.slug), "bonjour-le-monde");
  const page = path => readFile(join(site, "public", path), "utf8");
  before(async () => {
    site = join(sandbox, "trilingual");
    await createSite(site);
    await showInRegion(site, "hero", "componentSlider");
    configFile = join(site, "blyss.config.js");
    const config = await readFile(configFile, "utf8");
    // French follows English, whose labels it takes but for the language switcher's, and gets a text for each slider step.
    const english = config.slice(config.indexOf("      en: {"), config.indexOf("      de: {"));
    const french = english.replace("en: {", "fr: {").replace('"English"', '"Français"').replace('locale: "en"', 'locale: "fr"')
      .replace('language: "Language"', 'language: "Langue"');
    await writeFile(configFile, config.replace('defaultLanguage: "en"', 'defaultLanguage: "de"')
      .replace("      de: {", `${french}      de: {`).replaceAll(', de: "', ', fr: "Étape", de: "'));
    // The French content copies the English one but for the title of the first post, which gets a slug of its own.
    await cp(join(site, "_content", "en"), join(site, "_content", "fr"), { recursive: true });
    const post = join(site, "_content", "fr", "posts", englishPost.file);
    await writeFile(post, (await readFile(post, "utf8")).replace(/^slug:.*\n/m, "")
      .replace(/^title:.*$/m, "title: Bonjour le monde\nslug: bonjour-le-monde"));
    // The French home page has no subtitle of its own, so it shows its description in its place.
    const frenchHome = join(site, "_content", "fr", "pages", "index.md");
    await writeFile(frenchHome, (await readFile(frenchHome, "utf8")).replace(/^subtitle:.*\n/m, ""));
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
  });

  // Builds the site with a changed blyss.config.js, runs check and restores the configuration.
  async function buildWith(change, check) {
    const config = await readFile(configFile, "utf8");
    await writeFile(configFile, change(config));
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      await check();
    } finally {
      await writeFile(configFile, config);
    }
  }

  test("builds every page of the third language with its labels and its component texts", async () => {
    const english = await listFiles(join(site, "public", "en"));
    assert.deepEqual(await listFiles(join(site, "public", "fr")), english.map(file => file.replace(englishPost.slug, frenchPostSlug)).sort());
    const home = await page("fr/index.html");
    assert.ok(home.includes('<nav aria-label="Langue">'));
    assert.ok(home.includes("<span>Étape</span>"));
    const { description } = await contentText("en", "pages", "index.md");
    assert.ok(home.includes(`<h2>${description}</h2>`));
    assert.doesNotMatch(home, /{{\w+}}/);
  });

  test("lists the languages in the order of site.languages", async () => {
    const post = await page(`en/posts/${englishPost.slug}/index.html`);
    const urls = { en: `/en/posts/${englishPost.slug}/`, fr: `/fr/posts/${frenchPostSlug}/`, de: `/de/posts/${germanPost.slug}/` };
    const switcher = post.slice(post.indexOf('<nav aria-label="Language">'));
    assert.deepEqual([...switcher.slice(0, switcher.indexOf("</nav>")).matchAll(/hreflang="(\w+)" href="([^"]+)"[^>]*>([^<]+)</g)]
      .map(match => match.slice(1)), [["en", urls.en, "English"], ["fr", urls.fr, "Français"], ["de", urls.de, "Deutsch"]]);
    // The translation in the default language, German, is x-default as well.
    const alternates = [...Object.entries(urls), ["x-default", urls.de]].map(([hreflang, url]) => [hreflang, `https://example.com${url}`]);
    assert.deepEqual([...post.matchAll(/<link rel="alternate" hreflang="([\w-]+)" href="([^"]+)">/g)].map(match => match.slice(1)), alternates);
    const sitemap = await page("sitemap.xml");
    const entry = sitemap.slice(sitemap.indexOf(`<loc>https://example.com${urls.fr}</loc>`)).split("</url>")[0];
    assert.deepEqual([...entry.matchAll(/hreflang="([\w-]+)" href="([^"]+)"/g)].map(match => match.slice(1)), alternates);
    const graph = JSON.parse(post.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    assert.deepEqual(graph.find(node => node["@type"] === "WebSite").inLanguage, ["en", "fr", "de"]);
  });

  test("redirects / to the default language and shows its not-found page", { timeout: 15_000 }, async () => {
    assert.equal(await page("404.html"), await page("de/404.html"));
    const stderr = await whileServing(site, async base => {
      const home = await fetch(`${base}/`, { redirect: "manual" });
      await home.text();
      assert.equal(home.status, 302);
      assert.equal(home.headers.get("location"), "/de/");
      const missing = await fetch(`${base}/fr/missing/`);
      assert.equal(missing.status, 404);
      assert.match(await missing.text(), /<h1>Seite nicht gefunden<\/h1>/);
    });
    assert.equal(stderr, "");
  });

  test("makes the first language the default if site.defaultLanguage is omitted", { timeout: 15_000 }, async () => {
    await buildWith(config => config.replace(/^ *defaultLanguage: .*\n/m, ""), async () => {
      assert.equal(await page("404.html"), await page("en/404.html"));
      assert.ok((await page(`de/posts/${germanPost.slug}/index.html`))
        .includes(`<link rel="alternate" hreflang="x-default" href="https://example.com/en/posts/${englishPost.slug}/">`));
      const stderr = await whileServing(site, async base => {
        const home = await fetch(`${base}/`, { redirect: "manual" });
        await home.text();
        assert.equal(home.headers.get("location"), "/en/");
      });
      assert.equal(stderr, "");
    });
  });

  test("hides the language switcher but keeps the alternates if site.languageSwitcher is false", async () => {
    await buildWith(config => config.replace("languageSwitcher: true", "languageSwitcher: false"), async () => {
      for (const path of [`en/posts/${englishPost.slug}/index.html`, "fr/index.html", "de/404.html"]) {
        const html = await page(path);
        assert.doesNotMatch(html, /<nav aria-label="(?:Language|Langue|Sprache)">/, path);
        assert.ok(html.includes('<link rel="alternate" hreflang="fr" href="https://example.com/fr/'), path);
        assert.doesNotMatch(html, /{{\w+}}/, path);
      }
    });
  });
});

describe("a site with several tagged posts", () => {
  let site;
  const page = path => readFile(join(site, "public", path, "index.html"), "utf8");
  const main = async path => {
    const html = await page(path);
    return html.slice(html.indexOf("<main>"), html.indexOf("</main>"));
  };
  const postSlugs = async path => [...(await main(path)).matchAll(/href="\/\w+\/posts\/([^/"]+)\/"/g)].map(match => match[1]);
  // The posts of the cards of a list, and those of its index, by the year under which it lists them.
  const cardSlugs = async path => [...(await main(path)).matchAll(/<h2><a href="\/\w+\/posts\/([^/"]+)\/">/g)].map(match => match[1]);
  const indexOf = async path => {
    const html = await main(path);
    const index = html.slice(html.indexOf('<aside class="post-index">'), html.indexOf("</aside>"));
    return [...index.matchAll(/<details( open)?>\n<summary>([^<]+)<\/summary>\n([\s\S]*?)<\/details>/g)].map(([, open, year, list]) =>
      [`${year}${open ? " open" : ""}`, [...list.matchAll(/href="\/\w+\/posts\/([^/"]+)\/"/g)].map(match => match[1])]);
  };
  // The path of the start page of the one book of a language, such as en/books/blyss, beside which its feed lies.
  const bookOf = async language => {
    const feeds = (await listFiles(join(site, "public", language))).filter(file => file.endsWith("/feed.xml"));
    assert.ok(feeds.includes(`books/${firstBook}/feed.xml`), feeds.join(", "));
    return `${language}/books/${firstBook}`;
  };

  before(async () => {
    site = join(sandbox, "blog");
    await createSite(site);
    const configFile = join(site, "blyss.config.js");
    const config = await readFile(configFile, "utf8");
    assert.ok(config.includes("pageSize: 10"));
    await writeFile(configFile, config.replace("pageSize: 10", "pageSize: 2"));
    for (const language of ["en", "de"]) {
      const home = join(site, "_content", language, "pages", "index.md");
      // The English home page also names the directive in code, where it stays as it is written.
      const code = language === "en" ? "\nWrite `{recentPosts}` in a block of its own:\n\n````markdown\n```{recentPosts}\n```\n````\n" : "";
      await writeFile(home, `${await readFile(home, "utf8")}\n\`\`\`{recentPosts}\n\`\`\`\n${code}`);
      const directory = join(site, "_content", language, "posts");
      for (const file of await listFiles(directory)) if (file.endsWith(".md")) await rm(join(directory, file));
    }
    for (const [language, intro, style] of [["en", "fixture-intro", "fixture-style"], ["de", "fixture-intro-de", "fixture-style-de"]]) {
      const directory = join(site, "_content", language, "posts");
      await writeFile(join(directory, `${intro}.md`),
        "---\ntitle: Intro\ndate: 2026-11-10\ntranslationKey: fixture-intro\ntags: [Blyss, Markdown]\n---\n\nText.\n");
      await writeFile(join(directory, `${style}.md`),
        "---\ntitle: Style\ndate: 2026-11-12\ntranslationKey: fixture-style\ntags: [Blyss]\n---\n\nText.\n");
    }
    const posts = {
      oldest: ["title: Oldest\ndate: 2025-12-31\ndateModified: 2025-12-31\ntags: [Blyss]", "Text."],
      newest: ['title: </script><script>alert(1)</script>\ndate: 2026-12-31\ntags:\n  - Static Sites\n  - "Über Blyss"' +
        "\nauthors:\n  - Example Publisher\n  - Ada Lovelace", "Text."],
      older: ["title: Older\ndescription: Notes on <static> sites & more.\ndate: 2026-06-30\ndateModified: 2026-07-02\ntags: [blyss, static sites]\n" +
        "authors: [Ada Lovelace, \"Grace <Hopper>, & \\\"Co\\\"\", 'O''Connor, Jane']", "Text."]
    };
    for (const [slug, [frontMatter, body]] of Object.entries(posts)) {
      await writeFile(join(site, "_content", "en", "posts", `${slug}.md`), `---\n${frontMatter}\n---\n\n${body}\n`);
    }
    await writeFile(join(site, "_content", "de", "posts", "dollar.md"),
      '---\ntitle: Dollar $& $$ $` $\' "$"\ndate: 2026-12-01\ndateModified: 2026-12-05T09:30:00+01:00\nauthor: "Doe, Jane"\n---\n\nText.\n');
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
  });

  test("lists the three newest posts of each language by date", async () => {
    assert.deepEqual(await postSlugs("en"), ["newest", "fixture-style", "fixture-intro"]);
    assert.deepEqual(await postSlugs("de"), ["dollar", "fixture-style-de", "fixture-intro-de"]);
  });

  test("lists a post with $ in its title as it is", async () => {
    const home = await main("de");
    assert.ok(home.includes('<li><a href="/de/posts/dollar/">Dollar $&amp; $$ $` $&#39; &quot;$&quot;</a></li>'), home);
    assert.doesNotMatch(home, /{recentPosts}/);
  });

  test("lists the newest posts for the directive {recentPosts}, not for its name in code", async () => {
    const home = await main("en");
    assert.equal(home.match(/<section aria-label="Recent posts">/g).length, 1);
    assert.ok(home.includes("<p>Write <code>{recentPosts}</code> in a block of its own:</p>"));
    assert.ok(home.replace(/<\/?span[^>]*>/g, "").includes('<pre tabindex="0"><code class="language-markdown">```{recentPosts}\n```\n</code></pre>'));
  });

  test("shows the cards of hero.md in the hero of the home pages and those of overlay.md in the overlay of the other pages", async () => {
    const region = async (path, start) => {
      const html = await readFile(join(site, "public", path), "utf8");
      return html.includes(start) ? html.slice(html.indexOf(start), html.indexOf("</aside>", html.indexOf(start))) : "";
    };
    const hero = path => region(path, '<aside class="hero"');
    const overlay = path => region(path, '<div id="overlay"');
    const cards = html => [...html.matchAll(/<div class="card(?: card-link)?">\n(?:<div class="card-header">.*\n)?<p class="card-title">(.+)<\/p>/g)]
      .map(match => match[1]);
    const [heroEnglish, heroGerman, overlayEnglish, overlayGerman] = await Promise.all([["en", "hero"], ["de", "hero"],
      ["en", "overlay"], ["de", "overlay"]].map(([language, region]) => contentCards(language, region)));
    const home = await hero("en/index.html");
    assert.ok(home.includes(`<h3>${heroEnglish.title}</h3>`));
    assert.deepEqual(cards(home), heroEnglish.cards);
    assert.deepEqual(cards(await hero("de/index.html")), heroGerman.cards);
    assert.equal(await overlay("en/index.html"), "");
    const about = await overlay("en/pages/about/index.html");
    for (const path of ["en/posts/older/index.html", "en/tags/index.html", `en/books/${firstBook}/index.html`, "en/404.html"]) {
      assert.equal(await overlay(path), about, path);
      assert.equal(await hero(path), "", path);
    }
    assert.ok(about.includes(`<h3>${overlayEnglish.title}</h3>`));
    assert.deepEqual(cards(about), overlayEnglish.cards);
    assert.deepEqual(cards(await overlay("de/posts/index.html")), overlayGerman.cards);
  });

  test("archives all posts newest first, pageSize posts per page", async () => {
    assert.deepEqual(await cardSlugs("en/posts"), ["newest", "fixture-style"]);
    assert.deepEqual(await cardSlugs("en/posts/page/2"), ["fixture-intro", "older"]);
    assert.deepEqual(await cardSlugs("en/posts/page/3"), ["oldest"]);
    await assert.rejects(stat(join(site, "public", "en", "posts", "page", "4")), { code: "ENOENT" });
    assert.match(await page("en"), /<a href="\/en\/posts\/">Posts<\/a>/);
  });

  test("shows each post of a list as a card, with its description as the teaser", async () => {
    const card = async (path, slug) => {
      const html = await main(path);
      const start = html.indexOf(`<article class="post-card">\n  <h2><a href="/en/posts/${slug}/">`);
      assert.notEqual(start, -1, `${path}: ${slug}`);
      return html.slice(start, html.indexOf("</article>", start));
    };
    const older = await card("en/posts/page/2", "older");
    assert.ok(older.includes('<p class="post-card-date"><time datetime="2026-06-30">2026-06-30</time></p>'), older);
    assert.ok(older.includes('<p class="post-card-teaser">Notes on &lt;static&gt; sites &amp; more.</p>'), older);
    assert.ok(older.includes('<a href="/en/tags/static-sites/" rel="tag">Static Sites</a>'), older);
    assert.ok(older.includes('<a href="/en/posts/older/" aria-label="Read more: Older">Read more</a>'), older);
    assert.doesNotMatch(await card("en/tags/blyss/page/2", "oldest"), /post-card-teaser/);
    assert.match(await main("en/posts"), /<section class="post-stream" data-post-stream data-loading-label="Loading older posts…">/);
  });

  test("lists every post of a list beside its cards, by year, with every year closed", async () => {
    const all = [["2026 (4)", ["newest", "fixture-style", "fixture-intro", "older"]], ["2025 (1)", ["oldest"]]];
    for (const path of ["en/posts", "en/posts/page/2", "en/posts/page/3"]) assert.deepEqual(await indexOf(path), all, path);
    assert.deepEqual(await indexOf("en/tags/static-sites"), [["2026 (2)", ["newest", "older"]]]);
    assert.match(await main("de/posts"), /<nav aria-label="Alle Beiträge">\n<h2>Alle Beiträge<\/h2>/);
  });

  test("rejects a post at the URL of a generated page", async () => {
    const post = join("_content", "en", "posts", "page", "2.md");
    await mkdir(join(site, "_content", "en", "posts", "page"));
    await writeFile(join(site, post), "---\ntitle: Two\n---\n");
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 1);
      assert.equal(result.stderr, `Cannot build /en/posts/page/2/: ${post} and the generated page "Posts – Page 2" have the same URL.\n` +
        `Rename ${post} or give it a different slug.\n`);
    } finally {
      await rm(join(site, "_content", "en", "posts", "page"), { recursive: true });
    }
  });

  test("links paginated lists to newer and older pages", async () => {
    const pager = (newer, older) => '<nav aria-label="Pagination">\n<ul>\n' +
      (newer ? `  <li><a href="${newer}" rel="prev">Newer posts</a></li>\n` : "") +
      (older ? `  <li><a href="${older}" rel="next">Older posts</a></li>\n` : "") + "</ul>\n</nav>";
    assert.ok((await main("en/posts")).includes(pager(null, "/en/posts/page/2/")));
    assert.ok((await main("en/posts/page/2")).includes(pager("/en/posts/", "/en/posts/page/3/")));
    assert.ok((await main("en/posts/page/3")).includes(pager("/en/posts/page/2/", null)));
    // The page of a tag can list pages and docs too, so its words name no posts.
    const tagged = await main("en/tags/blyss");
    for (const words of ['rel="next">Older texts</a>', 'data-loading-label="Loading older texts…"', "<h2>All texts</h2>"]) assert.ok(tagged.includes(words), words);
    assert.ok((await main("en/tags/blyss/page/2")).includes('rel="prev">Newer texts</a>'));
    assert.match(await page("en/posts/page/2"), /<title>Posts – Page 2 \| My Website<\/title>/);
    assert.doesNotMatch(await main("de/tags/markdown"), /<nav aria-label="Seitennavigation"/);
    assert.doesNotMatch(await main("en/tags/static-sites"), /<nav aria-label="Pagination"/);
    await assert.rejects(stat(join(site, "public", "en", "tags", "static-sites", "page")), { code: "ENOENT" });
  });

  test("links posts to their tags, spelled as in the newest tagged post", async () => {
    assert.match(await main("en/posts/older"), new RegExp('<p>Tags: <a href="/en/tags/blyss/" rel="tag">Blyss</a>, ' +
      '<a href="/en/tags/static-sites/" rel="tag">Static Sites</a></p>'));
  });

  test("lists every tag with its post count in a cloud, weighted by it, and the posts of each tag", async () => {
    const cloud = await main("en/tags");
    assert.match(cloud, /<ul class="tag-cloud" role="list">/);
    const tags = [...cloud.matchAll(/<li data-weight="(\d)"><a href="([^"]+)">([^<]+)<\/a> <span class="tag-count">\((\d+)\)<\/span><\/li>/g)];
    assert.deepEqual(tags.map(([, weight, href, name, count]) => `${name} (${count}) ${weight} ${href}`),
      ["Blyss (4) 9 /en/tags/blyss/", "Markdown (1) 1 /en/tags/markdown/", "Static Sites (2) 5 /en/tags/static-sites/",
        "Über Blyss (1) 1 /en/tags/uber-blyss/"]);
    assert.deepEqual(await cardSlugs("en/tags/blyss"), ["fixture-style", "fixture-intro"]);
    assert.deepEqual(await cardSlugs("en/tags/blyss/page/2"), ["older", "oldest"]);
    await assert.rejects(stat(join(site, "public", "en", "tags", "blyss", "page", "3")), { code: "ENOENT" });
    assert.deepEqual(await cardSlugs("en/tags/static-sites"), ["newest", "older"]);
    assert.deepEqual(await cardSlugs("en/tags/uber-blyss"), ["newest"]);
    assert.match(await page("en/tags/blyss"), /<a lang="de" hreflang="de" href="\/de\/tags\/blyss\/">Deutsch<\/a>/);
  });

  test("renders the lists with list.html, and with page.html without it", async () => {
    const opening = async path => withoutCopy(await main(path)).replace(/\s+/g, "");
    for (const path of ["en/posts", "en/posts/page/2", "en/tags", "en/tags/blyss"]) {
      assert.match(await opening(path), /^<main><header><h1>[^<]+<\/h1><\/header><(?:ul|div)/, path);
    }
    const template = join(site, "templates", "list.html");
    const source = await readFile(template, "utf8");
    await rm(template);
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      assert.match(await opening("en/tags"), /^<main><article><header><h1>Tags<\/h1><\/header>(?:<script[^>]*><\/script>)?<ul/);
    } finally {
      await writeFile(template, source);
      assert.equal(run(["build"], site).status, 0);
    }
  });

  test("writes a sitemap of every page with dates and translations", async () => {
    const sitemap = await readFile(join(site, "public", "sitemap.xml"), "utf8");
    const pages = (await listFiles(join(site, "public"))).filter(file => file.endsWith("index.html"))
      .map(file => `https://example.com/${file.replace(/index\.html$/, "")}`);
    assert.deepEqual([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]).sort(), pages.sort());
    assert.doesNotMatch(sitemap, /404/);
    const post = sitemap.split("<url>").find(entry => entry.includes("<loc>https://example.com/en/posts/fixture-intro/</loc>"));
    assert.match(post, /<lastmod>2026-11-10<\/lastmod>/);
    for (const [hreflang, path] of [["de", "de/posts/fixture-intro-de/"], ["en", "en/posts/fixture-intro/"], ["x-default", "en/posts/fixture-intro/"]]) {
      assert.ok(post.includes(`<xhtml:link rel="alternate" hreflang="${hreflang}" href="https://example.com/${path}"/>`), hreflang);
    }
    // A page without a translation in the default language has no x-default.
    const german = sitemap.split("<url>").find(entry => entry.includes("<loc>https://example.com/de/posts/dollar/</loc>"));
    assert.deepEqual([...german.matchAll(/hreflang="([\w-]+)"/g)].map(match => match[1]), ["de"]);
    assert.doesNotMatch(await page("de/posts/dollar"), /hreflang="x-default"/);
  });

  test("writes RSS feeds of the posts and of the docs of each language, newest first, and links the pages to them", async () => {
    const feed = path => readFile(join(site, "public", path, "feed.xml"), "utf8");
    const links = xml => [...xml.matchAll(/<item>\s*<title>[^<]*<\/title>\s*<link>([^<]+)<\/link>/g)].map(match => match[1]);
    const posts = await feed("en");
    assert.deepEqual(links(posts), ["newest", "fixture-style", "fixture-intro", "older", "oldest"]
      .map(slug => `https://example.com/en/posts/${slug}/`));
    assert.ok(posts.includes("<title>&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;</title>"));
    assert.ok(posts.includes("<pubDate>Thu, 31 Dec 2026 00:00:00 GMT</pubDate>\n      <category>Static Sites</category>\n      " +
      "<category>Über Blyss</category>"));
    assert.doesNotMatch(posts, /lastBuildDate/);
    assert.ok(new Set(links(await feed("de"))).has("https://example.com/de/posts/dollar/"));
    // The docs of the book have a feed of their own, beside its start page; the pages have none.
    const book = await bookOf("en");
    const docs = links(await feed(book));
    assert.ok(docs.includes(`https://example.com/${book}/`));
    assert.ok(docs.every(link => link.startsWith(`https://example.com/${book}/`)), docs.join("\n"));
    await assert.rejects(stat(join(site, "public", "en", "pages", "feed.xml")), { code: "ENOENT" });
    // Every page links the feed of the posts first, and a doc the feed of its book after it.
    const postsLink = '<link rel="alternate" type="application/rss+xml" title="My Website – Posts" href="/en/feed.xml">';
    for (const path of ["en", "en/posts/oldest", "en/tags", book]) {
      const html = await page(path);
      const feedLinks = [...html.matchAll(/<link rel="alternate" type="application\/rss\+xml"[^>]*>/g)].map(match => match[0]);
      assert.deepEqual(feedLinks.slice(0, 1), [postsLink], path);
      assert.equal(feedLinks.length, path === book ? 2 : 1, path);
    }
    assert.match(await page(book), new RegExp(`title="My Website – [^"]+" href="/${book}/feed\\.xml">`));
  });

  test("shortens the feeds to feeds.maxItems, writes none with feeds.enabled false, and refuses a bad setting", async () => {
    const configFile = join(site, "blyss.config.js");
    const config = await readFile(configFile, "utf8");
    assert.ok(config.includes("maxItems: 20"));
    try {
      await writeFile(configFile, config.replace("maxItems: 20", "maxItems: 2"));
      assert.equal(run(["build"], site).status, 0);
      const posts = await readFile(join(site, "public", "en", "feed.xml"), "utf8");
      assert.equal(posts.match(/<item>/g).length, 2);
      assert.ok(posts.includes("<link>https://example.com/en/posts/fixture-style/</link>"));
      await writeFile(configFile, config.replace("enabled: true, // or false", "enabled: false, // or false"));
      assert.equal(run(["build"], site).status, 0);
      await assert.rejects(stat(join(site, "public", "en", "feed.xml")), { code: "ENOENT" });
      assert.doesNotMatch(await page("en"), /application\/rss\+xml/);
      await writeFile(configFile, config.replace("maxItems: 20", "maxItems: 0"));
      const result = run(["build"], site);
      assert.equal(result.status, 1);
      assert.equal(result.stderr, "Cannot use feeds.maxItems 0: it must be a whole number greater than 0.\n");
    } finally {
      await writeFile(configFile, config);
      assert.equal(run(["build"], site).status, 0);
    }
  });

  test("keeps a description as text and leaves the characters that XML forbids out of a feed", async () => {
    const post = join(site, "_content", "en", "posts", "pasted.md");
    // A vertical tab, as a word processor pastes it.
    await writeFile(post, "---\ntitle: Pasted\ndescription: Use <details> A\vB\ndate: 2026-12-30\n---\n");
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      const feed = await readFile(join(site, "public", "en", "feed.xml"), "utf8");
      assert.ok(feed.includes("<description>Use &amp;lt;details&amp;gt; AB</description>"));
      assert.doesNotMatch(feed, /\v/);
    } finally {
      await rm(post);
      assert.equal(run(["build"], site).status, 0);
    }
  });

  test("refuses a page below the URL of a feed and a feed in static/", async () => {
    // The directories of a book's start page and of its file are alike.
    const book = await bookOf("en");
    const doc = join("_content", ...book.split("/"), "feed.md");
    await writeFile(join(site, doc), "---\ntitle: Feed\nslug: feed.xml\n---\n");
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 1);
      assert.equal(result.stderr, `Cannot build ${doc}: its URL /${book}/feed.xml/ lies below the feed /${book}/feed.xml.\n` +
        "Give it another slug, or set feeds.enabled to false in blyss.config.js.\n");
    } finally {
      await rm(join(site, doc));
    }
    const file = join("static", "en", "feed.xml");
    await mkdir(join(site, "static", "en"), { recursive: true });
    await writeFile(join(site, file), "<rss/>");
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 1);
      assert.equal(result.stderr, `Cannot build with ${file}: the build writes the feed /en/feed.xml.\n` +
        "Delete the file, or set feeds.enabled to false in blyss.config.js.\n");
    } finally {
      await rm(join(site, "static", "en"), { recursive: true });
    }
  });

  test("describes a post as a BlogPosting with its title as its headline and the publisher as its author", async () => {
    const html = await page("en/posts/oldest");
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    const post = graph.find(node => node["@type"] === "BlogPosting");
    assert.equal(post.headline, "Oldest");
    assert.equal(post.datePublished, "2025-12-31");
    assert.deepEqual(post.author, { "@id": "https://example.com/#publisher" });
    // The page of the post is a node of its own, and what belongs to the text is only in the post.
    const url = "https://example.com/en/posts/oldest/";
    assert.equal(post["@id"], `${url}#article`);
    assert.deepEqual(post.mainEntityOfPage, { "@id": `${url}#webpage` });
    const { name, description, inLanguage, ...rest } = graph.find(node => node["@id"] === `${url}#webpage`);
    assert.deepEqual([name, description, inLanguage], [post.name, post.description, post.inLanguage]);
    assert.deepEqual(rest, { "@type": "WebPage", "@id": `${url}#webpage`, url, publisher: { "@id": "https://example.com/#publisher" },
      isPartOf: { "@id": "https://example.com/#website" }, mainEntity: { "@id": post["@id"] } });
  });

  test("names the authors of a post on its page, in its JSON-LD and in its feed", async () => {
    const graphOf = async path => JSON.parse((await page(path)).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    const authorOf = async path => (await graphOf(path)).find(node => node["@type"] === "BlogPosting").author;
    assert.deepEqual(await authorOf("en/posts/older"), [{ "@type": "Person", name: "Ada Lovelace" }, { "@type": "Person", name: "Grace <Hopper>, & \"Co\"" },
      { "@type": "Person", name: "O'Connor, Jane" }]);
    assert.deepEqual(await authorOf("en/posts/newest"), [{ "@id": "https://example.com/#publisher" }, { "@type": "Person", name: "Ada Lovelace" }]);
    // A text is a single name, even with a comma, and so is an item of a list in quotes.
    assert.deepEqual(await authorOf("de/posts/dollar"), { "@type": "Person", name: "Doe, Jane" });
    assert.ok((await page("en/posts/older")).includes('<p class="author">Ada Lovelace, Grace &lt;Hopper&gt;, &amp; &quot;Co&quot;, and O&#39;Connor, Jane</p>'));
    assert.ok((await page("de/posts/dollar")).includes('<p class="author">Doe, Jane</p>'));
    assert.doesNotMatch(await page("en/posts/oldest"), /class="author"/);
    const feed = await readFile(join(site, "public", "en", "feed.xml"), "utf8");
    assert.ok(feed.includes('xmlns:dc="http://purl.org/dc/elements/1.1/"'));
    const item = feed.slice(feed.indexOf("<link>https://example.com/en/posts/older/</link>"));
    assert.ok(item.slice(0, item.indexOf("</item>")).includes("<dc:creator>Ada Lovelace</dc:creator>\n      <dc:creator>Grace &lt;Hopper&gt;, &amp; &quot;Co&quot;</dc:creator>\n      <dc:creator>O&apos;Connor, Jane</dc:creator>"));
  });

  test("shows the date of a change to a post beside its date, unless they are the same", async () => {
    assert.ok((await page("en/posts/older")).includes('<p><time datetime="2026-06-30">2026-06-30</time> (updated <time datetime="2026-07-02">2026-07-02</time>)</p>'));
    assert.ok((await page("de/posts/dollar")).includes('<p><time datetime="2026-12-01">2026-12-01</time> (aktualisiert am ' +
      '<time datetime="2026-12-05T09:30:00+01:00">2026-12-05T09:30:00+01:00</time>)</p>'));
    assert.ok((await page("en/posts/oldest")).includes('<p><time datetime="2025-12-31">2025-12-31</time></p>'));
  });

  test("leads from the archive to each post and its further pages, and from the tags to the page of each tag", async () => {
    const crumbs = async path => {
      const graph = JSON.parse((await page(path)).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
      // A post is listed in the archive, not part of it: posts and lists stay part of the website.
      assert.deepEqual(graph[2].isPartOf, { "@id": "https://example.com/#website" }, path);
      const list = graph.find(node => node["@type"] === "BreadcrumbList");
      return list && [list["@id"], ...list.itemListElement.map(item => `${item.position} ${item.name} ${item.item}`)];
    };
    const trail = (path, ...items) => [`https://example.com/${path}/#breadcrumb`,
      ...items.map(([name, item], index) => `${index + 1} ${name} https://example.com/${item}/`)];
    assert.deepEqual(await crumbs("en/posts/older"), trail("en/posts/older", ["Posts", "en/posts"], ["Older", "en/posts/older"]));
    assert.deepEqual(await crumbs("en/posts/page/3"), trail("en/posts/page/3", ["Posts", "en/posts"], ["Posts – Page 3", "en/posts/page/3"]));
    assert.deepEqual(await crumbs("en/tags/blyss/page/2"), trail("en/tags/blyss/page/2", ["Tags", "en/tags"], ["Tag: Blyss", "en/tags/blyss"],
      ["Tag: Blyss – Page 2", "en/tags/blyss/page/2"]));
    assert.deepEqual(await crumbs("de/tags/markdown"), trail("de/tags/markdown", ["Schlagwörter", "de/tags"], ["Schlagwort: Markdown", "de/tags/markdown"]));
    assert.deepEqual(await crumbs("de/posts/page/2"), trail("de/posts/page/2", ["Beiträge", "de/posts"], ["Beiträge – Seite 2", "de/posts/page/2"]));
    // A BreadcrumbList needs two items, so the archive and the tags have none.
    for (const path of ["en/posts", "en/tags", "de/tags"]) assert.equal(await crumbs(path), undefined, path);
  });

  test("makes the posts or the tags that a list shows the ItemList that is its main entity", async () => {
    const itemList = async path => {
      const graph = JSON.parse((await page(path)).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
      const list = graph.find(node => node["@type"] === "ItemList");
      assert.deepEqual(graph[2].mainEntity, { "@id": `https://example.com/${path}/#itemlist` }, path);
      assert.equal(list["@id"], `https://example.com/${path}/#itemlist`, path);
      return [list.itemListOrder, list.itemListElement.map(item => `${item.position} ${item.item}`)];
    };
    const posts = (start, slugs, language = "en") => slugs.map((slug, index) => `${start + index} https://example.com/${language}/posts/${slug}/`);
    // A further page of a list goes on counting from the pages before it.
    for (const [path, start] of [["en/posts", 1], ["en/posts/page/2", 3], ["en/tags/blyss/page/2", 3], ["de/posts", 1]]) {
      assert.deepEqual(await itemList(path), ["https://schema.org/ItemListOrderDescending", posts(start, await cardSlugs(path), path.slice(0, 2))]);
    }
    const tags = [...(await main("en/tags")).matchAll(/<a href="([^"]+)">/g)].map((match, index) => `${index + 1} https://example.com${match[1]}`);
    assert.ok(tags.length > 1);
    assert.deepEqual(await itemList("en/tags"), ["https://schema.org/ItemListOrderAscending", tags]);
  });

  test("escapes JSON-LD so that content cannot close its script element", async () => {
    const html = await page("en/posts/newest");
    // Unescaped, the post's name would close the JSON-LD early and open a script of its own.
    assert.equal(html.match(/<\/script/gi).length, html.match(/<script\b/gi).length, "each script element closes once, JSON-LD included");
    const jsonLd = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const post = jsonLd["@graph"].find(node => node["@type"] === "BlogPosting");
    assert.equal(post.name, "</script><script>alert(1)</script>");
    // Each tag is a term of the graph, which names the page of the tag.
    assert.deepEqual(post.keywords.map(({ "@id": id }) => jsonLd["@graph"].find(node => node["@id"] === id)),
      [["Static Sites", "static-sites"], ["Über Blyss", "uber-blyss"]].map(([name, slug]) =>
        ({ "@type": "DefinedTerm", "@id": `https://example.com/en/tags/${slug}/#term`, name, url: `https://example.com/en/tags/${slug}/` })));
  });
});

describe("a site without templates/home.html", () => {
  test("renders its home pages with page.html", async () => {
    const site = join(sandbox, "without-home-template");
    await createSite(site);
    await rm(join(site, "templates", "home.html"));
    for (const [file, tag] of [["index.md", "Start"], ["404.md", "Missing"]]) {
      const path = join(site, "_content", "en", "pages", file);
      await writeFile(path, (await readFile(path, "utf8")).replace("---\n", `---\ndate: 2026-11-10\ntags: [${tag}]\n`));
    }
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
    const html = await readFile(join(site, "public", "en", "index.html"), "utf8");
    assert.ok(html.includes('<body data-kind="home" '));
    const { title, subtitle } = await contentText("en", "pages", "index.md");
    assert.ok(withoutCopy(html).replace(/>\s+</g, "><").includes(`<main><article><header><h1>${title}</h1><p class="subtitle">${subtitle}</p></header>`));
    // Neither the home page nor the 404 page shows details, and no tag page lists the 404 page.
    assert.ok(!html.includes("page-details"));
    assert.ok(!(await readFile(join(site, "public", "en", "404.html"), "utf8")).includes("page-details"));
    const tags = await readdir(join(site, "public", "en", "tags"));
    assert.deepEqual([tags.includes("start"), tags.includes("missing")], [true, false]);
  });
});

describe("a site with technical documentation", () => {
  let site;
  const page = path => readFile(join(site, "public", path, "index.html"), "utf8");
  const part = (html, start, end) => html.slice(html.indexOf(start), html.indexOf(end, html.indexOf(start)) + end.length);

  before(async () => {
    site = join(sandbox, "book");
    await createSite(site);
    // The book "manual" in place of those of the content.
    for (const language of ["en", "de"]) await rm(join(site, "_content", language, "books"), { recursive: true, force: true });
    const docs = join(site, "_content", "en", "books", "manual");
    await mkdir(join(docs, "guides"), { recursive: true });
    const headings = "## Overview\n\n### Details\n\n#### Deep\n\n## Overview\n\n## Overlay\n\n## Install & *run*\n\n## ???\n\n## Gallery 1\n\n" +
      '## Demo\n\n<div id="demo">Demo</div>';
    for (const [file, frontMatter, body = "Text."] of [
      ["index.md", "title: Docs\ntranslationKey: manual"],
      ["zebra.md", "title: Zebra\norder: 1"],
      ["apple.md", "title: Apple\norder: 1\ndate: 2026-11-01\ntags: [Blyss]"],
      ["later.md", "title: Later"],
      ["guides/index.md", "title: Guides\norder: 2"],
      ["guides/setup.md", "title: Setup\norder: -1", headings],
      ["guides/deploy.md", "title: Deploy\norder: 2.5\nslug: shipping"]
    ]) {
      await writeFile(join(docs, file), `---\n${frontMatter}\n---\n\n${body}\n`);
    }
    // German docs with a section within a section, whose last doc leads to the doc that follows the outer section's.
    const german = join(site, "_content", "de", "books", "manual");
    await mkdir(join(german, "teil", "unter"), { recursive: true });
    for (const [file, frontMatter, body = "Text."] of [
      ["index.md", "title: Doku\ntranslationKey: manual"],
      ["teil/index.md", "title: Teil"],
      ["teil/unter/index.md", "title: Unter\norder: 1"],
      ["teil/unter/erst.md", "title: Erst\norder: 1"],
      ["teil/unter/letzt.md", "title: Letzt\norder: 2", "## Überschriften"],
      ["teil/danach.md", "title: Danach\norder: 2"]
    ]) {
      await writeFile(join(german, file), `---\n${frontMatter}\n---\n\n${body}\n`);
    }
    // A component of the website, which the footer shows on every page with the id gallery-1, as the heading
    // "Gallery 1" would be named.
    await mkdir(join(site, "components", "gallery"));
    await writeFile(join(site, "components", "gallery", "gallery.html"), '<div id="{{id}}"></div>\n');
    const footer = join(site, "_content", "en", "footer.md");
    await writeFile(footer, `${await readFile(footer, "utf8")}\n\`\`\`{gallery}\n\`\`\`\n`);
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
  });

  test("lists the docs by directory, then by order and title, and marks the current one", async () => {
    assert.equal(part(await page("en/books/manual/guides/setup"), '<nav aria-label="Documentation">', "</nav>"),
      '<nav aria-label="Documentation">\n<ul>\n  <li><a href="/en/books/manual/">Docs</a></li>\n' +
      '  <li><a href="/en/books/manual/apple/">Apple</a></li>\n  <li><a href="/en/books/manual/zebra/">Zebra</a></li>\n' +
      '  <li><a href="/en/books/manual/guides/">Guides</a>\n    <ul>\n' +
      '      <li><a href="/en/books/manual/guides/setup/" aria-current="page">Setup</a></li>\n' +
      '      <li><a href="/en/books/manual/guides/shipping/">Deploy</a></li>\n    </ul>\n  </li>\n' +
      '  <li><a href="/en/books/manual/later/">Later</a></li>\n</ul>\n</nav>');
  });

  test("links each doc to the previous and the next doc of the navigation", async () => {
    const pager = (previous, next) => '<nav aria-label="Pagination">\n<ul>\n' +
      (previous ? `  <li><a href="/en/books/manual/${previous[0]}" rel="prev">Previous: ${previous[1]}</a></li>\n` : "") +
      (next ? `  <li><a href="/en/books/manual/${next[0]}" rel="next">Next: ${next[1]}</a></li>\n` : "") + "</ul>\n</nav>";
    assert.ok((await page("en/books/manual")).includes(pager(null, ["apple/", "Apple"])));
    assert.ok((await page("en/books/manual/guides")).includes(pager(["zebra/", "Zebra"], ["guides/setup/", "Setup"])));
    assert.ok((await page("en/books/manual/later")).includes(pager(["guides/shipping/", "Deploy"], null)));
    // From the last doc of a section within a section to the doc that follows the section, in German.
    assert.ok((await page("de/books/manual/teil/unter/letzt")).includes('<nav aria-label="Seitennavigation">\n<ul>\n' +
      '  <li><a href="/de/books/manual/teil/unter/erst/" rel="prev">Zurück: Erst</a></li>\n' +
      '  <li><a href="/de/books/manual/teil/danach/" rel="next">Weiter: Danach</a></li>\n</ul>\n</nav>'));
  });

  test("gives the headings of a doc ids that are unique on the whole page, its fragments included, and lists its ## and ### headings above its text", async () => {
    const html = await page("en/books/manual/guides/setup");
    for (const heading of ['<h2 id="overview">Overview</h2>', '<h3 id="details">Details</h3>', '<h4 id="deep">Deep</h4>',
      '<h2 id="overview-1">Overview</h2>', '<h2 id="overlay-1">Overlay</h2>', '<h2 id="install--run">Install &amp; <em>run</em></h2>',
      '<h2 id="section">???</h2>', '<h2 id="gallery-1-1">Gallery 1</h2>', '<h2 id="demo-1">Demo</h2>', '<div id="gallery-1"></div>']) {
      assert.ok(html.includes(heading), heading);
    }
    assert.ok(html.includes('</header>\n<nav aria-label="On this page">\n<p>On this page</p>\n<ul>\n' +
      '  <li><a href="#overview">Overview</a>\n    <ul>\n      <li><a href="#details">Details</a></li>\n    </ul>\n  </li>\n' +
      '  <li><a href="#overview-1">Overview</a></li>\n  <li><a href="#overlay-1">Overlay</a></li>\n' +
      '  <li><a href="#install--run">Install &amp; run</a></li>\n  <li><a href="#section">???</a></li>\n' +
      '  <li><a href="#gallery-1-1">Gallery 1</a></li>\n  <li><a href="#demo-1">Demo</a></li>\n</ul>\n</nav>'));
    const ids = html.match(/ id="[^"]+"/g);
    assert.equal(ids.length, new Set(ids).size);
    assert.ok((await page("de/books/manual/teil/unter/letzt")).includes('<h2 id="überschriften">Überschriften</h2>'));
    assert.doesNotMatch(await page("en/books/manual/later"), /On this page/);
  });

  test("gives a page and a post the same ids and the same table of contents, but not the home page or the not-found page", async () => {
    const body = "## First\n\n### Part\n\n## First\n";
    const files = [["pages/outlined.md", "title: Outlined"], ["posts/outlined.md", "title: Outlined\ndate: 2026-11-02"]];
    const own = ["pages/index.md", "pages/404.md"].map(name => join(site, "_content", "en", name));
    const sources = await Promise.all(own.map(file => readFile(file, "utf8")));
    for (const [name, frontMatter] of files) await writeFile(join(site, "_content", "en", name), `---\n${frontMatter}\n---\n\n${body}`);
    for (const [index, file] of own.entries()) await writeFile(file, `${sources[index]}\n${body}`);
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      for (const path of ["en/pages/outlined", "en/posts/outlined"]) {
        const html = await page(path);
        assert.ok(html.includes('</header>\n<nav aria-label="On this page">\n<p>On this page</p>\n<ul>\n' +
          '  <li><a href="#first">First</a>\n    <ul>\n      <li><a href="#part">Part</a></li>\n    </ul>\n  </li>\n' +
          '  <li><a href="#first-1">First</a></li>\n</ul>\n</nav>'), path);
        assert.ok(html.includes('<h2 id="first">First</h2>\n<h3 id="part">Part</h3>\n<h2 id="first-1">First</h2>'), path);
      }
      for (const html of [await page("en"), await readFile(join(site, "public", "en", "404.html"), "utf8")]) {
        assert.ok(html.includes("<h2>First</h2>\n<h3>Part</h3>"));
        assert.doesNotMatch(html, /<nav aria-label="On this page">/);
      }
    } finally {
      for (const [name] of files) await rm(join(site, "_content", "en", name));
      for (const [index, file] of own.entries()) await writeFile(file, sources[index]);
    }
  });

  test("describes docs as TechArticle, keeps them out of the posts and lists them with their tags", async () => {
    const html = await page("en/books/manual/apple");
    assert.ok(html.includes('<body data-kind="book" '));
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    const doc = graph.find(node => node["@type"] === "TechArticle");
    assert.equal(doc.url, "https://example.com/en/books/manual/apple/");
    assert.equal(doc.headline, "Apple");
    assert.equal(doc.datePublished, "2026-11-01");
    assert.deepEqual(doc.mainEntityOfPage, { "@id": `${doc.url}#webpage` });
    assert.deepEqual(doc.keywords, [{ "@id": "https://example.com/en/tags/blyss/#term" }]);
    assert.doesNotMatch(part(await page("en/posts"), "<main>", "</main>"), /\/books\//);
    assert.ok(part(await page("en/tags/blyss"), "<main>", "</main>").includes('<a href="/en/books/manual/apple/">Apple</a>'));
    assert.ok((await readFile(join(site, "public", "sitemap.xml"), "utf8"))
      .includes("<loc>https://example.com/en/books/manual/guides/shipping/</loc>"));
  });

  test("makes each doc part of the start page above it, and leads from the start page of its book to it", async () => {
    const graphOf = async path => JSON.parse((await page(path)).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    const id = path => `https://example.com/${path}/#webpage`;
    const graph = await graphOf("de/books/manual/teil/unter/erst");
    assert.deepEqual(graph.slice(2).map(node => [node["@type"], node["@id"], node.name, node.isPartOf?.["@id"]]), [
      ["WebPage", id("de/books/manual/teil/unter/erst"), "Erst", id("de/books/manual/teil/unter")],
      ["TechArticle", "https://example.com/de/books/manual/teil/unter/erst/#article", "Erst", undefined],
      ["WebPage", id("de/books/manual"), "Doku", "https://example.com/#website"],
      ["WebPage", id("de/books/manual/teil"), "Teil", id("de/books/manual")],
      ["WebPage", id("de/books/manual/teil/unter"), "Unter", id("de/books/manual/teil")],
      ["BreadcrumbList", "https://example.com/de/books/manual/teil/unter/erst/#breadcrumb", undefined, undefined]
    ]);
    assert.deepEqual(graph.at(-1).itemListElement, [["Doku", "de/books/manual"], ["Teil", "de/books/manual/teil"],
      ["Unter", "de/books/manual/teil/unter"], ["Erst", "de/books/manual/teil/unter/erst"]].map(([name, path], index) =>
      ({ "@type": "ListItem", position: index + 1, name, item: `https://example.com/${path}/` })));
    // A doc with a slug of its own is listed at its URL.
    assert.equal((await graphOf("en/books/manual/guides/shipping")).at(-1).itemListElement[2].item,
      "https://example.com/en/books/manual/guides/shipping/");
    // The start page of a book is part of the website and has no BreadcrumbList, which needs two items.
    const start = await graphOf("en/books/manual");
    assert.deepEqual(start.slice(2).map(node => node["@type"]), ["WebPage", "TechArticle"]);
    assert.deepEqual(start[2].isPartOf, { "@id": "https://example.com/#website" });
  });

  test("renders docs with page.html without templates/book.html", async () => {
    const template = join(site, "templates", "book.html");
    const source = await readFile(template, "utf8");
    await rm(template);
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      const html = await page("en/books/manual/guides/setup");
      assert.match(withoutCopy(html), /<main>\s*<article>\s*<header>\s*<h1>Setup<\/h1>\s*<\/header>\s*<nav aria-label="On this page">/);
      assert.doesNotMatch(html, /<nav aria-label="(?:Documentation|Pagination)">/);
    } finally {
      await writeFile(template, source);
    }
  });
});

describe("a site with several books", () => {
  let site;
  const page = path => readFile(join(site, "public", path, "index.html"), "utf8");
  const part = (html, start, end) => html.slice(html.indexOf(start), html.indexOf(end, html.indexOf(start)) + end.length);
  const guide = join("_content", "en", "books", "guide");
  // The first book of the content, which books names, comes before the guide, which it does not name.
  const first = `books/${firstBook}`;

  before(async () => {
    site = join(sandbox, "books");
    await createSite(site);
    // The first book of the content and the guide, its only books: both have a section "intro" with a doc "setup"; the guide
    // has a German start page as well.
    for (const book of contentBooks.filter(book => book !== firstBook)) {
      for (const language of ["en", "de"]) await rm(join(site, "_content", language, "books", book), { recursive: true, force: true });
    }
    const config = join(site, "blyss.config.js");
    await writeFile(config, (await readFile(config, "utf8")).replace(booksSetting, `books: ["${firstBook}"],`));
    await rm(join(site, "_content", "en", "books", firstBook), { recursive: true, force: true });
    for (const [file, frontMatter] of [
      [`en/${first}/index.md`, "title: Docs"],
      [`en/${first}/intro/index.md`, "title: Intro"],
      [`en/${first}/intro/setup.md`, "title: Setup"],
      ["en/books/guide/index.md", "title: Guide\ntranslationKey: guide"],
      ["en/books/guide/intro/index.md", "title: Intro\norder: 1"],
      ["en/books/guide/intro/setup.md", "title: Setup"],
      ["en/books/guide/later.md", "title: Later\norder: 2"],
      ["de/books/guide/index.md", "title: Anleitung\ntranslationKey: guide"]
    ]) {
      await mkdir(dirname(join(site, "_content", file)), { recursive: true });
      await writeFile(join(site, "_content", file), `---\n${frontMatter}\n---\n\nText.\n`);
    }
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
  });

  test("gives each book its own navigation, also for sections and docs of the same names", async () => {
    assert.equal(part(await page("en/books/guide/intro/setup"), '<nav aria-label="Documentation">', "</nav>"),
      '<nav aria-label="Documentation">\n<ul>\n  <li><a href="/en/books/guide/">Guide</a></li>\n' +
      '  <li><a href="/en/books/guide/intro/">Intro</a>\n    <ul>\n' +
      '      <li><a href="/en/books/guide/intro/setup/" aria-current="page">Setup</a></li>\n    </ul>\n  </li>\n' +
      '  <li><a href="/en/books/guide/later/">Later</a></li>\n</ul>\n</nav>');
    assert.equal(part(await page(`en/${first}/intro/setup`), '<nav aria-label="Documentation">', "</nav>"),
      `<nav aria-label="Documentation">\n<ul>\n  <li><a href="/en/${first}/">Docs</a></li>\n` +
      `  <li><a href="/en/${first}/intro/">Intro</a>\n    <ul>\n` +
      `      <li><a href="/en/${first}/intro/setup/" aria-current="page">Setup</a></li>\n    </ul>\n  </li>\n</ul>\n</nav>`);
    assert.ok((await page("de/books/guide")).includes('<nav aria-label="Dokumentation">\n<ul>\n' +
      '  <li><a href="/de/books/guide/" aria-current="page">Anleitung</a></li>\n</ul>\n</nav>'));
  });

  test('"blyss:books" of the main navigation is a menu of the start pages of the books in their order, or a link with one book', async () => {
    const config = join(site, "blyss.config.js");
    const source = await readFile(config, "utf8");
    assert.ok(source.includes(`{ translationKey: "blyss:books", label: "${booksLabel}" }`));
    assert.ok(source.includes(`books: ["${firstBook}"],`));
    const label = language => source.match(new RegExp(`${language}: \\{[\\s\\S]*?\\b${booksLabel}: "([^"]*)"`))[1];
    const titleOf = async file => (await readFile(join(site, "_content", file), "utf8")).match(/^title: (.*)$/m)[1];
    const menu = (language, entries) => `<li><details>\n          <summary>${label(language)}</summary>\n          <ul>\n` +
      entries.map(([url, title, current = ""]) => `            <li><a href="${url}"${current}>${title}</a></li>\n`).join("") + "          </ul>\n        </details></li>";
    assert.ok((await page("en/books/guide/intro/setup")).includes(menu("en", [[`/en/${first}/`, "Docs"], ["/en/books/guide/", "Guide", ' aria-current="true"']])));
    assert.ok((await page("de/books/guide")).includes(menu("de", [[`/de/${first}/`, await titleOf(`de/${first}/index.md`)],
      ["/de/books/guide/", "Anleitung", ' aria-current="page"']])));
    // The books that books names come first, in its order, which passes over a name without a book; a language with one
    // book has a link to it.
    const german = join(site, "_content", "de", "books", "guide", "index.md");
    const start = await readFile(german, "utf8");
    try {
      await writeFile(config, source.replace(`books: ["${firstBook}"],`, 'books: ["missing", "guide"],'));
      await rm(german);
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      assert.ok((await page("en/pages/about")).includes(menu("en", [["/en/books/guide/", "Guide"], [`/en/${first}/`, "Docs"]])));
      const html = await page(`de/${first}`);
      assert.doesNotMatch(html, /<details>/);
      assert.ok(html.includes(`<li><a href="/de/${first}/" aria-current="page">${label("de")}</a></li>`));
    } finally {
      await writeFile(config, source);
      await writeFile(german, start);
      assert.equal(run(["build"], site).status, 0);
    }
  });

  test("never links the last or the first doc of a book to a doc of another book", async () => {
    const pager = (...links) => '<nav aria-label="Pagination">\n<ul>\n' + links.map(link => `  <li>${link}</li>\n`).join("") + "</ul>\n</nav>";
    assert.equal(part(await page(`en/${first}/intro/setup`), '<nav aria-label="Pagination">', "</nav>"),
      pager(`<a href="/en/${first}/intro/" rel="prev">Previous: Intro</a>`));
    assert.equal(part(await page("en/books/guide"), '<nav aria-label="Pagination">', "</nav>"),
      pager('<a href="/en/books/guide/intro/" rel="next">Next: Intro</a>'));
    assert.equal(part(await page("en/books/guide/later"), '<nav aria-label="Pagination">', "</nav>"),
      pager('<a href="/en/books/guide/intro/setup/" rel="prev">Previous: Setup</a>'));
  });

  test("publishes the docs of every book as docs, with their translations, in the sitemap", async () => {
    const html = await page("en/books/guide/later");
    assert.ok(html.includes('<body data-kind="book" '));
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    assert.equal(graph.find(node => node["@type"] === "TechArticle").url, "https://example.com/en/books/guide/later/");
    // A doc of a section with the name of a section of another book is part of its own book.
    const setup = JSON.parse((await page("en/books/guide/intro/setup")).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
    assert.deepEqual(setup.at(-1).itemListElement.map(item => item.item),
      ["en/books/guide/", "en/books/guide/intro/", "en/books/guide/intro/setup/"].map(path => `https://example.com/${path}`));
    assert.ok((await page("en/books/guide")).includes('<link rel="alternate" hreflang="de" href="https://example.com/de/books/guide/">'));
    const sitemap = await readFile(join(site, "public", "sitemap.xml"), "utf8");
    for (const url of ["en/books/guide/intro/setup/", `en/${first}/intro/setup/`, "de/books/guide/"]) {
      assert.ok(sitemap.includes(`<loc>https://example.com/${url}</loc>`), url);
    }
  });

  test("gives each book a feed of its own docs and links its docs to that feed", async () => {
    for (const book of [first, "books/guide"]) {
      const path = `en/${book}`;
      const feed = await readFile(join(site, "public", path, "feed.xml"), "utf8");
      const links = [...feed.matchAll(/<item>\s*<title>[^<]*<\/title>\s*<link>([^<]+)<\/link>/g)].map(match => match[1]);
      assert.ok(links.includes(`https://example.com/${path}/intro/setup/`));
      assert.ok(links.every(link => link.startsWith(`https://example.com/${path}/`)), links.join("\n"));
      const html = await page(`${path}/intro/setup`);
      assert.ok(html.includes(`href="/${path}/feed.xml"`));
      const other = book === first ? "books/guide" : first;
      assert.ok(!html.includes(`href="/en/${other}/feed.xml"`));
    }
  });

  test("names the start page that a section of another book lacks", async () => {
    const doc = join(guide, "empty", "doc.md");
    const index = join(guide, "empty", "index.md");
    await mkdir(join(site, guide, "empty"));
    try {
      await writeFile(join(site, doc), "---\ntitle: Doc\n---\n");
      const result = run(["build"], site);
      assert.equal(result.status, 1);
      assert.equal(result.stderr, `Cannot build ${doc}: there is no ${index}, the start page of its section.\n` +
        `Add ${index}: its title names the section in the navigation.\n`);
    } finally {
      await rm(join(site, guide, "empty"), { recursive: true });
    }
  });

  test("blyss new puts a doc into the book of --book, the first by default, which blyss check names, and reuses no translationKey", async () => {
    const created = { guide: join(guide, "hello-world.md"), book: join("_content", "en", "books", firstBook, "first.md") };
    try {
      for (const [args, file, key] of [[["--book", "guide", "Hello World"], created.guide, "guide-hello-world"],
        [["First"], created.book, `${firstBook}-first`]]) {
        const result = run(["new", "doc", ...args], site);
        assert.equal(result.stdout, `Created ${file} as a draft: remove its line draft: true to publish it.\n`, result.stderr);
        assert.match(await readFile(join(site, file), "utf8"), new RegExp(`^translationKey: ${key}$`, "m"));
      }
      const { warnings } = JSON.parse(run(["check", "--json"], site).stdout);
      const advice = file => warnings.find(warning => warning.file === file)?.message.replace(/^.*, as in /, "");
      assert.equal(advice(created.guide), 'blyss new doc --book guide --lang de --key guide-hello-world "<title>".');
      assert.equal(advice(created.book), `blyss new doc --lang de --key ${firstBook}-first "<title>".`);
      for (const [args, message] of [
        [["doc", "--book", "manual", "Title"], `Cannot create a doc in the book "manual": there is no such book, only ${firstBook}, guide.\n` +
          'Start it with its start page, as in blyss new doc --book manual --slug index "<title>".\n'],
        [["doc", "--book", "My guide", "Title"], 'Cannot create a doc in the book "My guide": the name of a book consists of ' +
          'lower-case Latin letters, digits and hyphens, such as "guide", since URLs use it as a directory.\n'],
        [["page", "--book", "guide", "Title"], 'Cannot create a page in the book "guide": a book holds docs, so --book is for blyss new doc.\n'],
        [["page", "Guide Hello World"], `Cannot create ${join("_content", "en", "pages", "guide-hello-world.md")}: its translationKey ` +
          `"guide-hello-world" is that of ${created.guide} already.\n` +
          "Give the new one a translationKey of its own with --key, or a slug of its own with --slug.\n"],
        [["doc", "--lang", "de", "--slug", "first", "Erste Schritte"], `Cannot create ${join("_content", "de", "books", firstBook, "first.md")}: ` +
          `its translationKey "${firstBook}-first" is that of ${created.book} already.\n` +
          `Give --key ${firstBook}-first to make the new one the translation of ${created.book}, or give it a translationKey of its own with --key.\n`]
      ]) {
        const result = run(["new", ...args], site);
        assert.equal(result.status, 1, args.join(" "));
        assert.equal(result.stderr, message);
      }
      await assert.rejects(stat(join(site, "_content", "en", "pages", "guide-hello-world.md")), { code: "ENOENT" });
      await assert.rejects(stat(join(site, "_content", "de", "books", firstBook, "first.md")), { code: "ENOENT" });
      await assert.rejects(stat(join(site, "_content", "en", "books", "manual")), { code: "ENOENT" });
    } finally {
      for (const file of Object.values(created)) await rm(join(site, file), { force: true });
    }
  });

  test("blyss new starts a book with its start page, the first of a website without books", async () => {
    const manual = join("_content", "en", "books", "manual");
    try {
      for (const [args, file, key] of [[["--book", "manual", "--slug", "index", "Manual"], join(manual, "index.md"), "manual"],
        // The start page of the new book is a draft, which makes it a book as well.
        [["--book", "manual", "Setup"], join(manual, "setup.md"), "manual-setup"]]) {
        const result = run(["new", "doc", ...args], site);
        assert.equal(result.stdout, `Created ${file} as a draft: remove its line draft: true to publish it.\n`, result.stderr);
        assert.match(await readFile(join(site, file), "utf8"), new RegExp(`^translationKey: ${key}$`, "m"));
      }
    } finally {
      await rm(join(site, manual), { recursive: true, force: true });
    }
    const bookless = join(sandbox, "bookless");
    await createSite(bookless);
    for (const language of ["en", "de"]) await rm(join(bookless, "_content", language, "books"), { recursive: true, force: true });
    // The advice starts the book in the language of the doc, which needs its start page there.
    const result = run(["new", "doc", "--lang", "de", "Titel"], bookless);
    assert.equal(result.status, 1);
    assert.equal(result.stderr, "Cannot create a doc: there is no book yet.\n" +
      'Start one with its start page, as in blyss new doc --book guide --slug index --lang de "<title>".\n');
    const args = result.stderr.match(/, as in blyss new (.+) "<title>"\.\n$/)[1].split(" ");
    const start = run(["new", ...args, "Anleitung"], bookless);
    assert.equal(start.status, 0, start.stderr);
    assert.equal(run(["new", "doc", "--lang", "de", "Titel"], bookless).stdout,
      `Created ${join("_content", "de", "books", "guide", "titel.md")} as a draft: remove its line draft: true to publish it.\n`);
  });

  test("blyss new creates a doc only in a language with the start page of its book, whose translation it advises", async () => {
    const [english, german] = ["en", "de"].map(language => join("_content", language, "books", "manual"));
    try {
      assert.equal(run(["new", "doc", "--book", "manual", "--slug", "index", "--key", "handbook", "Manual"], site).status, 0);
      const refused = run(["new", "doc", "--book", "manual", "--lang", "de", "Einrichtung"], site);
      assert.equal(refused.status, 1);
      assert.equal(refused.stderr, `Cannot create ${join(german, "einrichtung.md")}: there is no ${join(german, "index.md")}, ` +
        "the start page of its book.\n" +
        'Create the start page first, as in blyss new doc --book manual --slug index --lang de --key handbook "<title>".\n');
      await assert.rejects(stat(join(site, german)), { code: "ENOENT" });
      const args = refused.stderr.match(/, as in blyss new (.+) "<title>"\.\n$/)[1].split(" ");
      for (const command of [[...args, "Handbuch"], ["doc", "--book", "manual", "--lang", "de", "Einrichtung"]]) {
        const result = run(["new", ...command], site);
        assert.equal(result.status, 0, result.stderr);
      }
      const check = run(["check", "--json"], site);
      assert.equal(check.status, 0, check.stdout);
      const { translations } = JSON.parse(check.stdout);
      assert.deepEqual(translations.find(entry => entry.translationKey === "handbook")?.missing, []);
    } finally {
      for (const book of [english, german]) await rm(join(site, book), { recursive: true, force: true });
    }
  });

  test("blyss check and blyss new suggest commands that sh and PowerShell read with the translationKey as it is", { skip: process.platform === "win32" && "reads the suggested commands with sh" }, async t => {
    const [english, german] = ["en", "de"].map(language => join("_content", language, "books", "manual"));
    const shells = [["sh"], ["pwsh", "-NoProfile", "-NonInteractive"]].filter(([shell, ...options]) => !spawnSync(shell, [...options, "-c", "exit"]).error);
    if (shells.length < 2) t.diagnostic("PowerShell (pwsh) is not installed: only sh reads the suggested commands.");
    // A shell would read the apostrophe as a quote and $5 as a parameter; PowerShell would read -v1.0 as -v1 and .0.
    for (const [key, argument] of [["user's-manual", `"user's-manual"`], ["it's-$5", `it"'"'s-$5'`], ["-v1.0", `"-v1.0"`]]) {
      try {
        assert.equal(run(["new", "doc", "--book", "manual", "--slug", "index", "--key", key, "Manual"], site).status, 0);
        const suggestion = `, as in blyss new doc --book manual --slug index --lang de --key ${argument} "<title>".`;
        const { warnings } = JSON.parse(run(["check", "--json"], site).stdout);
        const message = warnings.find(warning => warning.file === join(english, "index.md"))?.message;
        assert.ok(message?.endsWith(suggestion), message);
        const refused = run(["new", "doc", "--book", "manual", "--lang", "de", "Einrichtung"], site);
        assert.ok(refused.stderr.endsWith(`${suggestion}\n`), refused.stderr);
        // The arguments of the suggested command, one per line, as each shell reads them.
        const suggested = message.match(/, as in blyss new (.+) "<title>"\.$/)[1];
        const args = ["doc", "--book", "manual", "--slug", "index", "--lang", "de", "--key", key];
        for (const [shell, ...options] of shells) {
          const { stdout } = spawnSync(shell, [...options, "-c", `printf '%s\\n' ${suggested}`], { encoding: "utf8" });
          assert.deepEqual({ [shell]: stdout.split("\n").slice(0, -1) }, { [shell]: args });
        }
        const created = run(["new", ...args, "Handbuch"], site);
        assert.equal(created.stdout, `Created ${join(german, "index.md")} as a draft: remove its line draft: true to publish it.\n`, created.stderr);
        const { translations } = JSON.parse(run(["check", "--json"], site).stdout);
        assert.deepEqual(translations.find(entry => entry.translationKey === key)?.missing, []);
      } finally {
        for (const book of [english, german]) await rm(join(site, book), { recursive: true, force: true });
      }
    }
  });
});

describe("a site with drafts", () => {
  let site;
  const page = path => readFile(join(site, "public", path), "utf8");
  const drafts = { post: join("_content", "en", "posts", "zeppelin.md"), page: join("_content", "en", "pages", "quokka.md"),
    doc: join("_content", "en", "books", firstBook, "yucca.md") };
  // The pages of the output, and its sitemap, that name a draft or link to one.
  const traces = async () => {
    const files = (await listFiles(join(site, "public"))).filter(file => /\.(?:html|xml)$/.test(file));
    const texts = await Promise.all(files.map(page));
    return files.filter((file, index) => /zeppelin|quokka|yucca|xylophone/i.test(texts[index]));
  };

  before(async () => {
    site = join(sandbox, "drafts");
    await createSite(site);
    // A draft of each kind: the newest post, with a tag of its own and a German translation that is published, a
    // page whose date is not one yet, and the first doc of the documentation.
    await writeFile(join(site, drafts.post),
      "---\ntitle: Zeppelin\ndate: 2026-12-24\ntranslationKey: zeppelin\ntags: [Xylophone]\ndraft: true\n---\n\nText.\n");
    await writeFile(join(site, "_content", "de", "posts", "luftschiff.md"),
      "---\ntitle: Luftschiff\ndate: 2026-12-24\ntranslationKey: zeppelin\n---\n\nText.\n");
    await writeFile(join(site, drafts.page), "---\ntitle: Quokka\ndate: soon\ndraft: true\n---\n\nText.\n");
    await writeFile(join(site, drafts.doc), "---\ntitle: Yucca\norder: 0\ndraft: true\n---\n\nText.\n");
  });

  test("leaves a draft out of the pages, the lists, the navigation, the translations and the sitemap, unchecked, and names it", async () => {
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(await traces(), []);
    // The German post is published without its English translation.
    assert.doesNotMatch(await page("de/posts/luftschiff/index.html"), /hreflang="(?:en|x-default)"/);
    for (const file of Object.values(drafts)) assert.ok(result.stdout.includes(`Left out the draft ${file}\n`), file);
    assert.doesNotMatch(result.stdout, /\(draft\)|draft\(s\)/);
  });

  test("builds the drafts for --drafts, checked like every page and marked in the output of the build", async () => {
    // Only now does the date of the draft page matter.
    const unchecked = run(["build", "--drafts"], site);
    assert.equal(unchecked.status, 1);
    assert.equal(unchecked.stderr, `Cannot build ${drafts.page}: its date "soon" is not a date.\n` +
      "Write a date as 2026-11-10, or with its time as 2026-11-10T09:30:00+01:00.\n");
    await writeFile(join(site, drafts.page), "---\ntitle: Quokka\ndraft: true\n---\n\nText.\n");
    const result = run(["build", "--drafts"], site);
    assert.equal(result.status, 0, result.stderr);
    for (const url of ["/en/posts/zeppelin/", "/en/pages/quokka/", `/en/books/${firstBook}/yucca/`]) {
      assert.ok(result.stdout.includes(`Built ${url} (draft)\n`), url);
    }
    assert.match(result.stdout, /\nBlyss built \d+ localized page\(s\), including 3 draft\(s\)\.\n$/);
    assert.doesNotMatch(result.stdout, /Left out/);
    // The draft post leads the archive, has the page of its tag and is the translation of the German post; the draft
    // doc is in the navigation.
    const archive = await page("en/posts/index.html");
    assert.ok(archive.slice(archive.indexOf("<main>")).includes(
      '<ul>\n  <li><time datetime="2026-12-24">2026-12-24</time> <a href="/en/posts/zeppelin/">Zeppelin</a></li>'));
    assert.ok((await page("en/tags/xylophone/index.html")).includes('<a href="/en/posts/zeppelin/">Zeppelin</a>'));
    assert.ok((await page("de/posts/luftschiff/index.html"))
      .includes('<link rel="alternate" hreflang="en" href="https://example.com/en/posts/zeppelin/">'));
    const book = await page(`en/books/${firstBook}/index.html`);
    const navigation = book.slice(book.indexOf('<nav aria-label="Documentation">'));
    assert.ok(navigation.slice(0, navigation.indexOf("</nav>")).includes(`<li><a href="/en/books/${firstBook}/yucca/">Yucca</a></li>`));
    assert.ok((await page("en/pages/quokka/index.html")).includes("<h1>Quokka</h1>"));
    assert.ok((await page("sitemap.xml")).includes(`<loc>https://example.com/en/books/${firstBook}/yucca/</loc>`));
  });

  test("refuses a doc whose section has a draft as its start page and a draft that is neither true nor false", async () => {
    const index = join("_content", "en", "books", firstBook, "guides", "index.md");
    const doc = join("_content", "en", "books", firstBook, "guides", "setup.md");
    await mkdir(join(site, dirname(index)));
    await writeFile(join(site, index), "---\ntitle: Guides\ndraft: true\n---\n");
    for (const [frontMatter, message] of [
      ["title: Setup", `Cannot build ${doc}: ${index}, the start page of its section, is a draft.\n` +
        "Make the doc a draft as well, or publish the start page: its title names the section in the navigation.\n"],
      ["title: Setup\ndraft: yes", `Cannot build ${doc}: its draft "yes" is neither true nor false.\n` +
        "Set draft to true to leave the page out of the build, or remove the field to publish it.\n"]
    ]) {
      await writeFile(join(site, doc), `---\n${frontMatter}\n---\n`);
      const result = run(["build"], site);
      assert.equal(result.status, 1, frontMatter);
      assert.equal(result.stderr, message);
    }
    // A section of drafts alone is left out as a whole.
    await writeFile(join(site, doc), "---\ntitle: Setup\ndraft: true\n---\n");
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
    await assert.rejects(stat(join(site, "public", "en", "books", firstBook, "guides")), { code: "ENOENT" });
  });
});

describe("a site with its own main navigation", () => {
  let site;
  let config;
  // With a post a page, the page of the archive that only the draft post below makes.
  const draftPage = englishPosts.length + 1;
  const block = source => source.slice(source.indexOf("  mainNavigation: ["), source.indexOf("\n  ],\n", source.indexOf("  mainNavigation: [")) + 6);
  // Each link of the main navigation of a page, as its href, its aria-current and its text.
  const links = async path => {
    const html = await readFile(join(site, "public", path, "index.html"), "utf8");
    const nav = html.match(/<nav aria-label="(?:Main navigation|Hauptnavigation)">.*?<\/nav>/s)?.[0] ?? "";
    return [...nav.matchAll(/<li><a ([^>]*?)href="([^"]*)"([^>]*)>([^<]*)<\/a><\/li>/g)].map(([, before, href, after, text]) => `${before}${href}${after} ${text}`);
  };

  before(async () => {
    site = join(sandbox, "main-navigation");
    await createSite(site);
    const source = await readFile(join(site, "blyss.config.js"), "utf8");
    // A link without a label, to an archive of several pages, to a page without a German translation, to a draft, to
    // the page of a tag and to a page of the archive that only a draft post makes, and to another website, whose
    // address lacks the // that a browser needs, with labels of the site's own.
    config = source.replace(block(source), `  mainNavigation: [
    { translationKey: "about" },
    { translationKey: "blyss:posts" },
    { translationKey: "faq" },
    { translationKey: "plans", label: "plans" },
    { translationKey: "blyss:tags/roadmap" },
    { translationKey: "blyss:posts/page/${draftPage}" },
    { href: "https:github.com/Blooniverse/Blyss?tab=readme&lang=en", label: "source" },
    { href: "https://example.com/", label: "source", icon: "/assets/img/source.svg" },
    { translationKey: "faq", icon: "/assets/img/faq.svg" }
  ],\n`).replace('about: "About",', 'about: "About", plans: "Plans", source: "Source",')
      .replace('about: "Über uns",', 'about: "Über uns", plans: "Pläne", source: "Quelltext",').replace("pageSize: 10", "pageSize: 1");
    assert.equal((config.match(/plans: "/g) ?? []).length, 2);
    await writeFile(join(site, "blyss.config.js"), config);
    await writeFile(join(site, "_content", "en", "pages", "faq.md"), "---\ntitle: Questions & answers\ntranslationKey: faq\n---\n\n" +
      "[Other](https://example.org/a?b=1&c=2) [own](https://example.com/en/) [root](/en/) " +
      '<a href="https://example.org/b" target="_self">kept</a> <a href="https://example.org/c" rel="nofollow">merged</a>\n');
    await writeFile(join(site, "_content", "en", "pages", "plans.md"), "---\ntitle: Plans\ntranslationKey: plans\ntags: [Roadmap]\ndraft: true\n---\n\nText.\n");
    await writeFile(join(site, "_content", "en", "posts", "roadmap.md"),
      "---\ntitle: Roadmap\ndate: 2026-12-01\ndraft: true\n---\n\nText.\n");
  });

  test("links the pages of each language in their order, by their labels or titles, and leaves out those it lacks", async () => {
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
    const source = "target=_blank rel=noopener https://github.com/Blooniverse/Blyss?tab=readme&amp;lang=en";
    assert.deepEqual(await links("en/pages/about"), ['/en/pages/about/ aria-current="page" About', "/en/posts/ Posts",
      "/en/pages/faq/ Questions &amp; answers", `${source} Source`]);
    assert.deepEqual(await links("de/pages/about"), ['/de/pages/about/ aria-current="page" Über uns', "/de/posts/ Beiträge",
      `${source} Quelltext`]);
    assert.deepEqual(await links("en/posts/page/2"), ["/en/pages/about/ About", '/en/posts/ aria-current="true" Posts',
      "/en/pages/faq/ Questions &amp; answers", `${source} Source`]);
    // A link with an icon shows the icon, with the text of the link as its alternative text.
    const html = await readFile(join(site, "public", "en", "pages", "faq", "index.html"), "utf8");
    assert.match(html, /<li><a href="https:\/\/example\.com\/"><img src="\/assets\/img\/source\.svg" alt="Source"><\/a><\/li>/);
    assert.match(html, /<li><a href="\/en\/pages\/faq\/" aria-current="page"><img src="\/assets\/img\/faq\.svg" alt="Questions &amp; answers"><\/a><\/li>/);
    assert.doesNotMatch(await readFile(join(site, "public", "de", "pages", "about", "index.html"), "utf8"), /faq\.svg/);
  });

  test("opens a link to another website in a new tab, unless it has a target of its own", async () => {
    const html = await readFile(join(site, "public", "en", "pages", "faq", "index.html"), "utf8");
    const content = html.match(/<p>\s*<a target=_blank rel=noopener href="https:\/\/example\.org\/a.*?<\/p>/s)?.[0];
    assert.ok(content, html);
    assert.match(content, /<a target=_blank rel=noopener href="https:\/\/example\.org\/a\?b=1&amp;c=2">Other<\/a>/);
    assert.match(content, /<a href="https:\/\/example\.com\/en\/">own<\/a>/);
    assert.match(content, /<a href="\/en\/">root<\/a>/);
    assert.match(content, /<a href="https:\/\/example\.org\/b" target="_self">kept<\/a>/);
    assert.match(content, /<a target=_blank href="https:\/\/example\.org\/c" rel="nofollow noopener">merged<\/a>/);
  });

  test("leaves the links below the path of baseUrl, scripts, styles and comments as they are, and reads the HTML as a browser does", () => {
    const base = "https://user.github.io/blog";
    assert.equal(withExternalLinks('<a href="https://user.github.io/blog/x/">in</a><a href="https://user.github.io/blogger/">out</a>', base),
      '<a href="https://user.github.io/blog/x/">in</a><a target=_blank rel=noopener href="https://user.github.io/blogger/">out</a>');
    const café = '<a href="https://example.com/caf%c3%a9/en/">in</a>';
    assert.equal(withExternalLinks(café, "https://example.com/caf%C3%A9"), café);
    const untouched = "<script>a.innerHTML = \"<a href='https://x.org'>\";</script><style>a{}</style><!-- <a href=\"https://x.org\"> -->" +
      "<a title=' href=\"https://x.org\"' href=\"/in/\">in</a>";
    assert.equal(withExternalLinks(untouched, base), untouched);
    // A text such as that of a script ends at an end tag after its start tag, and a tag that never ends hides the rest.
    for (const inert of [`<script data-end="</script>">const html = "<a href='https://x.org/'>";</script>`,
      `<title data-end="</title>"><a href="https://x.org/"></title>`, `<script><!--<script></script><a href="https://x.org/"></script>`,
      `<script><!--<script>--!></script><a href="https://x.org/"></script>`,
      `<div data-template="<a href='https://x.org/' rel='onmouseover=alert(1)'>`]) {
      assert.equal(withExternalLinks(inert, base), inert);
    }
    assert.equal(withExternalLinks('<a href="https://x.org" title="a>b">x</a>', base), '<a target=_blank rel=noopener href="https://x.org" title="a>b">x</a>');
    assert.equal(withExternalLinks("<a href=https://x.org/docs/ title=it's>x</a><p>it's</p>", base),
      "<a target=_blank rel=noopener href=https://x.org/docs/ title=it's>x</a><p>it's</p>");
    const inert = `<div data-template="<a href='https://x.org/'>"></div><textarea><a href="https://x.org"></textarea><script>`;
    assert.equal(withExternalLinks(`${inert}<a href="https://x.org">`, base), `${inert}<a href="https://x.org">`);
    assert.equal(withExternalLinks('<style-guide><a href="https://x.org">x</a></style-guide><style>a{}</style>', base),
      '<style-guide><a target=_blank rel=noopener href="https://x.org">x</a></style-guide><style>a{}</style>');
    assert.equal(withExternalLinks('<a href="https&#58;//x.org/">x</a><a href="https:&bsol;&bsol;x.org">y</a>', base),
      '<a target=_blank rel=noopener href="https&#58;//x.org/">x</a><a target=_blank rel=noopener href="https:&bsol;&bsol;x.org">y</a>');
    assert.equal(withExternalLinks('<a href="https://&#128;.example/">x</a><a href="https://&#129;.example/">y</a>', base),
      '<a target=_blank rel=noopener href="https://&#128;.example/">x</a><a href="https://&#129;.example/">y</a>');
    assert.equal(withExternalLinks('<a href="//example.com/en/">x</a>', "http://example.com"), '<a href="//example.com/en/">x</a>');
    const inertToo = `<div title="x"data-html="<a href='https://x.org'>"></div><img alt="<a href='https://x.org'>" / ><!--> -->`;
    assert.equal(withExternalLinks(`${inertToo}<a href="\\\\x.org">x</a><a href="https:x.org">y</a>`, "https://example.com"),
      `${inertToo}<a target=_blank rel=noopener href="\\\\x.org">x</a><a href="https:x.org">y</a>`);
    assert.equal(withExternalLinks('<a href="https&Colon;//x.org/">x</a><a href="https:&tab;//x.org/">y</a>', base), '<a href="https&Colon;//x.org/">x</a><a href="https:&tab;//x.org/">y</a>');
    const unclosed = `<a ${"x=y/".repeat(40)}`;
    assert.equal(withExternalLinks(unclosed, base), unclosed);
  });

  test("adds noopener to a rel of its own, and where a browser may read the HTML otherwise, only what holds however it is read", () => {
    const base = "https://example.com";
    assert.equal(withExternalLinks('<a href=https://x.org rel=nofollow>a</a><a href=https://x.org rel="">b</a><a href=https://x.org rel>c</a>' +
      `<a href=https://x.org rel=noreferrer>d</a><a href="https://x.org" rel='" onclick="alert(1)'>e</a><a href=https://x.org rel/>f</a>`, base),
    '<a target=_blank href=https://x.org rel=nofollow&#32;noopener>a</a><a target=_blank href=https://x.org rel="noopener">b</a>' +
      `<a target=_blank href=https://x.org rel=noopener>c</a><a target=_blank href=https://x.org rel=noreferrer>d</a>` +
      `<a target=_blank href="https://x.org" rel='" onclick="alert(1) noopener'>e</a><a href=https://x.org rel/>f</a>`);
    // In svg, a CDATA section holds text and "/>" closes a title, before a later noscript, style or title too, "/>"
    // closes an svg, a script keeps its links, past a style in it too, as it holds text in a foreignObject, and a
    // noscript holds the tags that a browser without JavaScript shows, an svg too.
    const foreign = "<noscript><a href=https://x.org>a<svg><title>t</title></svg></a></noscript><svg><title>t</title>" +
      `<style><![CDATA[ a > b {} ]]></style><script><![CDATA[ if (a > 0 && b<c) {} ]]></script><foreignObject><script>` +
      `s = "<style></style><a href='https://x.org'>";</script></foreignObject><a href=https://x.org>b</a><title/></svg>` +
      "<svg/><style><a href=https://x.org/><x y='</style>'><a href=https://x.org>c</a><noscript><a href=https://x.org>d</a>" +
      "</noscript><svg><style>a {}</style><title>t</title></svg><a href=https://x.org>e</a>";
    assert.equal(withExternalLinks(foreign, base), foreign.replaceAll("<a href=https://x.org>", "<a target=_blank rel=noopener href=https://x.org>"));
    // Where a browser with JavaScript, or one that has left an svg or a math or stays in it, would read the tags
    // otherwise, the search stops.
    for (const parted of [`<svg><title><x y="</title><a href='https://x.org/' rel='onmouseover=alert(1)'>"></x></title></svg>`,
      `<svg><script><![CDATA[ s = "</script><a href='https://x.org/'>"; ]]></script>`,
      `<noscript><title></noscript><base data-x="</title>" <a href=https://x.org/>`,
      `<noscript><!--</noscript><form data-x="-->" <a href=https://x.org/>`,
      `<noscript><svg><title>t</title></svg><!--</noscript><base data-x="-->" <a href=https://x.org/>`,
      `<svg><p><![CDATA[ > <base data-x="]]>" <a href=https://x.org/>`,
      `<svg><foreignObject><div><![CDATA[ > <base data-x="]]>" <a href=https://x.org/>`,
      `<svg><foreignObject><noscript><![CDATA[ > <base data-x="]]>" <a href=https://x.org/>`,
      `<svg><foreignObject><![CDATA[ > <!-- ]]><base data-x="-->" <a href=https://x.org/>`,
      `<svg><style><p><![CDATA[ > <base data-x="]]></style>" <a href=https://x.org/>`,
      `<svg><title><![CDATA[ > <base data-x="]]></title>" <a href=https://x.org/>`,
      `<noscript><svg><title></noscript><plaintext></title><a href=https://x.org/>`,
      `<noscript><svg><foreignObject><title></foreignObject></svg></noscript><x y='</title><base z="'>" <a href=https://x.org/>`,
      `<svg><title><style><x a='</style><base b="'>" <a href=https://x.org/>`,
      `<svg><foreignObject><title><style></style><x y='</title><base data-x="'>" <a href=https://x.org/>`,
      `<svg><foreignObject><style><x a='</style><base b="'>" <a href=https://x.org/>`,
      `<svg><script/><foreignObject><x y="<!--"><script/><x z='</script><base data-x="'>" <a href=https://x.org/></script>`,
      `<svg><title><style></svg></style></title><style><p><base z='</style>' <a href=https://x.org/>`,
      `<svg></math><style><p><base z='</style>' <a href=https://x.org/>`,
      `<svg><title/></svg><math><mi><title></math><svg></title></svg></mi><style><p><base z='</style>' <a href=https://x.org/>`]) {
      assert.equal(withExternalLinks(parted, base), parted);
    }
    for (const start of ["<svg></svg>", "<math></math>", "<select></select>", "<noscript></noscript>", "<template><col></template>",
      "<svg><script/><script/></svg>", "<!-- c --><svg><script/><script>s</script></svg>"]) {
      assert.equal(withExternalLinks(`${start}<a href=https://x.org rel=nofollow>a</a><a href=https://x.org>b</a>`, base),
        `${start}<a href=https://x.org rel=nofollow>a</a><a target=_blank rel=noopener href=https://x.org>b</a>`);
    }
  });

  test("links a draft, and the pages that only drafts make, for --drafts only", async () => {
    try {
      const result = run(["build", "--drafts"], site);
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(await links("en/pages/about"), ['/en/pages/about/ aria-current="page" About', "/en/posts/ Posts",
        "/en/pages/faq/ Questions &amp; answers", "/en/pages/plans/ Plans", "/en/tags/roadmap/ Tag: Roadmap",
        `/en/posts/page/${draftPage}/ Posts – Page ${draftPage}`,
        "target=_blank rel=noopener https://github.com/Blooniverse/Blyss?tab=readme&amp;lang=en Source"]);
    } finally {
      assert.equal(run(["build"], site).status, 0);
    }
  });

  test("leaves out the navigation without links", async () => {
    await writeFile(join(site, "blyss.config.js"), config.replace(block(config), "  mainNavigation: [],\n"));
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      const html = await readFile(join(site, "public", "en", "pages", "about", "index.html"), "utf8");
      assert.match(html, /<a class="logo" href="\/en\/">.*?<\/a>\s*<search /s);
    } finally {
      await writeFile(join(site, "blyss.config.js"), config);
    }
  });

  test("lets a website of drafts only link the lists that its drafts make", async () => {
    const drafts = join(sandbox, "main-navigation-drafts");
    await createSite(drafts);
    const files = (await listFiles(join(drafts, "_content"))).filter(file => /^(?:en|de)\/(?:pages|posts|books)\/.*\.md$/.test(file));
    assert.ok(files.length);
    for (const file of files) {
      const source = await readFile(join(drafts, "_content", file), "utf8");
      await writeFile(join(drafts, "_content", file), source.replace(/^---\n/, "---\ndraft: true\n"));
    }
    const result = run(["build"], drafts);
    assert.equal(result.status, 0, result.stderr);
    const all = run(["build", "--drafts"], drafts);
    assert.equal(all.status, 0, all.stderr);
    const html = await readFile(join(drafts, "public", "en", "index.html"), "utf8");
    assert.ok(html.includes('<li><a href="/en/posts/">Posts</a></li>'));
  });
});

describe("a site with its own fragments", () => {
  let site;
  const page = path => readFile(join(site, "public", path), "utf8");

  before(async () => {
    site = join(sandbox, "fragments");
    await createSite(site);
    await writeFile(join(site, "_content", "en", "notice.md"), "---\ntitle: Notice\n---\n\nClosed on *Monday*.\n");
    // A fragment shows components as a page does, hides what a comment hides as a region does, up to the next line
    // that ends in --> or --!>, also within a directive between backticks, a block of HTML, which stays whole, and a
    // formula, keeps the blocks around a comment apart, as a page does, which ends a list at a comment, and keeps a
    // name that is no component as written. A comment leaves nothing within <pre> or <textarea>, also on the line of
    // another element, nor among the options of a directive or at the ends of its text, which is empty if the comment
    // hides all of it. A comment of HTML around one ends where it begins, as in a page, on its own or in a block of HTML.
    await writeFile(join(site, "_content", "en", "banner.md"), "---\ntitle: Banner\n---\n\nToday:\n\n" +
      "```{componentSlider}\n---\nstart: 0\nend: 4\nsteps: []\n---\n```\n\n{{componentSlyder}}\n\n<!--\n```{componentMermaid}\nflowchart LR\n  a --> b\n```\n-->\n" +
      "\n<!--\nA note -->\n\nAfter the note.\n\n<!--\nAnother note --!>\n\nAfter the other note.\n\n" +
      "```{componentFlower}\n```\n<!--\n```{componentGallery}\n```\n-->\n{{componentSlyder}}\n\n" +
      "```{note}\n<!--\nflowchart LR\n  c --> d\nHidden in a callout.\n-->\nShown in a callout.\n```\n\n- First\n<!--\n- Hidden\n-->\n- Last\n\n" +
      '<p class="social">\n<a href="/a">A</a>\n<!--\n<a href="/c">Hidden</a>\n-->\n<a href="/b">B</a>\n</p>\n\n$$\na + b\n<!--\nc + d\n-->\n$$\n\n' +
      "<pre>\nKept in a pre.\n<!--\nHidden in a pre.\n-->\nAlso kept.\n</pre>\n\n" +
      '<div class="form">\n  <textarea>\nKept in a text area.\n<!--\nHidden in a text area.\n-->\n  </textarea>\n</div>\n\n' +
      '<div class="note"><textarea>\nKept in another text area.\n<!--\nHidden in another text area.\n-->\n</textarea></div>\n\n' +
      "<!-- An old note\n<!--\nHidden in an old note.\n-->\nafter it. -->\n\n" +
      '<div class="todo">\n<!-- To do: a link to Mastodon\n<!--\n<a href="/x">Hidden in a block.</a>\n-->\n<a href="/y">Y</a>\n</div>\n\n' +
      ":::{image} /assets/img/blyss/logo.svg\n:alt: Logo\n<!--\n:width: 200\n-->\n:align: center\n:::\n\n" +
      ":::{figure} /assets/img/blyss/logo.svg\n<!--\nHidden before the options.\n-->\n---\nalt: A logo\n<!--\nwidth: 200\n-->\n---\nThe caption.\n:::\n\n" +
      ":::{tip} Remember to save.\n\n<!--\nHidden in a tip.\n-->\n:::\n");
    await writeFile(join(site, "_content", "en", "pages", "sliders.md"), "---\ntitle: Sliders\n---\n\n```{componentSlider}\n```\n");
    await writeFile(join(site, "_content", "en", "footer.md"),
      "---\n---\n\nBefore the first.\n\n#### First\n\n##### Within\n\nText.\n\n#### Second\n\n- Item\n");
    await rm(join(site, "_content", "de", "footer.md"));
    const documentFile = join(site, "templates", "document.html");
    const template = await readFile(documentFile, "utf8");
    await writeFile(documentFile, template.replace('  <div class="page">',
      '  <section class="notice"><h2>{{noticeTitle}}</h2>{{noticeContent}}</section>\n' +
      '  <section class="banner">{{bannerContent}}</section>\n  <div class="page">'));
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
  });

  test("splits a fragment into sections at its #### headings, with what stands before the first one as a section of its own", async () => {
    const footer = html => html.slice(html.indexOf('<div class="footer-sections">'), html.indexOf("</footer>"));
    assert.equal(footer(await page("en/pages/about/index.html")), '<div class="footer-sections">\n<div>\n<p>Before the first.</p>\n</div>\n' +
      '<div>\n<h4>First</h4>\n<h5>Within</h5>\n<p>Text.</p>\n</div>\n<div>\n<h4>Second</h4>\n<ul>\n<li>Item</li>\n</ul>\n</div>\n    </div>\n  ');
    assert.equal(footer(await page("de/pages/about/index.html")), '<div class="footer-sections">\n\n    </div>\n  ');
  });

  test("shows the components of a fragment, each with the next id of the page, a name that is no component as written, and nothing that a comment hides", async () => {
    const html = await page("en/pages/sliders/index.html");
    const banner = html.slice(html.indexOf('<section class="banner">'), html.indexOf('<div class="page">'));
    assert.ok(banner.startsWith('<section class="banner"><p>Today:</p>\n<link rel="stylesheet" href="/components/componentSlider/'));
    // The page shows the first slider, the banner the second and the overlay the third.
    assert.ok(banner.includes('<input id="componentSlider-2-input" type="range" min="0" max="4" value="2" '));
    assert.ok(html.includes('<input id="componentSlider-3-input" '));
    assert.ok(banner.includes("<p>{{componentSlyder}}</p>"));
    assert.ok(banner.includes("<!-- An old note\n<!---->\n<p>after it. --&gt;</p>"), banner);
    assert.ok(banner.includes('<div class="todo">\n<!-- To do: a link to Mastodon\n<!---->\n<a href="/y">Y</a>\n</div>'), banner);
    assert.doesNotMatch(banner.replace("<!-- An old note\n<!---->\n", "").replace("<!-- To do: a link to Mastodon\n<!---->\n", ""),
      /flowchart|<!--(?!-->)|A note|Another note|Hidden|<component-mermaid|<component-gallery/);
    assert.ok(banner.includes("<p>After the note.</p>\n<p>After the other note.</p>"));
    assert.match(banner, /<\/component-flower>\n<p>{{componentSlyder}}<\/p>\n<div class="admonition note" role="note">\n<p class="admonition-title">Note<\/p>\n<p>Shown in a callout\.<\/p>\n<\/div>/);
    assert.ok(banner.includes("<ul>\n<li>First</li>\n</ul>\n<ul>\n<li>Last</li>\n</ul>"), banner);
    assert.match(banner, /<p class="social">\n<a href="\/a">A<\/a>\n(?:<!---->\n)*<a href="\/b">B<\/a>\n<\/p>/);
    assert.match(banner, /<math display="block"[^>]*><mrow><mi>a<\/mi><mo>\+<\/mo><mi>b<\/mi><\/mrow><\/math>/);
    assert.ok(banner.includes("<pre>\nKept in a pre.\nAlso kept.\n</pre>"), banner);
    assert.ok(banner.includes('<div class="form">\n  <textarea>\nKept in a text area.\n  </textarea>\n</div>'), banner);
    assert.ok(banner.includes('<div class="note"><textarea>\nKept in another text area.\n</textarea></div>'), banner);
    assert.ok(banner.includes('<p class="align-center"><img src="/assets/img/blyss/logo.svg" alt="Logo"></p>'), banner);
    assert.ok(banner.includes('<figure>\n<img src="/assets/img/blyss/logo.svg" alt="A logo">\n<figcaption>\n<p>The caption.</p>\n</figcaption>\n</figure>'), banner);
    assert.ok(banner.includes('<div class="admonition tip" role="note">\n<p class="admonition-title">Tip</p>\n<p>Remember to save.</p>\n</div>'), banner);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(ids.length, new Set(ids).size);
    assert.ok((await page("de/pages/about/index.html")).includes('<section class="banner"></section>'));
  });

  test("gives templates each Markdown file directly in _content/<language>/ without publishing it", async () => {
    assert.ok((await page("en/posts/index.html")).includes(
      '<section class="notice"><h2>Notice</h2><p>Closed on <em>Monday</em>.</p>\n</section>'));
    assert.ok((await page("de/posts/index.html")).includes('<section class="notice"><h2></h2></section>'));
    for (const name of ["hero", "overlay", "notice", "footer"]) {
      await assert.rejects(stat(join(site, "public", "en", name)), { code: "ENOENT" });
    }
  });

  test("stops at a comment without an end, with the line that opens it, also within a directive between backticks, and keeps the previous output", async () => {
    const file = join("_content", "en", "notice.md");
    const source = await readFile(join(site, file), "utf8");
    const previous = await page("en/posts/index.html");
    try {
      for (const markdown of ["Closed.\n\n<!--\nA note\n\nOpen again.\n", "```{note}\nClosed.\n<!--\nA note\n```\n"]) {
        await writeFile(join(site, file), `---\ntitle: Notice\n---\n\n${markdown}`);
        const result = run(["build"], site);
        assert.equal(result.status, 1, markdown);
        const message = `Cannot build ${file}: the comment that opens on line 7 has no end, so it would hide the rest of the file.\n` +
          "End it with a line -->.";
        assert.equal(result.stderr, `${message}\n`);
        assert.equal(await page("en/posts/index.html"), previous);
        assert.deepEqual(JSON.parse(run(["check", "--json"], site).stdout).errors, [{ file, line: 7, message }]);
      }
    } finally {
      await writeFile(join(site, file), source);
    }
  });

  test("checks a fragment that no template shows", async () => {
    const file = join("_content", "en", "unused.md");
    const previous = await page("en/posts/index.html");
    try {
      await writeFile(join(site, file), "---\ntitle: Unused\n---\n\n:::{figure}\nNo image.\n:::\n");
      const result = run(["build"], site);
      assert.equal(result.status, 1);
      assert.match(result.stderr, new RegExp(`^Cannot build ${file.replaceAll("\\", "\\\\")}: its \\{figure\\} directive lacks its image: `));
      assert.equal(await page("en/posts/index.html"), previous);
      assert.equal(run(["check"], site).status, 1);
    } finally {
      await rm(join(site, file));
    }
  });

  test("names the file of a fragment or a region that stops the build in the report of blyss check, also in a directory with a space", async () => {
    const spaced = join(sandbox, "spaced");
    await createSite(spaced);
    await rename(join(spaced, "_content"), join(spaced, "my content"));
    const configFile = join(spaced, "blyss.config.js");
    const config = await readFile(configFile, "utf8");
    assert.ok(config.includes('content: "_content"'));
    await writeFile(configFile, config.replace('content: "_content"', 'content: "my content"'));
    // A comment without an end, a fragment whose name templates cannot use and the former cards of the hero.
    for (const [name, markdown] of [["notice.md", "---\ntitle: Notice\n---\n\n<!--\nA note\n"],
      ["my notice.md", "---\ntitle: Notice\n---\n\nText.\n"], ["heroCards.md", "---\ntitle: Why\n---\n\n#### Card\n\nText.\n"]]) {
      const file = join("my content", "en", name);
      await writeFile(join(spaced, file), markdown);
      try {
        const check = run(["check", "--json"], spaced);
        assert.equal(check.status, 1, name);
        assert.deepEqual(JSON.parse(check.stdout).errors.map(error => error.file), [file]);
      } finally {
        await rm(join(spaced, file));
      }
    }
  });
});

describe("a site with its own layout and component settings", () => {
  let site;
  let configFile;
  const page = path => readFile(join(site, "public", path), "utf8");
  const slider = async path => {
    const html = await page(path);
    const start = html.indexOf('<component-slider class="component">');
    return html.slice(start, html.indexOf("<p>", start));
  };
  const gallery = async path => (await page(path)).match(/<component-gallery [^>]+>/)[0];
  const flower = async path => {
    const html = await page(path);
    return html.slice(html.indexOf("<component-flower "), html.indexOf("</component-flower>"));
  };
  const settings = config => config.slice(config.indexOf("  layout: {"), config.indexOf("  directories: {"));
  const regions = "  overlay: {},\n";

  before(async () => {
    site = join(sandbox, "custom-layout");
    await createSite(site);
    configFile = join(site, "blyss.config.js");
    const config = await readFile(configFile, "utf8");
    // The German flower has an introduction, two texts and no name for its petals.
    await writeFile(join(site, "_content", "de", "components", "componentFlower.md"),
      "---\ntitle: Blume\n---\n\nEinleitung.\n\n### Eins\n\nText *eins*.\n\n#### Mehr\n\n### Zwei\n");
    for (const language of ["en", "de"]) {
      await writeFile(join(site, "_content", language, "hero.md"), "```{componentSlider}\n```\n\n```{componentGallery}\n```\n\n```{componentFlower}\n```\n");
      await writeFile(join(site, "_content", language, "overlay.md"),
        '```{componentSlider}\n---\nstart: 0\nend: 4\nsteps: [{"value":4,"description":{"en":"Full","de":"Voll"}},{"value":0,"description":{"en":"Empty","de":"Leer"}}]\n---\n```\n');
    }
    await writeFile(configFile, config.replace(settings(config), `  layout: { margin: "3rem", paddingHero: "4vh", paddingOverlay: "5vh", alignHome: "left", alignOther: "centerLeft", alignHero: "center", alignOverlay: "left" },
${regions}  components: {
    componentSlider: {
      start: -10,
      end: 30,
      steps: [
        { value: 30, description: { en: "Hot", de: "Heiß" } },
        { value: -10, description: { en: "Cold & <icy>", de: "Kalt" } },
        { value: 0, description: { en: "Frost", de: "Frost" } }
      ]
    },
    componentGallery: { heightOverall: "200px", heightCenter: "150%", heightExpanded: "90%", animationSpeedScrolling: "1s", animationSpeedImgEnlargement: ".2s",
      fontSizeText: "110%" },
    componentFlower: { petals: 5, colourSystem: "complementary", colourBaseHue: 40, animationSpeedFalling: "1500ms", animationSpeedText: "2s",
      animationSpeedFading: ".5s", opacityFallen: "20%", fontSizeText: "75%" }
  },
`));
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
  });

  test("applies layout.margin, the paddings and the alignments of the pages, of the hero and of the overlay", async () => {
    const body = (kind, align) => `<body data-kind="${kind}" data-align="${align}" data-align-hero="center" data-align-overlay="left" ` +
      'style="--site-margin: 3rem; --hero-padding: 4vh; --overlay-padding: 5vh">';
    assert.ok((await page("de/index.html")).includes(body("home", "left")));
    for (const [path, kind] of [["de/posts/index.html", "list"], [`en/posts/${englishPost.slug}/index.html`, "post"], ["404.html", "not-found"]]) {
      assert.ok((await page(path)).includes(body(kind, "centerLeft")), path);
    }
  });

  test("runs the slider from start to end, starting halfway, with its steps sorted and described in each language", async () => {
    const steps = (name, cold, frost, hot) => '  <output for="componentSlider-1-input" aria-hidden="true">10</output>\n' +
      '  <input id="componentSlider-1-input" type="range" min="-10" max="30" value="10" aria-label="' + name + '">\n<ol class="steps">\n' +
      `  <li style="--position: 0%"><data value="-10">-10</data> <span>${cold}</span></li>\n` +
      `  <li style="--position: 25%" aria-current="step"><data value="0">0</data> <span>${frost}</span></li>\n` +
      `  <li style="--position: 100%"><data value="30">30</data> <span>${hot}</span></li>\n</ol>`;
    assert.ok((await slider("en/index.html")).includes(steps("Slider", "Cold &amp; &lt;icy&gt;", "Frost", "Hot")));
    assert.ok((await slider("de/index.html")).includes(steps("Schieberegler", "Kalt", "Frost", "Heiß")));
    assert.ok(!(await slider("de/index.html")).includes("<h3>"));
    // The overlay's slider has settings of its own.
    assert.ok((await slider("de/pages/about/index.html")).includes('  <output for="componentSlider-1-input" aria-hidden="true">2</output>\n' +
      '  <input id="componentSlider-1-input" type="range" min="0" max="4" value="2" aria-label="Schieberegler">\n<ol class="steps">\n' +
      '  <li style="--position: 0%" aria-current="step"><data value="0">0</data> <span>Leer</span></li>\n' +
      '  <li style="--position: 100%"><data value="4">4</data> <span>Voll</span></li>\n</ol>'));
  });

  test("gives the gallery its heights, its speeds and the size of its texts, the height of the image in the centre and that size as factors", async () => {
    assert.ok((await gallery("de/index.html")).endsWith(
      'style="--height-overall: 200px; --scale-center: 1.5; --height-expanded: 90; --speed-scrolling: 1s; --speed-enlargement: .2s; --font-size-text: 1.1">'));
  });

  test("gives the flower its petals, colours and times, and each petal the text of its number", async () => {
    const english = await flower("en/index.html");
    assert.ok(english.startsWith('<component-flower class="component" role="group" aria-label="Flower" ' +
      'style="--hue-petals: 40; --hue-centre: 220; --hue-stem: 40; --petal-width: 0.846; --speed-falling: 1500ms; --speed-text: 2s; ' +
      '--speed-fading: .5s; --opacity-fallen: 0.2; --font-size-text: 0.75">'));
    assert.deepEqual([...english.matchAll(/style="--angle: ([\d.]+)deg" aria-label="([^"]+)" disabled>/g)].map(match => match.slice(1)),
      [["0", "Petal 1"], ["72", "Petal 2"], ["144", "Petal 3"], ["216", "Petal 4"], ["288", "Petal 5"]]);
    assert.deepEqual([...english.matchAll(/<li>\n<h3>([^<]+)<\/h3>/g)].map(match => match[1]),
      ["Pluck a petal", "One text each", "Count them", "Three colours", "At your pace"]);
    assert.deepEqual([...english.matchAll(/<span style="--lie: (-?\d+)deg"><\/span>/g)].map(match => match[1]), ["78", "90", "102", "-91", "-79"]);
    const german = await flower("de/index.html");
    assert.ok(german.includes('<ol class="texts" aria-live="polite">\n    <li>\n<h3>Eins</h3>\n<p>Text <em>eins</em>.</p>\n<h4>Mehr</h4>\n</li>\n' +
      "    <li>\n<h3>Zwei</h3>\n</li>\n  </ol>"));
    assert.equal(german.match(/aria-label="Petal \d" disabled>/g).length, 5);
    assert.doesNotMatch(german, /Einleitung/);
  });

  test("falls back to the default layout and component settings, and accepts a margin of 0", async () => {
    const config = await readFile(configFile, "utf8");
    await writeFile(configFile, config.replace(settings(config), `  layout: { margin: 0 },\n${regions}`));
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
    const attributes = 'data-align-hero="centerExtra" data-align-overlay="centerExtra" style="--site-margin: 0px; --hero-padding: 1rem; --overlay-padding: 1rem"';
    assert.ok((await page("en/index.html")).includes(`<body data-kind="home" data-align="center" ${attributes}>`));
    assert.ok((await page("en/pages/about/index.html")).includes(`<body data-kind="page" data-align="left" ${attributes}>`));
    const fallback = await slider("en/index.html");
    assert.ok(fallback.includes('<input id="componentSlider-1-input" type="range" min="0" max="100" value="50" '));
    assert.doesNotMatch(fallback, /<ol/);
    assert.ok((await gallery("en/index.html")).endsWith(
      'style="--height-overall: 8rem; --scale-center: 1.3; --height-expanded: 70; --speed-scrolling: 400ms; --speed-enlargement: 300ms; --font-size-text: 0.8">'));
  });
});

describe("a site with its own hero and overlay", () => {
  let site;
  let configFile;
  let config;
  const page = path => readFile(join(site, "public", path), "utf8");
  // The hero or the overlay of a page, or nothing, and the components of such a region in their order.
  const region = async (path, name) => (await page(path)).match(new RegExp(`<aside class="${name}"[\\s\\S]*?</aside>`))?.[0] ?? "";
  const components = html => [...html.matchAll(/<(component-[a-z]+) /g)].map(match => match[1]);

  before(async () => {
    site = join(sandbox, "regions");
    await createSite(site);
    configFile = join(site, "blyss.config.js");
    config = await readFile(configFile, "utf8");
  });

  // Builds the site with other settings for the overlay and the synchronisation of the regions.
  async function buildWith(settings) {
    const [start, end] = [config.indexOf("\n  overlay: {") + 1, config.indexOf("\n  components: {")];
    assert.ok(start > 0 && end > start);
    await writeFile(configFile, config.slice(0, start) + settings + config.slice(end));
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
  }

  async function writeRegions(hero, overlay) {
    for (const language of ["en", "de"]) {
      await writeFile(join(site, "_content", language, "hero.md"), hero);
      await writeFile(join(site, "_content", language, "overlay.md"), overlay);
    }
  }
  const block = name => `\`\`\`{${name}}\n\`\`\`\n`;

  test("shows hero.md and overlay.md in the order of their files: text, directives and components", async () => {
    const cards = "::::{grid} 1 2\n:::{card} One\nFirst.\n:::\n:::{card} Two\nSecond.\n:::\n::::\n";
    await writeRegions(`Hero *text*.\n\n${block("componentFlower")}\n### Cards\n\n${cards}\n${block("componentGallery")}\nThe end.\n`,
      block("componentGallery"));
    await buildWith("  overlay: { showOn: { home: true, book: false } },");
    const hero = await region("en/index.html", "hero");
    assert.deepEqual(components(hero), ["component-flower", "component-gallery"]);
    const parts = ["<p>Hero <em>text</em>.</p>", "<component-flower ", "<h3>Cards</h3>", '<div class="grid" style="--columns-xs: 1; --columns-sm: 2;',
      '<p class="card-title">One</p>', '<p class="card-title">Two</p>', "<component-gallery ", "<p>The end.</p>"];
    const places = parts.map(part => hero.indexOf(part));
    assert.ok(places.every(place => place > 0), String(places));
    assert.deepEqual(places, places.toSorted((a, b) => a - b));
    const overlay = await region("en/index.html", "overlay");
    assert.deepEqual(components(overlay), ["component-gallery"]);
    const home = await page("en/index.html");
    assert.equal(home.match(/ id="[^"]+"/g).length, new Set(home.match(/ id="[^"]+"/g)).size);
    for (const [path, shown] of [[`en/books/${firstBook}/index.html`, false], [`de/books/${firstBook}/index.html`, false],
      [`en/posts/${englishPost.slug}/index.html`, true], ["de/tags/index.html", true], ["404.html", true]]) {
      assert.equal(Boolean(await region(path, "overlay")), shown, path);
      assert.equal(await region(path, "hero"), "", path);
    }
  });

  test("leaves out a hero and an overlay whose file shows nothing, and those of a language that lacks the file", async () => {
    await writeRegions("<!--\n```{componentFlower}\n```\n-->\n\n<!-- Nothing to show. -->\n", "Overlay.\n");
    await writeFile(join(site, "_content", "de", "hero.md"), "");
    await rm(join(site, "_content", "de", "overlay.md"));
    await buildWith("");
    for (const path of ["de/index.html", "de/pages/about/index.html", "de/posts/index.html"]) {
      const html = await page(path);
      // The regions follow the content of the page, which may show components of its own.
      assert.doesNotMatch(html.slice(html.indexOf("</main>")), /<aside|<component-/, path);
      assert.doesNotMatch(html, /{{\w+}}/, path);
      assert.match(html, /<\/div>\s*<footer>/, path);
    }
    assert.equal(await region("en/index.html", "hero"), "");
    assert.ok((await region("en/index.html", "overlay")).includes("<p>Overlay.</p>"));
  });

  test("leaves out an overlay that would show nothing but the newest posts of a language without posts", async () => {
    const posts = join(site, "_content", "de", "posts");
    await writeRegions("Hero.\n", `<!-- The newest posts. -->\n\n::::{grid}\n:::{grid-item}\n${block("recentPosts")}:::\n::::\n\n${block("recentPosts")}`);
    await mkdir(join(site, "aside"));
    await rename(posts, join(site, "aside", "posts"));
    try {
      await buildWith("");
      assert.equal(await region("de/pages/about/index.html", "overlay"), "");
      assert.ok((await region("en/pages/about/index.html", "overlay")).includes('<section aria-label="Recent posts">'));
    } finally {
      await rename(join(site, "aside", "posts"), posts);
      await rm(join(site, "aside"), { recursive: true });
    }
  });

  test("shows the overlay on every kind of page without settings", async () => {
    await writeRegions("Hero *text*.\n", "Overlay *text*.\n");
    await buildWith("");
    assert.ok((await region("de/index.html", "hero")).includes("<p>Hero <em>text</em>.</p>"));
    for (const path of ["de/index.html", "en/pages/about/index.html", `en/posts/${englishPost.slug}/index.html`,
      `en/books/${firstBook}/index.html`, "de/tags/index.html", "en/404.html"]) {
      assert.ok((await region(path, "overlay")).includes("<p>Overlay <em>text</em>.</p>"), path);
      if (path !== "de/index.html") assert.equal(await region(path, "hero"), "", path);
    }
  });

  test("gives the overlay the content of the hero if synchroniseHeroOverlay is true", async () => {
    await writeRegions(`### Hero\n\n${block("componentFlower")}`, `### Overlay\n\n${block("componentSlider")}${block("componentGallery")}`);
    await buildWith("  overlay: { showOn: { post: false } },\n  synchroniseHeroOverlay: true,");
    const hero = await region("en/index.html", "hero");
    // From the heading to the end of the component, the overlay is the hero.
    const content = html => html.slice(html.indexOf("<h3>Hero</h3>"), html.lastIndexOf("</component-flower>"));
    assert.ok(content(hero).includes("<component-flower "));
    for (const path of ["en/index.html", "en/pages/about/index.html", "en/tags/index.html"]) {
      const overlay = await region(path, "overlay");
      assert.deepEqual(components(overlay), ["component-flower"], path);
      assert.ok(overlay.includes('aria-label="Flower"'), path);
      assert.ok(!overlay.includes("<h3>Overlay</h3>"), path);
    }
    assert.equal(content(await region("en/pages/about/index.html", "overlay")), content(hero));
    assert.equal(await region(`en/posts/${englishPost.slug}/index.html`, "overlay"), "");
  });

  test("gives a block settings of its own, and hides one in a comment", async () => {
    // A comment hides a block up to a line of --> alone, not up to the arrow of a diagram; within a block, it is text.
    const hero = block("componentGallery") +
      "<!--\n```{componentMermaid}\nflowchart LR\n  a --> b\n```\n-->\n" +
      '```{componentSlider}\n---\nstart: 0\nend: 10\nsteps:\n  - value: 5\n    description:\n      en: Half\n      de: Hälfte\n---\n```\n' +
      '```{componentFlower}\n---\npetals: 3\n---\n\n### One\n\n<!--\nkept\n-->\n```\n';
    await writeRegions(hero, "");
    await buildWith("  overlay: { showOn: { home: true } },\n  synchroniseHeroOverlay: true,");
    for (const language of ["en", "de"]) {
      const html = await page(`${language}/index.html`);
      const content = await region(`${language}/index.html`, "hero");
      assert.deepEqual(components(content), ["component-gallery", "component-slider", "component-flower"]);
      assert.ok(content.includes("<li>\n<h3>One</h3>\n<!--\nkept\n-->"));
      assert.ok(content.includes(language === "de" ? "<span>Hälfte</span>" : "<span>Half</span>"));
      assert.ok(content.includes('min="0" max="10" value="5"'));
      const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
      assert.equal(ids.length, new Set(ids).size);
      assert.ok(html.includes('id="componentSlider-2-input"'));
    }
  });

  test("reads the block of a region once for each language, however many pages show it", async () => {
    const component = join(site, "components", "probe");
    const calls = join(site, "_calls.log");
    await mkdir(component);
    try {
      await writeFile(join(component, "probe.html"), '<p id="{{id}}">{{level}}</p>\n');
      await writeFile(join(component, "probe.data.js"), `import { appendFileSync } from "node:fs";
export default ({ languageKey }) => { appendFileSync(${JSON.stringify(calls)}, languageKey + "\\n"); return {}; };
`);
      await writeRegions("", "```{probe}\n---\nlevel: 5\n---\n```\n");
      await buildWith("  overlay: {},");
      for (const path of ["en/pages/about/index.html", "en/posts/index.html", `de/books/${firstBook}/index.html`, "de/404.html"]) {
        assert.ok((await page(path)).includes('<p id="probe-1">5</p>'), path);
      }
      // Once for the component as it is and once for the block, in each of the two languages.
      assert.deepEqual((await readFile(calls, "utf8")).trim().split("\n").sort(), ["de", "de", "en", "en"]);
    } finally {
      await rm(component, { recursive: true });
      await rm(calls, { force: true });
    }
  });

  test("refuses what a region cannot show and keeps the previous output", async () => {
    await writeRegions(block("componentGallery"), "");
    await buildWith("  overlay: {},");
    const previous = await page("en/index.html");
    // The build stops with a message, which is given as a whole or by a pattern.
    const refused = async problem => {
      const result = run(["build"], site);
      assert.equal(result.status, 1, String(problem));
      if (typeof problem === "string") assert.equal(result.stderr, problem);
      else assert.match(result.stderr, problem);
      assert.equal(await page("en/index.html"), previous);
    };
    // The components of a region were switched on and off in blyss.config.js.
    const [start, end] = [config.indexOf("\n  overlay: {") + 1, config.indexOf("\n  components: {")];
    await writeFile(configFile, `${config.slice(0, start)}  hero: { components: { componentSlider: true } },${config.slice(end)}`);
    await refused(`Cannot use hero.components: the hero shows the components of ${join("_content", "<language>", "hero.md")}, ` +
      "which this setting used to switch on and off.\nRemove the setting, and name each component that it switches on in that file.\n");
    await writeFile(configFile, config);
    const placed = region => new RegExp(`${region}\\.md: its {componentSlider} block has regionPosition, but the ${region} shows ` +
      `${region}\\.md in its order\\.\\nRemove the setting, and move the block to where the ${region} should show it\\.\\n$`);
    const above = "```{componentSlider}\n---\nregionPosition: above\n---\n```\n";
    for (const [hero, overlay, problem] of [
      ["{{componentSlyder}}\n", "", /hero\.md: there is no component "componentSlyder" in components\/\.\n$/],
      ["", "Text.\n\n{{componentSlyder}}\n", /overlay\.md: there is no component "componentSlyder" in components\/\.\n$/],
      ["{{componentSlider}}\n", "", /hero\.md: it shows componentSlider with {{componentSlider}}, but a component is a directive now, as in MyST\.\nWrite ```{componentSlider} instead, and ``` on the line below it\.\n$/],
      ["```{componentSlyder}\n```\n", "", /hero\.md: there is no component "componentSlyder" in components\/, and {componentSlyder} is no directive of Blyss\.\n$/],
      ["```{component_slider}\n```\n", "", /hero\.md: there is no component "component_slider" in components\/, and {component_slider} is no directive of Blyss\.\n$/],
      ["{{component_slider}}\n", "", /hero\.md: there is no component "component_slider" in components\/\.\n$/],
      [":::{prf:theorem} Title\n:::\n", "", /hero\.md: there is no component "prf:theorem" in components\/, and {prf:theorem} is no directive of Blyss\.\n$/],
      ["Try it:\n:::{grid-itm}\n:::\n", "", /hero\.md: there is no component "grid-itm" in components\/, and {grid-itm} is no directive of Blyss\.\n$/],
      [":::{componentSlyder}\n---\ntitle: Misspelt\n---\n:::\n", "", /hero\.md: there is no component "componentSlyder" in components\/, and {componentSlyder} is no directive of Blyss\.\n$/],
      ["", "- :::{componentSlyder}\n  :::\n\n- Text\n", /overlay\.md: there is no component "componentSlyder" in components\/, and {componentSlyder} is no directive of Blyss\.\n$/],
      ["{{componentSliderHero}}\n", "", /hero\.md: componentSliderHero was a variant of componentSlider, and components have no variants any more\.\nWrite componentSlider instead: /],
      [above, "", placed("hero")],
      ["", `Text.\n\n${above}`, placed("overlay")],
      ["```{componentSlider}\n---\nsteps:\n  - value: 5\n   description: Half\n---\n```\n", "",
        /hero\.md: line 4 of the options of its {componentSlider} directive is "description: Half", which fits none of the lines above it\.\n/]
    ]) {
      await writeRegions(hero, overlay);
      await refused(problem);
    }
    // A block is checked even if no page shows its region, and the template of a region shows all of it with {{content}}.
    const template = join(site, "templates", "hero.html");
    const written = await readFile(template, "utf8");
    assert.ok(written.includes("{{content}}"));
    const parts = (placeholders, them) => `Cannot build with ${join("templates", "hero.html")}: it shows the hero in parts, with ${placeholders}, ` +
      `but hero.md holds all of the hero now.\nReplace ${them} with one {{content}}, which shows that file.\n`;
    const cards = join(site, "_content", "en", "cards.md");
    const texts = join(site, "components", "texts", "texts.html");
    try {
      await writeRegions("```{componentFlower}\n---\npetals: 2\n---\n```\n", "");
      await rm(template);
      await refused(/hero\.md: its {componentFlower} block cannot use petals 2, which must be a whole number from 3 to 24\.\n$/);
      await writeRegions(block("componentGallery"), "");
      await writeFile(template, written.replace("{{content}}", "{{components}}\n<h3>{{cardsTitle}}</h3>\n{{cards}}\n{{componentsBelow}}"));
      await refused(parts("{{components}}, {{cardsTitle}}, {{cards}} and {{componentsBelow}}", "them"));
      await writeFile(template, written.replace("{{content}}", "{{texts}}"));
      await refused(parts("{{texts}}", "it"));
      await writeFile(template, written.replace("{{content}}", ""));
      await refused(`Cannot build with ${join("templates", "hero.html")}: it lacks {{content}}, so the hero would show nothing of hero.md.\n` +
        "Add {{content}} where the hero should show that file.\n");
      // A fragment or a component of the website may bear the name of a former placeholder, which then shows it.
      await writeFile(cards, "---\ntitle: Cards of a fragment\n---\n");
      await mkdir(dirname(texts), { recursive: true });
      await writeFile(texts, '<p id="{{id}}">Texts of a component</p>\n');
      await writeFile(template, written.replace("{{content}}", "<h3>{{cardsTitle}}</h3>\n{{texts}}\n{{content}}"));
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      const hero = await region("en/index.html", "hero");
      assert.ok(hero.includes("<h3>Cards of a fragment</h3>") && hero.includes('<p id="texts-1">Texts of a component</p>'), hero);
    } finally {
      await writeFile(template, written);
      await rm(cards, { force: true });
      await rm(dirname(texts), { recursive: true, force: true });
    }
  });

  test("has neither a hero nor an overlay without their templates", async () => {
    await writeRegions("Hero.\n", "Overlay.\n");
    for (const template of ["hero.html", "overlay.html"]) await rm(join(site, "templates", template));
    await writeFile(configFile, config);
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
    for (const path of ["en/index.html", "de/pages/about/index.html", `en/books/${firstBook}/index.html`]) {
      const html = await page(path);
      assert.doesNotMatch(html, /<aside|{{\w+}}/, path);
    }
  });
});

describe("a site with a component of its own", () => {
  let site;
  let configFile;
  const page = path => readFile(join(site, "public", path), "utf8");
  const blocks = join("_content", "en", "pages", "blocks.md");

  before(async () => {
    site = join(sandbox, "component");
    await createSite(site);
    const component = join(site, "components", "notice");
    await mkdir(join(component, "img"), { recursive: true });
    await writeFile(join(component, "notice.html"),
      '<aside id="{{id}}" data-level="{{level}}"><h2>{{title}}</h2><small>{{hint}} {{closeLabel}}</small>{{content}}{{hours}}</aside>\n');
    await writeFile(join(component, "notice.css"), "aside { color: red; }\n");
    await writeFile(join(component, "img", "icon.svg"), '<svg xmlns="http://www.w3.org/2000/svg"/>\n');
    // What the browser does not need has a name that starts with a dot or an underscore: notes, the file of an editor
    // and, in a directory that is no component, a module that the data file imports.
    await writeFile(join(component, "_notes.md"), "Notes.\n");
    await writeFile(join(component, "img", ".DS_Store"), "");
    await mkdir(join(site, "components", "_shared"), { recursive: true });
    await writeFile(join(site, "components", "_shared", "list.js"), 'export const list = items => items.join(" & ");\n');
    // components/shared/ is no component either: the build publishes the browser files that several components share.
    await mkdir(join(site, "components", "shared"), { recursive: true });
    await writeFile(join(site, "components", "shared", "notices.js"), "export const shown = true;\n");
    await writeFile(join(site, "components", "shared", "_notes.md"), "Notes.\n");
    await writeFile(join(component, "notice.data.js"), `import { list } from "../_shared/list.js";
export default ({ settings, languageKey, escapeHtml, refuse }) => {
  if (!Array.isArray(settings.hours)) throw refuse("hours", settings.hours, "a list of hours");
  return { hours: \`<p>\${escapeHtml(list(settings.hours))} (\${languageKey})</p>\` };
};
`);
    configFile = join(site, "blyss.config.js");
    const config = await readFile(configFile, "utf8");
    assert.ok(config.includes("\n  components: {"));
    await writeFile(configFile, config.replace("\n  components: {", '\n  components: {\n    notice: { level: "high & <dry>", hours: ["9", "17"] },'));
    await writeFile(join(site, "_content", "en", "components", "notice.md"), "---\ntitle: Notice\nhint: Read <this>\n---\n\nClosed on *Monday*.\n");
    const about = join(site, "_content", "en", "pages", "about.md");
    await writeFile(about, `${await readFile(about, "utf8")}\n\`\`\`{notice}\n\`\`\`\n\nWrite \`{notice}\` in a block of its own:\n\n  :::{notice}\n  :::\n`);
    const documentFile = join(site, "templates", "document.html");
    await writeFile(documentFile, (await readFile(documentFile, "utf8")).replace("  <footer>", "{{notice}}  <footer>"));
    // Blocks: with options and Markdown of its own, empty, with options without fields, with a setting alone, between
    // tildes, which hold code, and of a component that is missing.
    await writeFile(join(site, blocks), "---\ntitle: Blocks\n---\n\n" +
      '```{notice}\n---\ntitle: Block & <own>\nlevel: low\nhours: ["8", "12"]\n---\n\nOpen on *Sunday*.\n```\n\n' +
      "```{notice}\n```\n\n```{notice}\n---\n---\n```\n\n:::{notice}\n:hours: [1, 2]\n:::\n\n~~~{notice}\nCode\n~~~\n\n```{{missing}}\ntext\n```\n");
    await writeFile(join(site, "_content", "de", "pages", "blocks.md"), "---\ntitle: Blöcke\n---\n\n" +
      "```{componentFlower}\n---\npetals: 3\ncolourSystem: complementary\nfontSizeText: 80%\n---\n\n### Eins\n\nText.\n\n### Zwei\n```\n\n" +
      "```{componentGallery}\n---\nfontSizeText: 90%\n---\n\n- ![Sonne](/assets/img/blyss/gallery/sunrise.svg) Ein *Text*\n\n" +
      "- ![Wellen](/assets/img/blyss/gallery/waves.svg)\n\n- ![Ringe](/assets/img/blyss/gallery/rings.svg)\n\n  Ein Absatz\n\n" +
      "- ![Dünen](/assets/img/blyss/gallery/dunes.svg) Text\n\n  und mehr\n```\n");
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
  });

  test("shows it in Markdown and in a template, filled with its settings, its texts, the labels and its data", async () => {
    const notice = (id, texts, language) =>
      `<aside id="notice-${id}" data-level="high &amp; &lt;dry&gt;">${texts}<p>9 &amp; 17 (${language})</p></aside>`;
    const about = await page("en/pages/about/index.html");
    for (const id of [1, 2, 3]) {
      assert.ok(about.includes(notice(id, "<h2>Notice</h2><small>Read &lt;this&gt; Close</small><p>Closed on <em>Monday</em>.</p>\n", "en")), id);
    }
    assert.ok(about.indexOf('id="notice-2"') < about.indexOf("</main>") && about.indexOf("</main>") < about.indexOf('id="notice-3"'));
    assert.ok(about.includes("<p>Write <code>{notice}</code> in a block of its own:</p>"));
    assert.ok((await page("de/pages/about/index.html")).includes(notice(1, "<h2></h2><small> Schließen</small>", "de")));
  });

  test("publishes its files but its template, its data file and what has a name that starts with a dot or an underscore", async () => {
    // Beside the components of the starter, whose names start with "component", and the renderer that one of them asks for.
    // Beside them, those that the starter's components share.
    const starterShared = (await listStarterFiles(join(starter, "components", "shared"))).map(file => `shared/${file}`);
    assert.deepEqual((await listFiles(join(site, "public", "components")))
      .filter(file => !/^(?:component|blyss-renderer\/)/.test(file) && !starterShared.includes(file)),
    ["notice/img/icon.svg", "notice/notice.css", "shared/notices.js"]);
  });

  test("gives a block that names it a text and settings of its own", async () => {
    const notice = (id, level, texts, hours) => `<aside id="notice-${id}" data-level="${level}">${texts}<p>${hours} (en)</p></aside>`;
    const text = "<h2>Notice</h2><small>Read &lt;this&gt; Close</small><p>Closed on <em>Monday</em>.</p>\n";
    const html = await page("en/pages/blocks/index.html");
    // The first block replaces the title, a setting, a list and the text, and keeps the hint of the component's text.
    assert.ok(html.includes(notice(1, "low", "<h2>Block &amp; &lt;own&gt;</h2><small>Read &lt;this&gt; Close</small><p>Open on <em>Sunday</em>.</p>\n", "8 &amp; 12")));
    // An empty block and one whose options have no fields are the component as it is, and a block without
    // Markdown keeps the component's text.
    for (const id of [2, 3]) assert.ok(html.includes(notice(id, "high &amp; &lt;dry&gt;", text, "9 &amp; 17")), id);
    assert.ok(html.includes(notice(4, "high &amp; &lt;dry&gt;", text, "1 &amp; 2")));
    assert.ok(html.includes('<pre tabindex="0"><code class="language-{notice}">Code\n</code></pre>'));
    assert.ok(html.includes('<pre tabindex="0"><code class="language-{{missing}}">text\n</code></pre>'));
    // The component of the template follows the blocks, as it is.
    assert.ok(html.includes(notice(5, "high &amp; &lt;dry&gt;", text, "9 &amp; 17")));
    assert.ok(html.indexOf('id="notice-4"') < html.indexOf("</main>") && html.indexOf("</main>") < html.indexOf('id="notice-5"'));
  });

  test("shows its blocks and the newest posts wherever a directive works, each with the next id of the page", async () => {
    const nested = join("_content", "en", "pages", "nested.md");
    const footer = join(site, "_content", "en", "footer.md");
    const written = await readFile(footer, "utf8");
    const shown = (id, { level = "high &amp; &lt;dry&gt;", title = "Notice", text = "<p>Closed on <em>Monday</em>.</p>\n" } = {}) =>
      `<aside id="notice-${id}" data-level="${level}"><h2>${title}</h2><small>Read &lt;this&gt; Close</small>${text}<p>9 &amp; 17 (en)</p></aside>\n`;
    await writeFile(join(site, nested), "---\ntitle: Nested\n---\n\n- Item\n\n  ```{notice}\n  :level: low\n  ```\n\n> ```{notice}\n> ```\n\n" +
      "::::{grid} 1 2\n:::{card} Card\n```{notice}\n```\n:::\n::::\n\n:::{contribution}\n:by: human\n```{notice}\n```\n:::\n\n" +
      // Below a line of words, a fence of colons with another name is part of their paragraph.
      // A line above --- would be a heading but for the directive.
      'Words\n:::{notice}\n---\ntitle: "Below: words"\n---\n:::\nMore\n:::{unknown}\nwords.\n\n(here)=\n:::{notice}\n# Own\n\n```{notice}\n```\n:::\n\n' +
      // In code or in an emphasis, the former name of a component is nothing but words.
      "- `{{notice}}`\n- **{{notice}}**\n\n" +
      "A note.[^n]\n\n[^n]: The note.\n\n    ```{notice}\n    ```\n");
    await writeFile(footer, `${written}\n#### Posts\n\n- Newest\n\n  \`\`\`{recentPosts}\n  \`\`\`\n\n\`\`\`{notice}\n\`\`\`\n`);
    try {
      const { warnings } = JSON.parse(run(["check", "--json"], site).stdout);
      // The # heading in the text of the component is none of the page.
      assert.deepEqual(warnings.filter(({ file, message }) => file === nested && message.includes("heading")), []);
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      const html = await page("en/pages/nested/index.html");
      assert.ok(html.includes(`<li><p>Item</p>\n${shown(1, { level: "low" })}</li>`), html);
      assert.ok(html.includes(`<blockquote>\n${shown(2)}</blockquote>`), html);
      assert.ok(html.includes(`<p class="card-title">Card</p>\n${shown(3)}</div>`), html);
      assert.match(html.slice(html.indexOf('class="contribution')), new RegExp(`^[^>]*>\\n<p class="[^\\n]*\\n${RegExp.escape(shown(4))}`));
      assert.ok(html.includes(`<p>Words</p>\n${shown(5, { title: "Below: words" })}<p>More\n:::{unknown}\nwords.</p>`), html);
      // The text of a component shows no component.
      const code = '<pre tabindex="0"><code class="language-{notice}">\n</code></pre>\n';
      assert.ok(html.includes(`<div id="here">\n${shown(6, { text: `<h1>Own</h1>\n${code}` })}</div>`), html);
      assert.ok(html.includes("<li><code>{{notice}}</code></li>\n<li><strong>{{notice}}</strong></li>"), html);
      assert.ok(html.includes(`<li id="fn:1">\n<p>The note.</p>\n${shown(7)}<p><a href="#fnref:1"`), html);
      const posts = html.slice(html.indexOf("<h4>Posts</h4>"));
      assert.match(posts, /^<h4>Posts<\/h4>\n<ul>\n<li><p>Newest<\/p>\n\n<section aria-label="Recent posts">[\s\S]*?<\/section>\n<\/li>\n<\/ul>\n<aside id="notice-9"/);
      // The template shows one before the footer, and each page counts the ids for itself.
      assert.match((await page("en/pages/blocks/index.html")).split("<h4>Posts</h4>")[1], /<\/ul>\n<aside id="notice-6"/);
    } finally {
      await rm(join(site, nested));
      await writeFile(footer, written);
    }
  });

  test("gets the text of a block as it is written, with the spaces at its ends", async () => {
    const component = join(site, "components", "probe");
    const probes = join(site, "_content", "en", "pages", "probes.md");
    await mkdir(component);
    await writeFile(join(component, "probe.html"), '<pre id="{{id}}">{{seen}}</pre>\n');
    await writeFile(join(component, "probe.data.js"), "export default ({ source }) => ({ seen: encodeURIComponent(source) });\n");
    await writeFile(probes, "---\ntitle: Probes\n---\n\n```{probe}\n---\nlevel: 1\n---\n\n  old  \n \n```\n\n:::{probe}\n:level: 1\nnew  \n:::\n");
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      const html = await page("en/pages/probes/index.html");
      assert.deepEqual([...html.matchAll(/<pre id="probe-\d">([^<]*)</g)].map(match => decodeURIComponent(match[1])), ["\n  old  \n \n", "new  \n"]);
    } finally {
      await rm(component, { recursive: true });
      await rm(probes);
    }
  });

  test("cannot have the name of a directive of Blyss", async () => {
    for (const [name, other] of [["note", "componentNote"], ["recentPosts", "componentRecentPosts"]]) {
      const directory = join(site, "components", name);
      await mkdir(directory);
      await writeFile(join(directory, `${name}.html`), "<p>{{content}}</p>\n");
      try {
        const result = run(["build"], site);
        assert.equal(result.status, 1);
        assert.equal(result.stderr, `Cannot build ${join("components", name)}: a component is a directive of its name in Markdown, but {${name}} ` +
          `is one of Blyss already. Give the component another name, such as ${other}.\n`);
      } finally {
        await rm(directory, { recursive: true });
      }
    }
  });

  test("gives a block of the flower its petals, its colours and its texts, and the names of the component's text", async () => {
    const html = await page("de/pages/blocks/index.html");
    const flower = html.slice(html.indexOf("<component-flower "), html.indexOf("</component-flower>"));
    assert.ok(flower.startsWith('<component-flower class="component" role="group" aria-label="Blume" ' +
      'style="--hue-petals: 202; --hue-centre: 22; --hue-stem: 202; --petal-width: 0.9; --speed-falling: 3s; --speed-text: 3s; ' +
      '--speed-fading: 4s; --opacity-fallen: 0.2; --font-size-text: 0.8">'));
    assert.deepEqual([...flower.matchAll(/style="--angle: ([\d.]+)deg" aria-label="([^"]+)" disabled>/g)].map(match => match.slice(1)),
      [["0", "Blütenblatt 1"], ["120", "Blütenblatt 2"], ["240", "Blütenblatt 3"]]);
    assert.deepEqual([...flower.matchAll(/<li>\n<h3>([^<]+)<\/h3>/g)].map(match => match[1]), ["Eins", "Zwei"]);
    // The block has no title, so no heading stands above the flower.
    assert.ok(!flower.slice(0, flower.indexOf('<div class="flower">')).includes("<h3>"));
  });

  test("gives an image of the gallery the text that follows it in its list item as its caption, unless more than a text follows", async () => {
    const html = await page("de/pages/blocks/index.html");
    const gallery = html.slice(html.indexOf("<component-gallery "), html.indexOf("</component-gallery>"));
    assert.match(gallery, /^<component-gallery [^>]+; --font-size-text: 0\.9">/);
    const image = (name, description) => `<img loading="lazy" src="/assets/img/blyss/gallery/${name}.svg" alt="${description}">`;
    assert.ok(gallery.includes(`<ul>\n<li><figure>${image("sunrise", "Sonne")}<figcaption>Ein <em>Text</em></figcaption></figure></li>\n` +
      `<li><p>${image("waves", "Wellen")}</p>\n</li>\n` +
      `<li><figure>${image("rings", "Ringe")}<figcaption>Ein Absatz</figcaption></figure></li>\n` +
      `<li><p>${image("dunes", "Dünen")} Text</p>\n<p>und mehr</p>\n</li>\n</ul>`));
    // The text of the image in the centre appears on the line below the strip.
    assert.ok(gallery.endsWith('</div>\n  <p class="text"></p>\n'));
  });

  test("refuses a setting that its data file refuses, in blyss.config.js and in a block, a front matter that it cannot read and the name of a former variant, and keeps the previous output", async () => {
    const config = await readFile(configFile, "utf8");
    const source = await readFile(join(site, blocks), "utf8");
    for (const [file, original, search, replacement, message] of [
      [configFile, config, 'hours: ["9", "17"]', "hours: 9", "Cannot use components.notice.hours 9: it must be a list of hours.\n"],
      [join(site, blocks), source, 'hours: ["8", "12"]', "hours: 8",
        `Cannot build ${blocks}: its {notice} block cannot use hours 8, which must be a list of hours.\n`],
      [join(site, blocks), source, "---\n\nOpen on", "\nOpen on", `Cannot build ${blocks}: the options of its {notice} directive lack their closing ---.\n`],
      [join(site, blocks), source, 'hours: ["8", "12"]', "hours: |", `Cannot build ${blocks}: line 4 of the options of its {notice} directive ` +
        'sets hours to "|", which starts a text of several lines in YAML, but a field is a single line.\n' +
        'Write the text on the line of the field, or "|" in quotes if it is the text itself.\n'],
      [join(site, blocks), source, "```{{missing}}", "{{noticeOverlay}}\n\n```{{missing}}",
        `Cannot build ${blocks}: noticeOverlay was a variant of notice, and components have no variants any more.\nWrite notice instead: a block gives it a text and settings of its own, also in hero.md and overlay.md.\n`],
      [configFile, config, "\n    notice: {", "\n    shared: {},\n    notice: {",
        "Cannot use components.shared: components/shared/ holds the files that several components share and is no component.\n"]
    ]) {
      assert.ok(original.includes(search), search);
      await writeFile(file, original.replace(search, replacement));
      try {
        const result = run(["build"], site);
        assert.equal(result.status, 1, replacement);
        assert.equal(result.stderr, message);
        assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
      } finally {
        await writeFile(file, original);
      }
    }
  });

  test("refuses a component named shared, whose name the files that components share have", async () => {
    const template = join(site, "components", "shared", "shared.html");
    await writeFile(template, "<p>Shared</p>\n");
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 1);
      assert.equal(result.stderr, `Cannot build ${join("components", "shared")}: it holds the files that several components share, ` +
        "so it is no component and its template, shared.html, is not used. Give the component another name.\n");
      assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
    } finally {
      await rm(template);
    }
  });
});

describe("a site with formulas, footnotes and a component that shows code blocks", () => {
  let site;
  const page = path => readFile(join(site, "public", path), "utf8");
  const notes = join("_content", "en", "pages", "notes.md");
  const sliderText = join("_content", "en", "components", "componentSlider.md");
  const chart = (id, lines, kind, title, code) =>
    `<figure id="chart-${id}" data-lines="${lines}" data-kind="${kind}" data-texts="0"><figcaption>${title}</figcaption><pre>${code}</pre></figure>\n`;

  before(async () => {
    site = join(sandbox, "writing");
    await createSite(site);
    await showInRegion(site, "hero", "componentSlider");
    // The component shows the code blocks in two languages and counts the lines of the code as it is written.
    const component = join(site, "components", "chart");
    await mkdir(component);
    await writeFile(join(component, "chart.html"),
      '<figure id="{{id}}" data-lines="{{lines}}" data-kind="{{kind}}" data-texts="{{texts}}"><figcaption>{{title}}</figcaption><pre>{{content}}</pre></figure>\n');
    await writeFile(join(component, "chart.data.js"), `export const languages = ["chart", "plot"];
export default ({ settings, source, texts, refuse }) => {
  if (settings.kind !== undefined && settings.kind !== "bar") throw refuse("kind", settings.kind, '"bar"');
  return { lines: source.trim().split("\\n").length, texts: texts.length };
};
`);
    await writeFile(join(site, "_content", "en", "components", "chart.md"), "---\ntitle: Default\n---\n\n### a <b> & $x$\n");
    await writeFile(join(site, notes), "---\ntitle: Notes\n---\n\n" +
      "Inline $a$ and $$b$$ here, but $5 and $10, \\$x\\$ and `$c$` stay, as *does $d*e$ in* an emphasis.\n\n$$\n\\frac{1}{2}\n$$\n\n" +
      "First[^b], second[^a] and first again[^b]; [^missing] stays.\n\n[^a]: Note *a*.\n[^b]: Note b.\n[^unused]: Unused.\n\n" +
      // Code directly below a paragraph, and what holds no formula and no link: the description of an image and the text of a link.
      "Code below a paragraph:\n```\n$$\n\\frac{1\n$$\n```\n\nAnd:\n~~~\n[^b]: Not a footnote.\n~~~\n\n" +
      "![A plot of $f$ and [^a]](/plot.png), [a link to [^a]](/x/) and ``quotes'' before $q$.\n\n" +
      "After ~5, a_b, 5 * 3, a < b, wow! and www.example.com comes $w$.\n\n" +
      "```chart\n---\ntitle: Not front matter\n---\nx < y & $z$\n```\n\n```plot with further words\np\n```\n\n" +
      "```{chart}\n---\ntitle: Own & <title>\nkind: bar\n---\n\none\ntwo\n```\n\n```{chart}\n```\n\n- ```chart\n  nested\n  ```\n\n" +
      '```{componentMermaid}\n---\nlibrary: /mermaid.mjs?v=1&x="y"\n---\n\ngraph TD\n```\n');
    // Formulas are read in every text: in that of a component and in those of the hero.
    await writeFile(join(site, sliderText), `${await readFile(join(site, sliderText), "utf8")}\nA formula $s$.\n`);
    const hero = join(site, "_content", "en", "hero.md");
    await writeFile(hero, `${await readFile(hero, "utf8")}\n### Formula\n\nA formula $h$.\n`);
    // The diagrams of the starter's components, a task list and a footnote, in each language.
    for (const language of ["en", "de"]) {
      await writeFile(join(site, "_content", language, "pages", "diagrams.md"), "---\ntitle: Diagrams\n---\n\n- [x] Done\n- [ ] Open\n\n" +
        "A note[^n].\n\n[^n]: The note.\n\n```mermaid\ngraph TD\n  a --> b\n```\n\n```flowchart\nst=>start: <Start>\n```\n\n" +
        '```flow\ne=>end: End\n```\n\n```vega-lite\n{ "description": "a < b & \\"c\\"", "mark": "bar" }\n```\n');
    }
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
  });

  test("turns $…$ and $$…$$ into MathML in every text and leaves other dollar signs as they are", async () => {
    const html = await page("en/pages/notes/index.html");
    const formula = letter => `<math><mi>${letter}</mi></math>`;
    assert.ok(html.includes(`<p>Inline ${formula("a")} and <math display="block" class="tml-display" style="display:block math;"><mi>b</mi></math> ` +
      "here, but $5 and $10, $x$ and <code>$c$</code> stay, as <em>does <math><mrow><mi>d</mi><mo>∗</mo><mi>e</mi></mrow></math> in</em> an emphasis.</p>"));
    assert.ok(html.includes('<div class="math"><math display="block" class="tml-display" style="display:block math;"><mfrac><mn>1</mn><mn>2</mn></mfrac></math></div>'));
    // Code below a paragraph stays code, whatever it starts with, and the description of an image stays plain text.
    assert.ok(html.includes('<p>Code below a paragraph:</p>\n<pre tabindex="0"><code>$$\n\\frac{1\n$$\n</code></pre>\n<p>And:</p>\n<pre tabindex="0"><code>[^b]: Not a footnote.\n</code></pre>'));
    assert.ok(html.includes('<p><img src="/plot.png" alt="A plot of $f$ and [^a]">, <a href="/x/">a link to [^a]</a> ' +
      `and \`\`quotes&#39;&#39; before ${formula("q")}.</p>`));
    // A formula is found after every character at which marked ends a text.
    assert.ok(html.includes('<p>After ~5, a_b, 5 * 3, a &lt; b, wow! and <a target=_blank rel=noopener href="http://www.example.com">www.example.com</a> ' +
      `comes ${formula("w")}.</p>`));
    const home = await page("en/index.html");
    assert.ok(home.includes(`<p>A formula ${formula("s")}.</p>`));
    assert.ok(home.includes(`<h3>Formula</h3>\n<p>A formula ${formula("h")}.</p>`));
  });

  test("numbers the footnotes by their first references and lists those that the text refers to, each with its links back", async () => {
    const html = await page("en/pages/notes/index.html");
    const reference = (number, id) => `<sup class="footnote-ref"><a href="#fn:${number}" id="${id}" role="doc-noteref">${number}</a></sup>`;
    const back = (id, count = "") => `<a href="#${id}" role="doc-backlink" aria-label="Back to the text">↩︎${count}</a>`;
    assert.ok(html.includes(`<p>First${reference(1, "fnref:1")}, second${reference(2, "fnref:2")} and first again${reference(1, "fnref:1:2")}; [^missing] stays.</p>`));
    assert.ok(html.includes('<section class="footnotes" role="doc-endnotes" aria-label="Footnotes">\n<ol>\n' +
      `<li id="fn:1">\n<p>Note b. ${back("fnref:1")} ${back("fnref:1:2", "<sup>2</sup>")}</p>\n</li>\n` +
      `<li id="fn:2">\n<p>Note <em>a</em>. ${back("fnref:2")}</p>\n</li>\n</ol>\n</section>`));
    assert.doesNotMatch(html, /Unused/);
    assert.equal(html.match(/ id="[^"]+"/g).length, new Set(html.match(/ id="[^"]+"/g)).size);
  });

  test("shows a code block in a language of a component with that component, which takes code as its text", async () => {
    const html = await page("en/pages/notes/index.html");
    // A code block in one of its languages is the code as it is, and neither front matter nor Markdown.
    assert.ok(html.includes(chart(1, 4, "", "Default", "---\ntitle: Not front matter\n---\nx &lt; y &amp; $z$")));
    assert.ok(html.includes(chart(2, 1, "", "Default", "p")));
    // A block of the component has options, and the component itself shows the code of its text.
    assert.ok(html.includes(chart(3, 2, "bar", "Own &amp; &lt;title&gt;", "one\ntwo")));
    assert.ok(html.includes(chart(4, 1, "", "Default", "### a &lt;b&gt; &amp; $x$")));
    // So does a code block within a list.
    assert.ok(html.includes(`<li>${chart(5, 1, "", "Default", "nested")}`), html);
    // A block of a diagram sets the URL of its library, escaped like every setting.
    assert.ok(html.includes('<component-mermaid class="component" id="componentMermaid-1" data-library="/mermaid.mjs?v=1&amp;x=&quot;y&quot;" data-theme="neutral" '));
  });

  test("shows the code blocks of the starter's diagrams with their components, escaped, and the texts of the page's language", async () => {
    for (const language of ["en", "de"]) {
      const html = (await page(`${language}/pages/diagrams/index.html`)).split('<aside class="overlay"')[0];
      const markdown = await readFile(join(site, "_content", language, "pages", "diagrams.md"), "utf8");
      const texts = async component =>
        parseFrontMatter(await readFile(join(site, "_content", language, "components", `${component}.md`), "utf8")).metadata;
      const [mermaid, flowchart, vegaLite] = await Promise.all(["componentMermaid", "componentFlowchart", "componentVegaLite"].map(texts));
      assert.deepEqual([...html.matchAll(/<(component-[a-z-]+) class="component"/g)].map(match => match[1]),
        ["component-mermaid", "component-flowchart", "component-flowchart", "component-vega-lite"], language);
      for (const [, code] of markdown.matchAll(/^```[a-z-]+\n([\s\S]*?)\n```$/gm)) {
        assert.ok(html.includes(`<pre tabindex="0">${escapeHtml(code)}`), code);
      }
      assert.match(html, new RegExp(`<component-mermaid [^>]*data-error="${escapeHtml(mermaid.error)}">`), language);
      assert.ok(html.includes(`data-yes="${escapeHtml(flowchart.yes)}" data-no="${escapeHtml(flowchart.no)}" data-error="${escapeHtml(flowchart.error)}">`), language);
      assert.match(html, new RegExp(`<component-vega-lite [^>]*data-error="${escapeHtml(vegaLite.error)}">`), language);
      assert.equal(html.match(/ id="[^"]+"/g).length, new Set(html.match(/ id="[^"]+"/g)).size, language);
    }
  });

  test("shows a task list with its boxes, and the footnotes with the labels of the page's language", async () => {
    for (const [language, footnotes, back] of [["en", "Footnotes", "Back to the text"], ["de", "Fußnoten", "Zurück zum Text"]]) {
      const html = await page(`${language}/pages/diagrams/index.html`);
      assert.ok(html.includes('<ul>\n<li><input checked="" disabled="" type="checkbox"> Done</li>\n<li><input disabled="" type="checkbox"> Open</li>\n</ul>'), language);
      assert.ok(html.includes(`<section class="footnotes" role="doc-endnotes" aria-label="${footnotes}">`), language);
      assert.ok(html.includes(`<a href="#fnref:1" role="doc-backlink" aria-label="${back}">↩︎</a>`), language);
    }
  });

  test("refuses a formula that is not LaTeX, a language that two components show and code that a component refuses, and keeps the previous output", async () => {
    const graph = join("components", "graph");
    const graphData = join(graph, "graph.data.js");
    const source = await readFile(join(site, notes), "utf8");
    const text = await readFile(join(site, sliderText), "utf8");
    await mkdir(join(site, graph));
    await writeFile(join(site, graph, "graph.html"), "<figure>{{content}}</figure>\n");
    await writeFile(join(site, graphData), "export default () => ({});\n");
    for (const [file, original, search, replacement, message] of [
      [notes, source, "\\frac{1}{2}", "\\frac{1", new RegExp(`^Cannot build ${notes.replaceAll("\\", "\\\\")}: its formula \\$\\$ \\\\frac\\{1 \\$\\$ is not valid LaTeX\\.\\n` +
        ".+\\nWrite \\\\\\$ for a dollar sign that starts no formula\\.\\n$")],
      [sliderText, text, "$s$", "$\\nothing$", new RegExp(`^Cannot build ${sliderText.replaceAll("\\", "\\\\")}: its formula \\$\\\\nothing\\$ is not valid LaTeX\\.\\n`)],
      [graphData, "export default () => ({});\n", "export", 'export const languages = ["plot"];\nexport',
        new RegExp(`^Cannot build ${graph.replaceAll("\\", "\\\\")}: chart already shows the code blocks in "plot"\\.\\n$`)],
      [graphData, "export default () => ({});\n", "export", 'export const languages = "graph";\nexport',
        new RegExp(`^Cannot build ${graphData.replaceAll("\\", "\\\\")}: its languages must be a list of the languages of the code blocks that the ` +
          'component shows, each without a space, such as \\["mermaid"\\]\\.\\n$')],
      [notes, source, "```{chart}\n```\n\n- ", '```vega-lite\n{ "mark": \n```\n\n- ', new RegExp(`^Cannot build ${notes.replaceAll("\\", "\\\\")}: its \\{componentVegaLite\\} block ` +
        'cannot use the code "\\{ \\\\"mark\\\\":", which must be a Vega-Lite specification in JSON \\(.+\\)\\.\\n$')]
    ]) {
      assert.ok(original.includes(search), search);
      await writeFile(join(site, file), original.replace(search, replacement));
      try {
        const result = run(["build"], site);
        assert.equal(result.status, 1, replacement);
        assert.match(result.stderr, message);
        assert.ok((await stat(join(site, "public", "en", "pages", "notes", "index.html"))).isFile());
      } finally {
        await writeFile(join(site, file), original);
      }
    }
    await rm(join(site, graph), { recursive: true });
  });
});

describe("a site with the callouts, the figures and the formulas of MyST", () => {
  let site;
  const page = path => readFile(join(site, "public", path), "utf8");
  const file = join("_content", "en", "pages", "directives.md");
  const kinds = { attention: "Attention", caution: "Caution", danger: "Danger", error: "Error", hint: "Hint", important: "Important",
    note: "Note", seealso: "See also", tip: "Tip", warning: "Warning" };
  const callout = (kind, title, body) => `<div class="admonition ${kind}" role="note">\n<p class="admonition-title">${title}</p>\n${body}</div>\n`;
  const fence = "```";
  const source = `---\ntitle: Directives\ntranslationKey: directives\n---\n\n${[
    // A callout of each kind between backticks, without a title of its own.
    ...Object.keys(kinds).map(kind => `${fence}{${kind}}\nA ${kind}.\n${fence}`),
    // The titles of a callout: the text after its kind, or its first block if that is bold or a heading; a callout
    // of nothing but that text.
    ":::{tip} A *title* with `code`[^t]\nBody[^b].\n:::",
    "[^b]: Body note.\n[^t]: Title note.",
    ":::{note}\n**Bold title**\n\nBelow bold.\n:::",
    ":::{note}\n## Heading title\n\nBelow a heading.\n:::",
    ":::{warning} Only this text\n:::",
    // Directives around a directive and around code, below a line of a paragraph, in a list and in a quotation.
    `::::{important} Outer\n:::{note}\nInner.\n:::\n\n${fence}js\ncode();\n${fence}\n::::`,
    `${fence}\`{caution}\n${fence}{note}\nShorter fence.\n${fence}\n${fence}\``,
    "A paragraph.\n:::{hint}\nBelow a paragraph.\n:::",
    "- Item\n\n  :::{tip}\n  In a list.\n  :::",
    "> :::{tip}\n> Quoted.\n> :::",
    // An image and figures, with options of both forms and without any.
    `${fence}{image} /assets/img/my logo.svg\n:alt: A & B\n:width: 300\n:align: right\n${fence}`,
    ':::{figure} /assets/img/blyss/logo.svg\n---\nalt: "The logo"\nwidth: 50%\nalign: center\n---\nThe **caption**.\n\nIts second paragraph.\n:::',
    `${fence}{figure} /assets/img/blyss/logo.svg\n${fence}`,
    // Formulas within a text and on lines of their own.
    "A role {math}`a*b*c`, one with a dollar sign {math}`\\$5` and a longer run {math}``x``, but \\{math}`f` and {abc}`g` stay.",
    `${fence}{math}\n\\frac{1}{2}\n${fence}`,
    ":::{math}\n\\frac{3}{4}\n:::",
    // Other names in braces, and what a component shows, alone and within a directive.
    `${fence}{r}\nplot(x)\n${fence}`,
    ":::{tab-set}\nTabs.\n:::",
    `${fence}{componentMermaid}\ngraph TD\n${fence}`,
    `::::{note}\n${fence}mermaid\ngraph LR\n${fence}\n::::`,
    // Grids of cards: a card with a header and a footer, one that is a link, with a footnote, and an alert in a card
    // of a grid within a grid.
    "::::{grid} 1 1 2 3\n:::{card} A *title*\n:header: Above\n:footer: **Below**\nA text.\n:::\n" +
      ":::{grid-item-card} Github[^card] [docs](/docs/)\n:link: https://github.com/Blooniverse/Blyss\nWith [a link](/inner/).\n:::\n::::",
    "[^card]: Card note.",
    "::::::{grid}\n:::::{grid-item}\n::::{grid} 2\n:::{card}\n> [!TIP]\n> In a card.\n:::\n::::\n:::::\n::::::",
    // A card with a URL whose title holds a link of HTML, and the link-type of Sphinx Design that says so.
    '::::{grid}\n:::{card} See <a href="/elsewhere/">this</a>\n:link: /here/\n:link-type: url\n:::\n::::'
  ].join("\n\n")}\n`;
  // Labels and numbers, the images of a figure, callouts that open, a callout without a kind of its own, and the
  // alerts of GitHub.
  const labelled = join("_content", "en", "pages", "labels.md");
  const labels = `---\ntitle: Labels\n---\n\n${[
    // A footnote follows the text, and so do the numbers of its formula and of its figure.
    "A text with a footnote[^last].\n\n[^last]: Shown last, with [](#fig-note).\n\n    $$ z $$ (eq-note)\n\n    :::{figure} /assets/img/blyss/logo.svg\n    :label: fig-note\n    :::",
    "[^unused]: $$ u $$ (eq-unused)",
    // References, above the elements that they name: without a text, with {number} and {name}, and as roles.
    "See [](#fig-logo), [](#pair-b), [](#eq:dollar), [](#eq-own), [](#intro), [](#more) and [](#plain).",
    "[Fig. {number}](#fig-logo), [formula %s](#eq-half), [*{name}*, {number}](#pair-a), [`{number}`](#fig-logo), [\\{number}](#fig-logo) and [the paragraph](#par).",
    "{ref}`fig-logo`, {numref}`Fig. %s <fig-logo>`, {eq}`eq-latex` and {ref}`the start <intro>`.",
    "(intro)=\n## Introduction",
    "(par)=\nA paragraph with a label.",
    ":::{figure} /assets/img/blyss/logo.svg\n:label: fig-logo\nThe logo.\n:::",
    ":::{figure} /assets/img/blyss/logo.svg\nNot numbered.\n:::",
    ":::{figure} /assets/img/blyss/logo.svg\n:enumerated:\n:::",
    `${fence}{image} /assets/img/blyss/logo.svg\n:name: img-logo\n${fence}`,
    `${fence}{math}\n:label: eq-half\n\\frac{1}{2}\n${fence}`,
    "$$\n\\frac{3}{4}\n$$ (eq:dollar)",
    "$$\n\\label{eq-latex} \\frac{5}{6}\n$$",
    `${fence}{math}\n:label: eq-off\n:enumerated: false\n\\frac{7}{8}\n${fence}`,
    // Environments of LaTeX that number their lines, a tag of LaTeX and a number for all lines of an environment.
    "$$\n\\begin{align} a &= b \\\\ c &= d \\nonumber \\\\ e &= f \\end{align}\n$$",
    "$$ g \\tag{*} $$ (eq-own)",
    `${fence}{math}\n:enumerated: false\n\\begin{equation} h \\end{equation}\n${fence}`,
    `${fence}{math}\n:enumerated:\n\\begin{aligned} i &= j \\\\ k &= l \\end{aligned} % as a whole\n${fence}`,
    ":::{figure}\n:label: pair\n:align: center\n\n![The logo](/assets/img/blyss/logo.svg)\n![](/assets/img/blyss/logo.svg)\n\nTwo **logos**.\n:::",
    ":::{note} Click me\n:class: dropdown\n:label: more\nHidden.\n:::",
    ":::{warning}\n:open:\nShown.\n:::",
    ":::{admonition} A *title* of its own\n:class: tip wide\nAdvice.\n:::",
    ":::{admonition}\nNo title.\n:::",
    "> [!NOTE]\n> Useful *information*.",
    "> [!caution] On the line.\n>\n> **Bold stays text.**",
    "> [!FOO]\n> A quotation.",
    // The label of a block of a component, which stays one.
    `(flow)=\n${fence}mermaid\ngraph TD\n${fence}`,
    // A figure without a number, which a reference names by its caption.
    ":::{figure} /assets/img/blyss/logo.svg\n:label: plain\n:enumerated: false\nA **plain** caption.\n\nIts second paragraph.\n:::",
    "[The figure](#fig-logo), [the formula](#eq:dollar) and [the heading](#intro)."
  ].join("\n\n")}\n`;

  before(async () => {
    site = join(sandbox, "directives");
    await createSite(site);
    await writeFile(join(site, file), source);
    await writeFile(join(site, "_content", "de", "pages", "directives.md"),
      `---\ntitle: Direktiven\ntranslationKey: directives\n---\n\n:::{note}\nText.\n:::\n\n${fence}{seealso}\nMehr.\n${fence}\n`);
    // A text of the hero is no page, but its callout is titled in its language as well; its formula has no number,
    // and its {ref} is no reference.
    const hero = join(site, "_content", "de", "hero.md");
    await writeFile(hero, `${await readFile(hero, "utf8")}\n### Hinweisbox\n\n:::{tip}\nIm Hero.\n:::\n\n` +
      "### Formel\n\n$$\n\\begin{equation} E \\end{equation}\n$$\n\nKein Verweis: {ref}`formel`.\n");
    await writeFile(join(site, labelled), labels);
    await writeFile(join(site, "_content", "de", "pages", "labels.md"),
      "---\ntitle: Labels\n---\n\n:::{figure} /assets/img/blyss/logo.svg\n:label: logo\nDas Logo.\n:::\n\n> [!TIP]\n> Ein Rat.\n\nSiehe [](#logo).\n");
    // In a doc, a heading with a label has it as its id, which the heading below it leaves alone; the title of a card
    // is no heading.
    await writeFile(join(site, "_content", "en", "books", firstBook, "labelled.md"),
      "---\ntitle: Labelled\norder: 9\n---\n\n(setup)=\n## Setup\n\n## Setup\n\n::::{grid}\n:::{card} Not a heading\nText.\n:::\n::::\n");
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
  });

  test("shows a callout of each kind, titled by the text after its kind, by its first block or by the label of its language", async () => {
    const html = await page("en/pages/directives/index.html");
    for (const [kind, label] of Object.entries(kinds)) assert.ok(html.includes(callout(kind, label, `<p>A ${kind}.</p>\n`)), kind);
    // The footnote of a title precedes that of the text below it.
    const reference = number => `<sup class="footnote-ref"><a href="#fn:${number}" id="fnref:${number}" role="doc-noteref">${number}</a></sup>`;
    assert.ok(html.includes(callout("tip", `A <em>title</em> with <code>code</code>${reference(1)}`, `<p>Body${reference(2)}.</p>\n`)));
    assert.ok(html.includes(callout("note", "Bold title", "<p>Below bold.</p>\n")));
    assert.ok(html.includes(callout("note", "Heading title", "<p>Below a heading.</p>\n")));
    assert.ok(html.includes(callout("warning", "Warning", "<p>Only this text</p>\n")));
    assert.ok((await page("de/pages/directives/index.html"))
      .includes(callout("note", "Anmerkung", "<p>Text.</p>\n") + callout("seealso", "Siehe auch", "<p>Mehr.</p>\n")));
    assert.ok((await page("de/index.html")).includes(`<h3>Hinweisbox</h3>\n${callout("tip", "Tipp", "<p>Im Hero.</p>\n")}`));
  });

  test("holds a directive and code within a directive, and a directive below a paragraph, in a list and in a quotation", async () => {
    const html = await page("en/pages/directives/index.html");
    const code = '<pre tabindex="0"><code class="language-js"><span class="hljs-title function_">code</span>();\n</code></pre>\n';
    assert.ok(html.includes(callout("important", "Outer", callout("note", "Note", "<p>Inner.</p>\n") + code)));
    assert.ok(html.includes(callout("caution", "Caution", callout("note", "Note", "<p>Shorter fence.</p>\n"))));
    assert.ok(html.includes(`<p>A paragraph.</p>\n${callout("hint", "Hint", "<p>Below a paragraph.</p>\n")}`));
    assert.ok(html.includes(`<li><p>Item</p>\n${callout("tip", "Tip", "<p>In a list.</p>\n")}</li>`));
    assert.ok(html.includes(`<blockquote>\n${callout("tip", "Tip", "<p>Quoted.</p>\n")}</blockquote>`));
  });

  test("lays out cards and grid items in the columns of a grid, also a grid within a grid, and makes a card with a URL a link, whose title holds no other link, followed by the references of its footnotes", async () => {
    const html = await page("en/pages/directives/index.html");
    const grid = (columns, cells) => `<div class="grid-container">\n<div class="grid" style="${columns.map((number, at) =>
      `--columns-${["xs", "sm", "md", "lg"][at]}: ${number}`).join("; ")}">\n${cells}</div>\n</div>\n`;
    assert.ok(html.includes(grid([1, 1, 2, 3],
      '<div class="card">\n<div class="card-header">Above</div>\n<p class="card-title">A <em>title</em></p>\n<p>A text.</p>\n' +
      '<div class="card-footer"><strong>Below</strong></div>\n</div>\n<div class="card card-link">\n' +
      '<p class="card-title"><a target=_blank rel=noopener href="https://github.com/Blooniverse/Blyss">Github docs</a>' +
      '<sup class="footnote-ref"><a href="#fn:3" id="fnref:3" role="doc-noteref">3</a></sup></p>\n' +
      '<p>With <a href="/inner/">a link</a>.</p>\n</div>\n')));
    assert.match(html, /<li id="fn:3">\n<p>Card note\.[^\n]*href="#fnref:3"/);
    assert.ok(html.includes(grid([1, 2, 2, 2],
      `<div class="grid-item">\n${grid([2, 2, 2, 2], `<div class="card">\n${callout("tip", "Tip", "<p>In a card.</p>\n")}</div>\n`)}</div>\n`)));
    assert.ok(html.includes(grid([1, 2, 2, 2], '<div class="card card-link">\n<p class="card-title"><a href="/here/">See this</a></p>\n</div>\n')));
    const doc = await page(`en/books/${firstBook}/labelled/index.html`);
    assert.ok(doc.includes('<p class="card-title">Not a heading</p>'));
    assert.ok(!doc.includes(">Not a heading</a>"));
  });

  test("shows an image and a figure with their description, width and alignment, and the body of a figure as its caption", async () => {
    const html = await page("en/pages/directives/index.html");
    assert.ok(html.includes('<p class="align-right"><img src="/assets/img/my%20logo.svg" alt="A &amp; B" style="width: 300px"></p>'));
    assert.ok(html.includes('<figure class="align-center">\n<img src="/assets/img/blyss/logo.svg" alt="The logo" style="width: 50%">\n' +
      "<figcaption>\n<p>The <strong>caption</strong>.</p>\n<p>Its second paragraph.</p>\n</figcaption>\n</figure>"));
    assert.ok(html.includes('<figure>\n<img src="/assets/img/blyss/logo.svg" alt="">\n</figure>'));
  });

  test("turns {math} into MathML, within a text and as a directive", async () => {
    const html = await page("en/pages/directives/index.html");
    const formula = body => `<math>${body}</math>`;
    assert.ok(html.includes(`<p>A role ${formula("<mrow><mi>a</mi><mo>∗</mo><mi>b</mi><mo>∗</mo><mi>c</mi></mrow>")}, one with a dollar sign ` +
      `${formula("<mrow><mi>$</mi><mn>5</mn></mrow>")} and a longer run ${formula("<mi>x</mi>")}, but {math}<code>f</code> and {abc}<code>g</code> stay.</p>`));
    for (const [numerator, denominator] of [[1, 2], [3, 4]]) {
      assert.ok(html.includes('<div class="math"><math display="block" class="tml-display" style="display:block math;">' +
        `<mfrac><mn>${numerator}</mn><mn>${denominator}</mn></mfrac></math></div>`));
    }
  });

  test("turns the roles of single elements into HTML, with plain text or Markdown within them, in any text", async () => {
    const { languages: { en: { labels } } } = languagesOf(starterConfig);
    const { renderDocument, renderMarkdown } = await import("../src/build/markdown.js");
    const longNames = { abbr: "abbreviation", kbd: "keyboard", sub: "subscript", sup: "superscript", u: "underline", sc: "smallcaps", del: "delete" };
    for (const [markdown, html] of [
      ['{abbr}`A & B (C "D")`, {abbr}`HTML` and {abbr}`f(x) (y) z`',
        '<abbr title="C &quot;D&quot;">A &amp; B</abbr>, <abbr>HTML</abbr> and <abbr>f(x) (y) z</abbr>'],
      ["{kbd}`Ctrl` + {kbd}``*`* <b>``", "<kbd>Ctrl</kbd> + <kbd>*`* &lt;b&gt;</kbd>"],
      ["H{sub}`2`O and 4{sup}`*th*`", "H<sub>2</sub>O and 4<sup><em>th</em></sup>"],
      ["{sub}``a `b` {sup}`c` ``", "<sub>a <code>b</code> <sup>c</sup></sub>"],
      ["**{u}`a**b`** {sc}`Abc` {del}`d`", '<strong><u>a**b</u></strong> <span class="smallcaps">Abc</span> <del>d</del>'],
      ["[a {sub}`b`](/c)", '<a href="/c">a <sub>b</sub></a>'],
      ["![H{sub}`2`O {kbd}`<a>` {abbr}`A (B)`](/a.png)", '<img src="/a.png" alt="H2O &lt;a&gt; A">'],
      ["![**H{sub}`2`O** *$x$*](/a.png)", '<img src="/a.png" alt="H2O $x$">'],
      ["{abbr}`WHO\n(World Health Organization)`", '<abbr title="World Health Organization">WHO</abbr>']
    ]) {
      const long = markdown.replace(/\{(\w+)\}(?=`)/g, (role, name) => `{${longNames[name]}}`);
      for (const text of [markdown, long]) assert.equal(renderMarkdown(text, "test.md", labels), `<p>${html}</p>\n`);
    }
    const figure = renderDocument(":::{figure}\n:label: f\n![CO{sub}`2` {kbd}`A` *b*](/a.png)\n![c](/b.png)\n:::\n\n[{name}](#f-a)\n", "test.md", labels);
    for (const part of ['alt="CO2 A b"', "(a)</span> CO2 A b<", '<a href="#f-a">CO2 A b</a>']) assert.ok(figure.includes(part), figure);
    assert.equal(renderMarkdown("{strike}`x` \\{sub}`x`, {sub} `x` and {other}`x`", "test.md", labels),
      "<p><del>x</del> {sub}<code>x</code>, {sub} <code>x</code> and {other}<code>x</code></p>\n");
  });

  test("leaves a fence with another name what it is in Markdown, and shows the block of a component alone but not within a directive", async () => {
    const html = await page("en/pages/directives/index.html");
    assert.ok(html.includes('<pre tabindex="0"><code class="language-{r}">plot(x)\n</code></pre>'));
    assert.ok(html.includes("<p>:::{tab-set}\nTabs.\n:::</p>"));
    assert.ok(html.includes('<component-mermaid class="component" id="componentMermaid-1" '));
    assert.match(html, /<p class="admonition-title">Note<\/p>\n(?:<(?:link|script) [^\n]+\n)*<component-mermaid class="component" id="componentMermaid-2" /);
  });

  test("gives an element with a label its id, and a number to a figure and a formula with a label or with enumerated", async () => {
    const html = await page("en/pages/labels/index.html");
    const image = '<img src="/assets/img/blyss/logo.svg" alt="">';
    const numbered = (number, text = "") => `<span class="caption-number">Figure ${number}${text && ":"}</span>${text && ` ${text}`}`;
    assert.ok(html.includes('<h2 id="intro">Introduction</h2>\n<div id="par">\n<p>A paragraph with a label.</p>\n</div>\n' +
      `<figure id="fig-logo">\n${image}\n<figcaption>\n<p>${numbered(1, "The logo.")}</p>\n</figcaption>\n</figure>\n` +
      `<figure>\n${image}\n<figcaption>\n<p>Not numbered.</p>\n</figcaption>\n</figure>\n` +
      `<figure>\n${image}\n<figcaption>\n<p>${numbered(2)}</p>\n</figcaption>\n</figure>\n` +
      '<p><img id="img-logo" src="/assets/img/blyss/logo.svg" alt=""></p>'));
    // A label is an option, follows $$ in brackets or is the \label of LaTeX; a number stands beside its formula.
    for (const [id, numerator, number] of [["eq-half", 1, 1], ["eq:dollar", 3, 2], ["eq-latex", 5, 3]]) {
      assert.match(html, new RegExp(`<div class="math" id="${id}"><math [^>]+><mtable [^\\n]+<mfrac><mn>${numerator}</mn>[^\\n]+<mtext class="tml-tag">\\(${number}\\)</mtext>`));
    }
    assert.ok(html.includes('<div class="math" id="eq-off"><math display="block" class="tml-display" style="display:block math;"><mfrac><mn>7</mn><mn>8</mn></mfrac></math></div>'));
    assert.ok(html.includes('<p><a href="#fig-logo">The figure</a>, <a href="#eq:dollar">the formula</a> and <a href="#intro">the heading</a>.</p>'));
    assert.match(html, /<div id="flow">\n(?:<(?:link|script) [^\n]+\n)*<component-mermaid class="component" id="componentMermaid-1" /);
    assert.equal(html.match(/ id="[^"]+"/g).length, new Set(html.match(/ id="[^"]+"/g)).size);
    assert.ok((await page("de/pages/labels/index.html")).includes('<p><span class="caption-number">Abbildung 1:</span> Das Logo.</p>'));
    const doc = await page(`en/books/${firstBook}/labelled/index.html`);
    assert.ok(doc.includes('<h2 id="setup">Setup</h2>\n<h2 id="setup-1">Setup</h2>'));
    assert.ok(doc.includes('<li><a href="#setup">Setup</a></li>\n  <li><a href="#setup-1">Setup</a></li>'));
  });

  test("numbers the formulas and the figures of a page in the order in which it shows them, with the lines that an environment of LaTeX numbers", async () => {
    const html = await page("en/pages/labels/index.html");
    // The tag of a formula is no number, and neither a line with \nonumber nor a formula whose enumerated is off has one.
    assert.deepEqual(html.match(/<mtext class="tml-tag">[^<]+<\/mtext>/g).map(tag => tag.replace(/<[^>]+>/g, "")),
      ["(1)", "(2)", "(3)", "(4)", "(5)", "(*)", "(6)", "(7)"]);
    assert.match(html, /<mtd[^>]*><mrow><mo>=<\/mo><mi>b<\/mi><\/mrow><\/mtd><mtd[^>]*><mtext class="tml-tag">\(4\)<\/mtext><\/mtd><\/mtr>.+<mi>d<\/mi><\/mrow><\/mtd><mtd[^>]*><mtext><\/mtext><\/mtd><\/mtr>.+<mtext class="tml-tag">\(5\)<\/mtext>/);
    assert.match(html, /<mi>h<\/mi><\/mtd><mtd[^>]*><mtext><\/mtext><\/mtd><\/mtr><\/mtable><\/math><\/div>/);
    assert.ok(!html.includes("tml-eqn"));
    // Any other text has no numbers, so that none stands twice on a page.
    assert.match(await page("de/index.html"), /<h3>Formel<\/h3>\n<div class="math"><math [^\n]+<mi>E<\/mi><\/mtd><mtd[^>]*><mtext><\/mtext><\/mtd><\/mtr><\/mtable><\/math><\/div>/);
    // The footnote, which the text defines first, is shown last; one without a reference is not shown.
    assert.match(html, /<li id="fn:1">\n<p>Shown last, with <a href="#fig-note">Figure 4<\/a>\.<\/p>\n<div class="math" id="eq-note"><math [^\n]+<mtext class="tml-tag">\(7\)<\/mtext>[^\n]+\n<figure id="fig-note">\n[^\n]+\n<figcaption>\n<p><span class="caption-number">Figure 4<\/span><\/p>/);
    assert.ok(!html.includes("eq-unused"));
  });

  test("fills in a reference with the number or the name of its element, also for {number} and {name} in its text and for a role of MyST", async () => {
    const html = await page("en/pages/labels/index.html");
    const link = (label, text) => `<a href="#${label}">${text}</a>`;
    // A numbered figure and one of its images, formulas with a number and with a tag, a heading, a callout and a caption.
    assert.ok(html.includes(`<p>See ${link("fig-logo", "Figure 1")}, ${link("pair-b", "Figure 3b")}, ${link("eq:dollar", "(2)")}, ${link("eq-own", "(*)")}, ` +
      `${link("intro", "Introduction")}, ${link("more", "Click me")} and ${link("plain", "A <strong>plain</strong> caption.")}.</p>`));
    // Code and a backslash keep {number}, and a link with a text of its own stays as it is.
    assert.ok(html.includes(`<p>${link("fig-logo", "Fig. 1")}, ${link("eq-half", "formula 1")}, ${link("pair-a", "<em>The logo</em>, 3a")}, ` +
      `${link("fig-logo", "<code>{number}</code>")}, ${link("fig-logo", "{number}")} and ${link("par", "the paragraph")}.</p>`));
    assert.ok(html.includes(`<p>${link("fig-logo", "Figure 1")}, ${link("fig-logo", "Fig. 1")}, ${link("eq-latex", "(3)")} and ${link("intro", "the start")}.</p>`));
    assert.ok((await page("de/pages/labels/index.html")).includes('<p>Siehe <a href="#logo">Abbildung 1</a>.</p>'));
    // Any other text has no labels, so that its {ref} stays as it is written.
    assert.ok((await page("de/index.html")).includes("<p>Kein Verweis: {ref}<code>formel</code>.</p>"));
  });

  test("shows the images of a figure without a URL as figures within it, each with a letter and its description", async () => {
    const part = (letter, description) => `<figure id="pair-${letter}">\n<img src="/assets/img/blyss/logo.svg" alt="${description}">\n` +
      `<figcaption><span class="caption-number">(${letter})</span>${description && ` ${description}`}</figcaption>\n</figure>\n`;
    assert.ok((await page("en/pages/labels/index.html")).includes(`<figure id="pair" class="subfigures align-center">\n${part("a", "The logo")}${part("b", "")}` +
      '<figcaption>\n<p><span class="caption-number">Figure 3:</span> Two <strong>logos</strong>.</p>\n</figcaption>\n</figure>'));
  });

  test("makes a callout one that opens at a click, and {admonition} one with the title and the classes that it is given", async () => {
    const html = await page("en/pages/labels/index.html");
    assert.ok(html.includes('<details class="admonition note dropdown" id="more">\n<summary class="admonition-title">Click me</summary>\n<p>Hidden.</p>\n</details>\n' +
      '<details class="admonition warning dropdown" open>\n<summary class="admonition-title">Warning</summary>\n<p>Shown.</p>\n</details>\n' +
      '<div class="admonition tip wide" role="note">\n<p class="admonition-title">A <em>title</em> of its own</p>\n<p>Advice.</p>\n</div>\n' +
      '<div class="admonition" role="note">\n<p>No title.</p>\n</div>'));
  });

  test("reads a quotation that starts with one of the alerts of GitHub as a callout of that kind", async () => {
    const html = await page("en/pages/labels/index.html");
    assert.ok(html.includes(callout("note", "Note", "<p>Useful <em>information</em>.</p>\n") +
      callout("caution", "Caution", "<p>On the line.</p>\n<p><strong>Bold stays text.</strong></p>\n") +
      "<blockquote>\n<p>[!FOO]\nA quotation.</p>\n</blockquote>"));
    assert.ok((await page("de/pages/labels/index.html")).includes(callout("tip", "Tipp", "<p>Ein Rat.</p>\n")));
  });

  test("refuses a label that is no name, stands twice, names nothing or belongs to no page, a link without a text that is no reference to an element with something to show, and a figure without an image", async () => {
    const heroFile = join("_content", "en", "hero.md");
    const hero = await readFile(join(site, heroFile), "utf8");
    const link = "[The figure](#fig-logo)";
    for (const [file, original, search, replacement, message] of [
      [labelled, labels, ":label: fig-logo", ":label: fig logo", 'its label "fig logo" must be a name of letters, digits, hyphens, underscores, full stops and colons, such as "fig-harbour"\\.\\n$'],
      [labelled, labels, ":label: fig-logo", ":label: intro", 'it has the label "intro" twice, but a label names one element of a page\\.\\n$'],
      [labelled, labels, ":label: fig-logo", ":label: pair-b", 'it has the label "pair-b" twice, but a label names one element of a page\\.\\n$'],
      [labelled, labels, ":name: img-logo", ":name: overlay", 'its label "overlay" is the id of an element of its templates, so it needs another name\\.\\n$'],
      [labelled, labels, ":name: img-logo", ":name: fn:1", 'its label "fn:1" is the id of a footnote, so it needs another name\\.\\n$'],
      [labelled, labels, "(par)=\nA paragraph", "(par)=\n\n(par2)=\nA paragraph", "its label \\(par\\)= must stand above a block that has no other label\\.\\n$"],
      [labelled, labels, link, "[](#figure-logo)", "its reference to #figure-logo names no label of its page\\.\\n" +
        "Label the element that it means, as with \\(figure-logo\\)= on the line above it, or give the link a text\\.\\n$"],
      [labelled, labels, link, "{ref}`the logo <figure-logo>`", "its reference to #figure-logo names no label of its page\\.\\n" +
        "Label the element that it means, as with \\(figure-logo\\)= on the line above it\\.\\n$"],
      [labelled, labels, link, "[](#par)", "its reference to #par has nothing to show: the element with that label has neither a number nor a name\\.\\n" +
        "Write the text of the reference, as in \\[this part\\]\\(#par\\)\\.\\n$"],
      [labelled, labels, link, "[Section {number}](#intro)", "its reference to #intro asks for \\{number\\}, but the element with that label has no number\\.\\n" +
        "Write \\\\\\{number\\} to show these characters themselves\\.\\n$"],
      [labelled, labels, link, "[%s](#par)", "its reference to #par asks for %s, but the element with that label has no number\\.\\n" +
        "Write \\\\%s to show these characters themselves\\.\\n$"],
      [labelled, labels, link, "[{name}](#eq-half)", "its reference to #eq-half asks for \\{name\\}, but the element with that label has no name\\.\\n" +
        "Write \\\\\\{name\\} to show these characters themselves\\.\\n$"],
      [labelled, labels, link, "[](/en/pages/about/#team)", "its link to /en/pages/about/#team has no text\\.\\n" +
        "Only a reference needs none: a link to a label of its own page, such as \\[\\]\\(#fig-harbour\\)\\.\\n$"],
      [labelled, labels, "![The logo](/assets/img/blyss/logo.svg)\n![](/assets/img/blyss/logo.svg)\n\n", "", "its \\{figure\\} directive lacks its image: the URL of one follows its name, " +
        "as in \\{figure\\} /assets/img/harbour\\.jpg, or its body holds images, each as !\\[description\\]\\(URL\\)\\.\\n$"],
      [labelled, labels, ":class: dropdown", ":class: drop.down", 'its \\{note\\} directive cannot use class "drop\\.down", which must be the names of classes, ' +
        'each of letters, digits, hyphens and underscores, such as "dropdown"\\.\\n$'],
      [labelled, labels, ":open:", ":open: maybe", 'its \\{warning\\} directive cannot use open "maybe", which must be true or false\\.\\n$'],
      [heroFile, hero, hero, `${hero}\n:::{figure} /assets/img/blyss/logo.svg\n:label: hero\n:::\n`, "its \\{figure\\} directive has a label or a number, " +
        "but only the text of a page, of a post or of a doc has labels and numbers\\.\\n$"]
    ]) {
      assert.ok(original.includes(search), search);
      await writeFile(join(site, file), original.replace(search, replacement));
      try {
        const result = run(["build"], site);
        assert.equal(result.status, 1, replacement);
        assert.match(result.stderr, new RegExp(`^Cannot build ${file.replaceAll("\\", "\\\\")}: ${message}`));
        assert.ok((await stat(join(site, "public", "en", "pages", "labels", "index.html"))).isFile());
      } finally {
        await writeFile(join(site, file), original);
      }
    }
  });

  test("shows and lists the subtitle, the dates, the authors and the tags of pages, posts and docs alike", async () => {
    const texts = {
      "pages/shared": ["subtitle: Below <it>\ndate: 2026-11-10\ndateModified: 2026-11-12\nauthor: Ada\ntags: [shared thing]", "WebPage"],
      "pages/changed": ["dateModified: 2026-11-12\ntags: [Shared thing]", "WebPage"],
      "pages/plain": ["description: No details.", "WebPage"],
      // The later one shows the earlier year.
      "pages/new-year": ["date: 2027-01-01T00:30:00+02:00\ntags: [New Year]", "WebPage"],
      "pages/old-year": ["date: 2026-12-31T23:00:00Z\ntags: [New Year]", "WebPage"],
      // An hour before the doc below, although its date reads as a later one.
      "pages/offset": ["date: 2026-11-13T01:00:00+02:00\ntags: [shared thing]", "WebPage"],
      "posts/shared": ["subtitle: Below <it>\ndate: 2026-11-11\nauthor: Ada\ntags: [shared thing]", "BlogPosting"],
      [`books/${firstBook}/shared`]: ["subtitle: Below <it>\ndate: 2026-11-13\nauthor: Ada\ntags: [Shared Thing]", "TechArticle"]
    };
    const fileOf = path => join(site, "_content", "en", `${path}.md`);
    for (const [path, [fields]] of Object.entries(texts)) await writeFile(fileOf(path), `---\ntitle: Shared\n${fields}\n---\n\nText.\n`);
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      const tag = '    <p>Tags: <a href="/en/tags/shared-thing/" rel="tag">Shared Thing</a></p>\n    </div>\n    </details>';
      const details = (date, dates) => `<details class="page-details">\n    <summary>Details${date && ` · <time datetime="${date}">${date}</time>`}</summary>\n    <div>\n${dates}`;
      for (const [path, [fields, type]] of Object.entries(texts)) {
        const html = await page(`en/${path}/index.html`);
        const subtitle = fields.includes("subtitle");
        assert.equal(html.includes('<p class="subtitle">Below &lt;it&gt;</p>'), subtitle, path);
        assert.equal(html.includes("page-details"), path !== "pages/plain", path);
        const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])["@graph"];
        const url = `https://example.com/en/${path}/`;
        const text = graph.find(node => node["@type"] === type && node["@id"].startsWith(`${url}#`));
        assert.equal(text.alternativeHeadline, subtitle ? "Below <it>" : undefined, path);
        assert.deepEqual(text.keywords?.map(({ "@id": id }) => graph.find(node => node["@id"] === id).name), fields.includes("New Year") ? ["New Year"] : fields.includes("tags") ? ["Shared Thing"] : undefined, path);
        const webPage = graph.find(node => node["@id"] === `${url}#webpage`);
        if (webPage !== text) assert.deepEqual([webPage.alternativeHeadline, webPage.keywords], [undefined, undefined], path);
      }
      const shared = await page("en/pages/shared/index.html");
      assert.ok(shared.includes(details("2026-11-10", '    <p><time datetime="2026-11-10">2026-11-10</time> (updated <time datetime="2026-11-12">2026-11-12</time>)</p>\n' +
        `    <p class="author">Ada</p>\n${tag}`)), shared);
      const changed = await page("en/pages/changed/index.html");
      assert.ok(changed.includes(details("", '    <p>Updated <time datetime="2026-11-12">2026-11-12</time></p>\n' + tag)), changed);
      // The newest text comes first and spells the tag; the text without a date comes last.
      const cards = [...(await page("en/tags/shared-thing/index.html")).matchAll(/<article class="post-card">\n  <h2><a href="\/en\/([^"]+)\/">/g)].map(match => match[1]);
      assert.deepEqual(cards, [`books/${firstBook}/shared`, "pages/offset", "posts/shared", "pages/shared", "pages/changed"]);
      const years = [...(await page("en/tags/new-year/index.html")).matchAll(/<summary>(\d{4}) \(1\)<\/summary>/g)].map(match => match[1]);
      assert.deepEqual(years, ["2027", "2026"]);
      assert.doesNotMatch(await page("en/posts/index.html"), /pages\/shared|books\/[^"]*shared/);
    } finally {
      await Promise.all(Object.keys(texts).map(path => rm(fileOf(path), { force: true })));
    }
  });

  test("warns of an order and a slug that change nothing, and refuses tags of a page that are no list", async () => {
    const files = {
      "pages/useless.md": ["order: 1\nslug: own", ["order"]],
      "posts/useless.md": ["order: 1", ["order"]],
      "pages/useless/index.md": ["slug: own", ["slug"]],
      [`books/${firstBook}/useless/index.md`]: ["order: 1\nslug: own", ["slug"]],
      [`books/${firstBook}/useless/doc.md`]: ["order: 1\nslug: own", []]
    };
    const fileOf = file => join("_content", "en", file);
    const notFound = fileOf("pages/404.md");
    const original = await readFile(join(site, notFound), "utf8");
    try {
      for (const [file, [fields]] of Object.entries(files)) {
        await mkdir(dirname(join(site, fileOf(file))), { recursive: true });
        await writeFile(join(site, fileOf(file)), `---\ntitle: Useless\n${fields}\n---\n\nText.\n`);
      }
      await writeFile(join(site, notFound), original.replace("---\n", "---\nslug: own\n"));
      const { ok, warnings } = JSON.parse(run(["check", "--json"], site).stdout);
      assert.equal(ok, true);
      assert.ok(warnings.some(({ file, message }) => file === notFound && message.startsWith('Its field "slug" changes nothing')));
      for (const [file, [, fields]] of Object.entries(files)) {
        assert.deepEqual(warnings.filter(warning => warning.file === fileOf(file)).flatMap(({ message }) =>
          /^Its field "(\w+)" changes nothing/.exec(message)?.[1] ?? []), fields, file);
      }
      const file = fileOf("pages/useless.md");
      await writeFile(join(site, file), "---\ntitle: Useless\ntags: Blyss\n---\n");
      const result = run(["build"], site);
      assert.equal(result.status, 1);
      assert.ok(result.stderr.startsWith(`Cannot build ${file}: `) && result.stderr.includes("tags"), result.stderr);
    } finally {
      await writeFile(join(site, notFound), original);
      for (const path of ["pages/useless.md", "posts/useless.md", "pages/useless", `books/${firstBook}/useless`]) {
        await rm(join(site, fileOf(path)), { recursive: true, force: true });
      }
    }
  });

  test("warns of the fields of a post that Blyss does not know, and builds it without them", async () => {
    const fields = join("_content", "en", "posts", "fields.md");
    await writeFile(join(site, fields), "---\ntitle: Fields\nauthor: '[Ada, Grace]'\nslug: fields\ntype: NewsArticle\ntags: [\"Paris, Texas\", Film]\ntitel: Felder\ndatePublished: 2026-11-10\n---\n\nText.\n");
    try {
      const { ok, warnings } = JSON.parse(run(["check", "--json"], site).stdout);
      assert.equal(ok, true);
      const unknown = warnings.filter(({ file, message }) => file === fields && message.startsWith("Its field ")).map(({ message }) => message);
      assert.deepEqual(unknown.map(message => message.split('"')[1]), ["titel", "datePublished"]);
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      for (const message of unknown) assert.ok(result.stdout.includes(`Warning: ${fields}: ${message}\n`), result.stdout);
      const html = await page("en/posts/fields/index.html");
      assert.doesNotMatch(html, /datePublished|2026-11-10|Felder/);
      // Quotes make a text of what they hold: a single author, and a tag with a comma.
      assert.ok(html.includes('<p class="author">[Ada, Grace]</p>'), html);
      for (const tag of ['<a href="/en/tags/paris-texas/" rel="tag">Paris, Texas</a>', '<a href="/en/tags/film/" rel="tag">Film</a>']) assert.ok(html.includes(tag), html);
    } finally {
      await rm(join(site, fields), { force: true });
    }
  });

  test("ignores an option that MyST gives a directive but Blyss does not use, and warns of it once for each file, directive and option", async () => {
    const html = withoutCopy(await page("en/pages/directives/index.html"));
    const myst = [["A note.", ":icon: false\nA note."], ["**Bold title**", ":icon: false\n**Bold title**"],
      [":alt: A & B", ":alt: A & B\n:height: 2em\n:class: small"], ["align: center\n---", "align: center\nclass:\n  - small\n---"], ["{math}\n\\frac{1}{2}", "{math}\n:typst: 1/2\n\\frac{1}{2}"],
      ["{grid} 1 1 2 3", "{grid} 1 1 2 3\n:gutter: 2"], [":link: https", ":shadow: md\n:link: https"]]
      .reduce((text, [search, replacement]) => {
        assert.ok(text.includes(search), search);
        return text.replace(search, replacement);
      }, source);
    const warnings = [["note", "icon"], ["image", "height"], ["image", "class"], ["figure", "class"], ["math", "typst"], ["grid", "gutter"], ["grid-item-card", "shadow"]]
      .map(([name, option]) => `Its {${name}} directive has the MyST option "${option}", which Blyss ignores.`);
    await writeFile(join(site, file), myst);
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(result.stdout.split("\n").filter(line => line.startsWith("Warning: ")), warnings.map(message => `Warning: ${file}: ${message}`));
      assert.equal(withoutCopy(await page("en/pages/directives/index.html")), html);
      const check = run(["check", "--json"], site);
      assert.equal(check.status, 0, check.stderr);
      assert.deepEqual(JSON.parse(check.stdout).warnings.filter(warning => warning.file === file), warnings.map(message => ({ file, message })));
    } finally {
      await writeFile(join(site, file), source);
    }
  });

  test("refuses an option that it does not know, a value that an option cannot have and a directive that lacks its image, its formula or the title of its link, and keeps the previous output", async () => {
    const options = "; a line of text that starts like an option follows an empty line\\.\\n$";
    for (const [search, replacement, message] of [
      ["A note.", ":icon: false\n:iconn: false\nA note.", 'its \\{note\\} directive has the option "iconn", which Blyss does not know\\.\\n' +
        `A \\{note\\} directive can have "class", "open", "label" and "name"${options}`],
      [":width: 300", ":widht: 300", 'its \\{image\\} directive has the option "widht", which Blyss does not know\\.\\n' +
        `A \\{image\\} directive can have "alt", "align", "width", "label" and "name"${options}`],
      ["{image} /assets/img/my logo.svg", "{image}", "its \\{image\\} directive lacks the URL of its image, which follows its name, as in \\{image\\} /assets/img/harbour\\.jpg\\.\\n$"],
      [":align: right", ":align: right\n\nA text.", "its \\{image\\} directive has a text, which an image does not show\\.\\n" +
        "Write the description of the image as :alt:, or its caption in a \\{figure\\} directive\\.\\n$"],
      [":align: right", ":align: middle", 'its \\{image\\} directive cannot use align "middle", which must be "left", "center" or "right"\\.\\n$'],
      ["width: 50%", "width: half", 'its \\{figure\\} directive cannot use width "half", which must be a number, alone or with a unit of CSS, ' +
        'such as "50%", "300px" or "300"\\.\\n$'],
      ["align: center\n---", "align: center", "the options of its \\{figure\\} directive lack their closing ---\\.\\n$"],
      ["align: center\n---", "align:\n  - center\n---", 'its \\{figure\\} directive cannot use align \\["center"\\], which must be a text on the line of the option\\.\\n$'],
      ["{math}\n\\frac{1}{2}", "{math} x\n\\frac{1}{2}", 'its \\{math\\} directive has "x" after its name, but its formula stands on the lines below it\\.\\n$'],
      ["{math}\n\\frac{1}{2}\n", "{math}\n", "its \\{math\\} directive has no formula\\.\\n$"],
      // A formula without dollar signs is refused without the advice on dollar signs.
      ["\\frac{3}{4}", "\\frac{3", "its formula :::\\{math\\} \\\\frac\\{3 ::: is not valid LaTeX\\.\\n.+\\n$"],
      ["{math}`a*b*c`", "{math}`\\frac{`", "its formula \\{math\\}`\\\\frac\\{` is not valid LaTeX\\.\\n.+\\n$"],
      ["{grid} 1 1 2 3", "{grid} 1 1 2 3 4", 'its \\{grid\\} directive cannot use the columns "1 1 2 3 4", which must be up to four whole numbers ' +
        'from 1 to 12, such as "1 1 2 3"\\.\\n$'],
      [":link: https", ":linc: https", 'its \\{grid-item-card\\} directive has the option "linc", which Blyss does not know\\.\\n' +
        `A \\{grid-item-card\\} directive can have "header", "footer", "url", "link" and "link-type"${options}`],
      [":link-type: url", ":link-type: ref", 'its \\{card\\} directive cannot use link-type "ref", which must be "url", as Blyss takes ' +
        'link for the URL of the target, such as "/en/about/"\\.\\n$'],
      ["{grid-item-card} Github[^card] [docs](/docs/)", "{grid-item-card}", "its \\{grid-item-card\\} directive has a URL but no title, " +
        "which is the text of its link: write the title after \\{grid-item-card\\}\\.\\n$"]
    ]) {
      assert.ok(source.includes(search), search);
      await writeFile(join(site, file), source.replace(search, replacement));
      try {
        const result = run(["build"], site);
        assert.equal(result.status, 1, replacement);
        assert.match(result.stderr, new RegExp(`^Cannot build ${file.replaceAll("\\", "\\\\")}: ${message}`));
        assert.ok((await stat(join(site, "public", "en", "pages", "directives", "index.html"))).isFile());
      } finally {
        await writeFile(join(site, file), source);
      }
    }
  });
});

describe("invalid content", () => {
  let site;
  before(async () => {
    site = join(sandbox, "invalid");
    await createSite(site);
    assert.equal(run(["build"], site).status, 0);
  });

  const page = join("_content", "en", "pages", "about", "index.md");
  const about = join("_content", "en", "pages", "about.md");
  const post = join("_content", "en", "posts", "symbols.md");
  const hero = join("_content", "en", "hero.md");
  const heroCards = join("_content", "en", "heroCards.md");
  const overlayCards = join("_content", "en", "overlayCards.md");
  const overlayTexts = join("_content", "en", "overlayTexts.md");
  const fragment = join("_content", "en", "my-hero.md");
  const notice = join("_content", "en", "notice.md");
  const text = join("_content", "en", "components", "componentSlyderHero.md");
  const variant = join("_content", "en", "components", "componentSliderHero.md");
  const french = join("_content", "fr", "pages", "index.md");
  const loose = join("_content", "index.md");
  // A doc where a book lay before books/.
  const section = join("_content", "en", "book", "intro.md");
  const doc = join("_content", "en", "books", firstBook, "guides", "setup.md");
  const sectionIndex = join("_content", "en", "books", firstBook, "guides", "index.md");
  const order = join("_content", "en", "books", firstBook, "order.md");
  const loneDoc = join("_content", "en", "books", "intro.md");
  const misnamed = join("_content", "en", "books", "My guide", "index.md");
  const open = join("_content", "en", "posts", "open.md");
  const escape = join("_content", "en", "posts", "escape.md");
  const twin = join("_content", "en", "pages", "twin.md");
  const dated = join("_content", "en", "posts", "dated.md");
  const modified = join("_content", "en", "books", firstBook, "modified.md");
  const english = join("_content", "en", sep);
  const notADate = "Write a date as 2026-11-10, or with its time as 2026-11-10T09:30:00+01:00.\n";
  const cases = [
    ["a page with the URL of another page", page, "---\ntitle: About\n---\n",
      `Cannot build /en/pages/about/: ${about} and ${page} have the same URL.\nRename ${about} or give it a different slug.\n`],
    ["a page with the translationKey of another page of its language", twin, "---\ntitle: Twin\ntranslationKey: about\n---\n",
      `Cannot build ${twin}: ${about} has the same translationKey "about" in the same language.\n` +
      "Give the page a translationKey of its own: only its translations in the other languages share it.\n"],
    ["a post whose front matter lacks its closing ---", open, "---\ntitle: Open\n\nText.\n",
      `Cannot build ${open}: its front matter lacks its closing ---.\n`],
    ["a post whose description is a text of several lines, as YAML allows", open, "---\ntitle: Folded\ndescription: >-\n  A text\n  of two lines.\n---\n",
      `Cannot build ${open}: line 3 of its front matter sets description to ">-", which starts a text of several lines in YAML, ` +
      'but a field is a single line.\nWrite the text on the line of the field, or ">-" in quotes if it is the text itself.\n'],
    ["a post whose title is a group of fields", open, "---\ntitle:\n  en: Title\n---\n",
      `Cannot build ${open}: its title holds a list or a group of fields, but it is a text.\nWrite the text on the line of the field.\n`],
    ["a post with a tag that is a field", open, "---\ntitle: Tags\ntags:\n  - Blyss: an introduction\n---\n",
      `Cannot build ${open}: each of its tags is a text, but one of them is a field or a list.\n` +
      'Put a tag with a colon in quotes, as in - "Blyss: an introduction".\n'],
    ["a post with an author that is a field", open, "---\ntitle: Author\nauthors:\n  - Ada: the first programmer\n---\n",
      `Cannot build ${open}: its author has the field "Ada", which Blyss does not know.\nAn author can have "id", "name", "by", "orcid", "url", ` +
      '"github" and "affiliations"; put a name with a colon in quotes, as in - "Ada: the first programmer".\n'],
    ["an author with a mistyped ORCID", open, "---\ntitle: Author\nauthor:\n  name: Ada\n  orcid: 0000-0002-1825-0098\n---\n",
      `Cannot build ${open}: its author "Ada" has the orcid "0000-0002-1825-0098", which must be an ORCID such as 0000-0002-1825-0097, ` +
      "whose last character checks the others.\n"],
    ["an author with the id of nobody", open, "---\ntitle: Author\nauthors:\n  - id: ada\n---\n",
      `Cannot build ${open}: its author "ada" has no name, and no other author has that id.\n` +
      'Give it a "name", or describe it in site.authors of blyss.config.js.\n'],
    ["an author whose id is known, with a further field but no name", open,
      "---\ntitle: Author\nauthors:\n  - id: ada\n    name: Ada\n  - id: ada\n    github: ada\n---\n",
      `Cannot build ${open}: its author "ada" has further fields but no name.\n` +
      'Leave only the id, to use what describes it elsewhere, or give it a "name" too.\n'],
    ["an author whose fields stand in braces", open, "---\ntitle: Author\nauthor: {name: Ada}\n---\n",
      `Cannot build ${open}: its author "{name: Ada}" looks like a group of fields in braces.\n` +
      'Write each field on a line of its own, as in "- name: Ada Lovelace".\n'],
    ["two affiliations with one id", open, "---\ntitle: Author\naffiliations:\n  - id: a\n    name: One\n  - id: a\n    name: Two\n---\n",
      `Cannot build ${open}: it describes two affiliations with the id "a".\nGive each an id of its own.\n`],
    ["a post with an unknown licence", open, "---\ntitle: Licence\nlicense: Mine\n---\n",
      `Cannot build ${open}: its license "Mine" must be the URL of a licence or an identifier of Creative Commons, such as "CC-BY-4.0", ` +
      '"CC-BY-SA-4.0" or "CC0-1.0".\n'],
    ["a post whose thumbnail is missing", open, "---\ntitle: Image\nthumbnail: /assets/none.jpg\n---\n",
      `Cannot build ${open}: its thumbnail "/assets/none.jpg" must be the path of a file: there is no ${join("static", "assets", "none.jpg")} ` +
      `and no ${join("assets", "none.jpg")}.\n`],
    ["a post whose author names nobody", open, "---\ntitle: Author\nauthor: [ ]\n---\n",
      `Cannot build ${open}: its authors name nobody.\nWrite a name, as in "authors: Ada Lovelace", or remove the field.\n`],
    ["a post with both names of its authors", open, "---\ntitle: Author\nauthor: Ada\nauthors: [Grace]\n---\n",
      `Cannot build ${open}: it names its authors twice, in authors and in author.\nName them all in authors, and remove author.\n`],
    ["a post whose tags are a text with commas", open, "---\ntitle: Tags\ntags: Blyss, Markdown\n---\n",
      `Cannot build ${open}: its tags are "Blyss, Markdown", which is no list.\nPut them in square brackets without quotes around these, as in tags: [Blyss, Markdown].\n`],
    ["a post whose tags are a text with brackets", open, "---\ntitle: Tags\ntags: \"[Blyss, Markdown]\"\n---\n",
      `Cannot build ${open}: its tags are "[Blyss, Markdown]", which is no list.\nPut them in square brackets without quotes around these, as in tags: [Blyss, Markdown].\n`],
    ["a post whose slug leads out of the output directory", escape, "---\ntitle: Escape\nslug: ../../../../escape\n---\n",
      `Cannot build ${escape}: "../../../../escape" cannot be a part of its URL.\nA slug and the names of a file and of its ` +
      'directories contain no "/", "\\", "?" or "#" and are neither "." nor "..": set slug to a name such as "my-page".\n'],
    ["a tag without a Latin letter or digit", post, '---\ntitle: Symbols\ntags: [Blyss, "#"]\n---\n',
      `Cannot build ${post}: the tag "#" needs a Latin letter or digit for its URL.\n`],
    ["a post whose date is written in another way", dated, "---\ntitle: Dated\ndate: 10.11.2026\n---\n",
      `Cannot build ${dated}: its date "10.11.2026" is not a date.\n${notADate}`],
    ["a doc whose dateModified names a day that its month lacks", modified, "---\ntitle: Modified\ndateModified: 2026-02-30\n---\n",
      `Cannot build ${modified}: its dateModified "2026-02-30" is not a date.\n${notADate}`],
    ["a hero whose title is a list", hero, "---\ntitle:\n  - Why\n---\n\nText.\n",
      `Cannot build ${hero}: its title holds a list or a group of fields, but it is a text.\nWrite the text on the line of the field.\n`],
    ["the cards of the hero in a file of their own", heroCards, "---\ntitle: Why\n---\n\n#### Card\n\nText.\n",
      `Cannot build ${heroCards}: the hero shows only hero.md beside it, which holds its cards now.\n` +
      "Move the cards into hero.md: the title as a ### heading, then a {grid} with a {card} for each #### heading. Then delete this file.\n"],
    ["the cards of the overlay in a file of their own", overlayCards, "#### Card\n\nText.\n",
      `Cannot build ${overlayCards}: the overlay shows only overlay.md beside it, which holds its cards now.\n` +
      "Move the cards into overlay.md: the title as a ### heading, then a {grid} with a {card} for each #### heading. Then delete this file.\n"],
    ["the cards of the overlay in a file with their former name", overlayTexts, "---\ntitle: Cards\n---\n\n#### Card\n\nText.\n",
      `Cannot build ${overlayTexts}: the overlay shows only overlay.md beside it, which holds its cards now.\n` +
      "Move the cards into overlay.md: the title as a ### heading, then a {grid} with a {card} for each #### heading. Then delete this file.\n"],
    ["a fragment that shows a former variant of a component", notice, "---\ntitle: Notice\n---\n\n{{componentSliderHero}}\n",
      `Cannot build ${notice}: componentSliderHero was a variant of componentSlider, and components have no variants any more.\n` +
      "Write componentSlider instead: a block gives it a text and settings of its own, also in hero.md and overlay.md.\n"],
    ["a post that names a component as before it was a directive", open, "---\ntitle: Old\n---\n\n> - Text\n>\n>   ```{{componentFlower}}\n>   ---\n>   petals: 3\n>   ---\n>   ```\n",
      `Cannot build ${open}: it shows componentFlower with {{componentFlower}}, but a component is a directive now, as in MyST.\nWrite \`\`\`{componentFlower} instead.\n`],
    ["a component as before whose text holds a fence", open, "---\ntitle: Old\n---\n\n````{{componentLiveDemo}}\n### One\n\n```markdown\nText\n```\n````\n",
      `Cannot build ${open}: it shows componentLiveDemo with {{componentLiveDemo}}, but a component is a directive now, as in MyST.\nWrite \`\`\`\`{componentLiveDemo} instead.\n`],
    ["a component as before between tildes", open, "---\ntitle: Old\n---\n\n~~~{{componentLiveDemo}}\n### One\n\n```markdown\nText\n```\n~~~\n",
      `Cannot build ${open}: it shows componentLiveDemo with {{componentLiveDemo}}, but a component is a directive now, as in MyST.\nWrite \`\`\`\`{componentLiveDemo} instead, and \`\`\`\` at its end.\n`],
    ["a footnote that names the newest posts as before", open, "---\ntitle: Old\n---\n\nText.[^n]\n\n[^n]: {{recentPosts}}\n",
      `Cannot build ${open}: it shows recentPosts with {{recentPosts}}, but a component is a directive now, as in MyST.\n` +
      "Write ```{recentPosts} instead, and ``` on the line below it.\n"],
    ["a component with an argument", open, "---\ntitle: Argument\n---\n\n:::{componentFlower} A flower\n:::\n",
      `Cannot build ${open}: its {componentFlower} directive has "A flower" after its name, which shows nowhere.\n` +
      "Write it below its name: as a setting, such as :title: A flower, or as the text of the component.\n"],
    ["the newest posts with a text", open, "---\ntitle: Posts\n---\n\n:::{recentPosts}\nText.\n:::\n",
      `Cannot build ${open}: its {recentPosts} directive has options or a text, but it lists the newest posts by itself.\nLeave it empty.\n`],
    ["a diagram in a card that is a link", open, "---\ntitle: Card\n---\n\n:::{card} Card\n:link: /en/\n\n- Text\n\n  ```mermaid\n  graph TD\n  ```\n:::\n",
      `Cannot build ${open}: its card with a URL holds componentMermaid, but such a card is a link as a whole, which covers what it holds.\n` +
      "Remove the URL, or move the component out of the card.\n"],
    ["a fragment that gives a component a setting that it refuses", notice, "---\ntitle: Notice\n---\n\n```{componentFlower}\n---\npetals: 2\n---\n```\n",
      `Cannot build ${notice}: its {componentFlower} block cannot use petals 2, which must be a whole number from 3 to 24.\n`],
    ["a fragment whose name templates cannot use", fragment, "---\ntitle: Mine\n---\n",
      `Cannot build ${fragment}: templates use its name in placeholders, so it must start with a Latin letter and contain ` +
      "only Latin letters and digits, such as footer.md.\n"],
    ["a text for a component that does not exist", text, "---\ntitle: Slider\n---\n",
      `Cannot build ${text}: there is no component "componentSlyderHero" in components/.\n`],
    ["the text of a former variant of a component", variant, "---\ntitle: Old slider\n---\n",
      `Cannot build ${variant}: componentSliderHero was a variant of componentSlider, and components have no variants any more.\nWrite componentSlider instead: a block gives it a text and settings of its own, also in hero.md and overlay.md.\n`],
    ["content in the directory of a language that site.languages lacks", french, "---\ntitle: Accueil\n---\n",
      `Cannot build ${french}: there is no language "fr" in site.languages.\nAdd the language to site.languages, or move the file ` +
      `to the directory of one of its languages, such as ${english}.\n`],
    ["content outside the directories of the languages", loose, "---\ntitle: Home\n---\n",
      `Cannot build ${loose}: content lies in the directory of its language, such as ${english}.\n`],
    ["content outside the sections of a language", section, "---\ntitle: Intro\n---\n",
      `Cannot build ${section}: there is no content section "book".\nMove the file into ${join(english, "pages", sep)}, ` +
      `${join(english, "posts", sep)} or the directory of a book in ${join(english, "books", sep)}, or move ` +
      `${join(english, "book", sep)} into ${join(english, "books", sep)} to make it a book.\n`],
    ["content in a section whose name no book can have", join("_content", "en", "Docs", "intro.md"), "---\ntitle: Intro\n---\n",
      `Cannot build ${join("_content", "en", "Docs", "intro.md")}: there is no content section "Docs".\nMove the file into ` +
      `${join(english, "pages", sep)}, ${join(english, "posts", sep)} or the directory of a book in ${join(english, "books", sep)}.\n`],
    // A draft, which this build leaves out, makes a book as well, so it has to lie where a doc of a book can.
    ["a draft outside the directories of the books", loneDoc, "---\ntitle: Intro\ndraft: true\n---\n",
      `Cannot build ${loneDoc}: a doc lies in the directory of its book.\nMove the file into a directory of ` +
      `${join(english, "books", sep)}, such as ${join(english, "books", "guide", sep)}, which names its book.\n`],
    ["a draft in a book whose name no URL can have", misnamed, "---\ntitle: Guide\ndraft: true\n---\n",
      `Cannot build ${misnamed}: "My guide" cannot be the name of a book.\nRename ${join(english, "books", "My guide", sep)}: ` +
      'the name of a book consists of lower-case Latin letters, digits and hyphens, such as "guide", since URLs use it as a directory.\n'],
    ["a doc in a directory without index.md", doc, "---\ntitle: Setup\n---\n",
      `Cannot build ${doc}: there is no ${sectionIndex}, the start page of its section.\n` +
      `Add ${sectionIndex}: its title names the section in the navigation.\n`],
    ["a doc whose order is not a number", order, "---\ntitle: Order\norder: first\n---\n",
      `Cannot build ${order}: its order "first" is not a number.\nSet order to a number, such as 1 or 2.5, or remove it.\n`]
  ];
  for (const [name, file, source, message] of cases) {
    test(`rejects ${name} and keeps the previous output`, async () => {
      const original = await readFile(join(site, file), "utf8").catch(() => null);
      const created = await mkdir(dirname(join(site, file)), { recursive: true });
      await writeFile(join(site, file), source);
      try {
        const result = run(["build"], site);
        assert.equal(result.status, 1);
        assert.equal(result.stderr, message);
        assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
      } finally {
        if (original === null) await rm(join(site, file));
        else await writeFile(join(site, file), original);
        if (created) await rm(created, { recursive: true });
      }
    });
  }
});

describe("invalid configuration", () => {
  let site;
  let config;
  before(async () => {
    site = join(sandbox, "unsafe", "site");
    await createSite(site);
    assert.equal(run(["build"], site).status, 0);
    config = await readFile(join(site, "blyss.config.js"), "utf8");
  });

  async function withConfig(search, replacement, check) {
    assert.ok(config.includes(search), search);
    await writeFile(join(site, "blyss.config.js"), config.replace(search, replacement));
    try {
      await check();
    } finally {
      await writeFile(join(site, "blyss.config.js"), config);
    }
  }

  // Each value would delete the website or one of its sources if Blyss accepted it.
  for (const [value, requirement] of [[".", "a subdirectory of SITE"], ["..", "a subdirectory of SITE"],
    ["_content", "separate from directories.content"], ["static/assets", "separate from directories.static"],
    ["dist/.Blyss.Deleting", "named other than .blyss.deleting, to which a build moves the previous output"]]) {
    test(`refuses directories.public "${value}" without deleting anything`, async () => {
      const files = await listFiles(join(sandbox, "unsafe"));
      const message = `Cannot use directories.public "${value}": every build deletes it, so it must be ` +
        `${requirement.replace("SITE", site)}.\nUse a dedicated directory such as "public".\n`;
      await withConfig('public: "public"', `public: "${value}"`, async () => {
        for (const command of ["build", "serve"]) {
          const env = { ...process.env, PORT: String(await freePort()) };
          const result = spawnSync(process.execPath, [cli, command], { cwd: site, encoding: "utf8", env, timeout: 10_000 });
          assert.equal(result.status, 1, command);
          assert.equal(result.stderr, message, command);
        }
      });
      assert.deepEqual(await listFiles(join(sandbox, "unsafe")), files);
    });
  }

  test("refuses a source in the directory to which a build moves the previous output, without deleting anything", async () => {
    const files = await listFiles(join(sandbox, "unsafe"));
    for (const value of [".blyss.deleting", ".BLYSS.DELETING/assets"]) {
      await withConfig('static: "static"', `static: "${value}"`, async () => {
        const result = run(["build"], site);
        assert.equal(result.status, 1);
        assert.equal(result.stderr, `Cannot use directories.static "${value}": every build deletes .blyss.deleting, beside ` +
          "directories.public, so it must be outside it.\nUse another directory.\n");
      });
    }
    assert.deepEqual(await listFiles(join(sandbox, "unsafe")), files);
  });

  test("orders the tags of a text as its author, by their frequency or by the alphabet, and only in the output", async () => {
    const files = ["en", "de"].flatMap(language => ["tagged-a", "tagged-b"].map(name => join(site, "_content", language, "posts", `${name}.md`)));
    const orderOf = async (pattern, ...path) => [...(await readFile(join(site, "public", ...path), "utf8")).matchAll(pattern)].map(([, tag]) => tag);
    try {
      for (const file of files) {
        const tags = file.endsWith("a.md") ? "[rare z, räre a, often]" : "[often]";
        await writeFile(file, `---\ntitle: ${file.endsWith("a.md") ? "Tagged" : "Other"}\ndate: 2027-01-01\ntags: ${tags}\n---\n\nText.\n`);
      }
      // The starter is free to set any order.
      const setting = /^ {2}tags: \{.*\},$/m.exec(config)?.[0];
      assert.ok(setting, "blyss.config.js of the starter sets tags.order");
      const withTags = (value, check) => withConfig(setting, `  tags: ${value},`, check);
      // The alphabet of a language puts ä beside a, not behind z.
      const written = ["rare z", "räre a", "often"];
      for (const [order, expected] of [['"frequency"', ["often", "rare z", "räre a"]], ['"alphabetical"', ["often", "räre a", "rare z"]],
        ['"author"', written], ["undefined", written]]) {
        await withTags(`{ order: ${order} }`, async () => {
          const result = run(["build"], site);
          assert.equal(result.status, 0, result.stderr);
          for (const language of ["en", "de"]) {
            const page = [language, "posts", "tagged-a"];
            assert.deepEqual(await orderOf(/rel="tag">([^<]*)</g, ...page, "index.html"), expected, `${language} ${order}`);
            assert.deepEqual(await orderOf(/"@type": "DefinedTerm",\s+"@id": "[^"]*",\s+"name": "([^"]*)"/g, ...page, "index.html"), expected);
            assert.deepEqual(await orderOf(/^ {2}- "((?:r[aä]re|often)[^"]*)"$/gm, ...page, "index.md"), expected);
            // The card of the text on the page of a tag that only it has.
            assert.deepEqual(await orderOf(/rel="tag">([^<]*)</g, language, "tags", "rare-a", "index.html"), expected);
          }
        });
      }
      for (const [value, message] of [
        ['{ order: "weight" }', 'tags.order "weight": it must be "author", "frequency" or "alphabetical"'],
        ["{ order: null }", 'tags.order null: it must be "author", "frequency" or "alphabetical"'],
        ['"frequency"', 'tags "frequency": it must be an object such as { order: "frequency" }']
      ]) {
        await withTags(value, async () => {
          const result = run(["build"], site);
          assert.equal(result.status, 1, value);
          assert.equal(result.stderr, `Cannot use ${message}.\n`);
        });
      }
    } finally {
      for (const file of files) await rm(file, { force: true });
    }
  });

  test("refuses a pagination.pageSize that is not a whole number greater than 0", async () => {
    for (const value of ["0", '"10"']) {
      await withConfig("pageSize: 10", `pageSize: ${value}`, async () => {
        const result = run(["build"], site);
        assert.equal(result.status, 1, value);
        assert.equal(result.stderr, `Cannot use pagination.pageSize ${value}: it must be a whole number greater than 0.\n`);
        assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
      });
    }
  });

  test("names a missing name, URL, publisher or directory of the website instead of a stack trace", async () => {
    for (const [search, replacement, message] of [
      ['name: "My Website", // CHANGE BEFORE PRODUCTION', "", 'site.name undefined: it must be the name of the website, such as "My Website"'],
      ['baseUrl: "https://example.com"', 'baseUrl: "example.com"', 'site.baseUrl "example.com": it must be the URL of the website, such as "https://example.com"'],
      ["publisher: {", "publishers: {", "site.publisher undefined: it must be an object such as " +
        '{ type: "Organization", name: "Example Publisher", url: "https://example.com" }'],
      ['content: "_content",', "", 'directories.content undefined: it must be the name of a directory, such as "_content"']
    ]) {
      await withConfig(search, replacement, async () => {
        const result = run(["build"], site);
        assert.equal(result.status, 1, replacement);
        assert.equal(result.stderr, `Cannot use ${message}.\n`);
        assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
      });
    }
  });

  test("refuses language settings that the pages cannot use, in build and serve", { timeout: 30_000 }, async () => {
    for (const [search, replacement, message] of [
      ['defaultLanguage: "en"', 'defaultLanguage: "fr"', 'site.defaultLanguage "fr": it must be "en" or "de"'],
      ["languageSwitcher: true", 'languageSwitcher: "no"', 'site.languageSwitcher "no": it must be true or false'],
      ["      de: {", "      DE: {", "site.languages.DE: URLs use its key as a directory, so it must contain only lower-case Latin " +
        'letters, digits and hyphens, such as "en" or "pt-br"'],
      ['label: "Deutsch"', 'label: " "', 'site.languages.de.label " ": it must be the name of the language, such as "Deutsch"'],
      ['locale: "en"', 'locale: "en_GB"', 'site.languages.en.locale "en_GB": it must be a language tag, such as "en" or "en-GB"'],
      ['search: "Suchen",', "", 'site.languages.de.labels: every language needs the same labels, but it lacks "search"']
    ]) {
      await withConfig(search, replacement, async () => {
        for (const command of ["build", "serve"]) {
          const env = { ...process.env, PORT: String(await freePort()) };
          const result = spawnSync(process.execPath, [cli, command], { cwd: site, encoding: "utf8", env, timeout: 10_000 });
          assert.equal(result.status, 1, `${command} with ${replacement}`);
          assert.equal(result.stderr, `Cannot use ${message}.\n`);
        }
        assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
      });
    }
  });

  test("refuses books that are not a list of distinct names of books", async () => {
    for (const [replacement, message] of [
      ['books: "guide",', 'books "guide": it must be a list of the names of the books, such as ["blyss", "guide"]'],
      ['books: ["guide", "My guide"],', 'books[1] "My guide": it must be a name of lower-case Latin letters, digits and hyphens, ' +
        'such as "guide", since URLs use it as a directory'],
      ['books: ["guide", "tags", "guide"],', 'books[2] "guide": books names each book once']
    ]) {
      await withConfig(booksSetting, replacement, async () => {
        const result = run(["build"], site);
        assert.equal(result.status, 1, replacement);
        assert.equal(result.stderr, `Cannot use ${message}.\n`);
        assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
      });
    }
  });

  test("refuses a main navigation that is not a list of links to pages or other websites, with labels of site.languages", async () => {
    const block = config.slice(config.indexOf("  mainNavigation: ["), config.indexOf("\n  ],\n", config.indexOf("  mainNavigation: [")) + 6);
    const either = 'it must be a link with either a translationKey or an href, such as { translationKey: "about", label: "about" }';
    const label = 'it must be the name of a label of site.languages, such as "home" or "posts"';
    const unknown = (index, key) => `mainNavigation[${index}].translationKey "${key}": no page has it.\n` +
      'Correct it or remove the link, or give this translationKey to a page; "blyss:posts" is the key of the archive, "blyss:tags" ' +
      'that of the tags, "blyss:tags/" followed by the slug of a tag that of its page, and "blyss:books" that of the menu of the books';
    for (const [links, message] of [
      ['"home"', 'mainNavigation "home": it must be a list of links, such as [{ translationKey: "home", label: "home" }]'],
      ['["home"]', `mainNavigation[0] "home": ${either}`],
      ['[{ label: "home" }]', `mainNavigation[0] {"label":"home"}: ${either}`],
      ['[{ translationKey: "home", href: "https://example.com" }]', `mainNavigation[0] {"translationKey":"home","href":"https://example.com"}: ${either}`],
      ['[{ translationKey: "home", text: "Home" }]', 'mainNavigation[0]: a link has no "text", only "translationKey", "href", "label" and "icon"'],
      // A browser reads /\ as //, the start of another website.
      ...['"assets/github.svg"', '"//example.com/github.svg"', '"/\\\\example.com/github.svg"', '"/assets/my icon.svg"', "true"].map(icon =>
        [`[{ translationKey: "home", icon: ${icon} }]`, `mainNavigation[0].icon ${icon}: it must be the path of an image of the website, such as "/assets/img/github.svg"`]),
      ['[{ translationKey: "home" }, { translationKey: "my page" }]', 'mainNavigation[1].translationKey "my page": ' +
        'it must be the translationKey of a page, a post, a doc or a list, such as "about" or "blyss:posts", or "blyss:books"'],
      ['[{ href: "mailto:me@example.com", label: "home" }]', 'mainNavigation[0].href "mailto:me@example.com": ' +
        'it must be the URL of another website, such as "https://github.com"'],
      ['[{ href: "https://example.com" }]', `mainNavigation[0].label undefined: ${label}, for the text of the link`],
      ['[{ translationKey: "home", label: "Home" }]', `mainNavigation[0].label "Home": ${label}`],
      ['[{ translationKey: "home" }, { translationKey: "abuot", label: "about" }]', unknown(1, "abuot")],
      // Only the archive and the page of a tag have further pages, from the second one on.
      ...["blyss:tags/nope/page/2", "blyss:tags/page/2", "blyss:posts/page/1", "blyss:posts/page/02", "home/page/2"]
        .map(key => [`[{ translationKey: "${key}" }]`, unknown(0, key)])
    ]) {
      await withConfig(block, `  mainNavigation: ${links},\n`, async () => {
        const result = run(["build"], site);
        assert.equal(result.status, 1, links);
        assert.equal(result.stderr, `Cannot use ${message}.\n`);
        assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
      });
    }
  });

  test("refuses a layout or component setting that the templates cannot use", async () => {
    const length = 'it must be a CSS length in px, rem, vw, vh, vmin or vmax, such as';
    for (const [search, replacement, message] of [
      ['margin: "2vmin"', 'margin: "2em"', `layout.margin "2em": ${length} "2vmin"`],
      ['margin: "2vmin"', 'margin: "2vmin; color: red"', `layout.margin "2vmin; color: red": ${length} "2vmin"`],
      ['paddingHero: "1rem"', 'paddingHero: "5%"', `layout.paddingHero "5%": ${length} "2vmin"`],
      ['alignHome: "center"', 'alignHome: "centerLeft"', 'layout.alignHome "centerLeft": it must be "center" or "left"'],
      ['paddingOverlay: "1rem"', 'paddingOverlay: "1em"', `layout.paddingOverlay "1em": ${length} "2vmin"`],
      ['alignOverlay: "centerExtra"', 'alignOverlay: "centerLeft"',
        'layout.alignOverlay "centerLeft": it must be "centerExtra", "left" or "center"'],
      ["  overlay: {\n", "  hero: [],\n  overlay: {\n", "hero []: it must be an object of settings"],
      ["  overlay: {\n", "  hero: { cards: true },\n  overlay: {\n", `hero.cards: the hero shows the cards of ${join("_content", "<language>", "hero.md")}, ` +
        "which this setting used to switch on and off.\nRemove the setting"],
      ["  overlay: {\n", "  overlay: {\n    texts: false,\n", `overlay.texts: the overlay shows the cards of ${join("_content", "<language>", "overlay.md")}, ` +
        "which this setting used to switch on and off.\nRemove the setting"],
      ["post: true,", "posts: true,",
        'overlay.showOn.posts: there is no kind of page "posts", only "home", "page", "post", "book", "list" and "not-found"'],
      ["home: false,", "home: 0,", "overlay.showOn.home 0: it must be true (on) or false (off)"],
      ["synchroniseHeroOverlay: false", 'synchroniseHeroOverlay: "yes"', 'synchroniseHeroOverlay "yes": it must be true (on) or false (off)'],
      ["componentGallery: {", "componentGalery: {",
        'components.componentGalery: there is no component "componentGalery" in components/'],
      ["start: 1,", "start: 1.5,", "components.componentSlider.start 1.5: it must be a whole number"],
      ["end: 10000", "end: 1", "components.componentSlider.end 1: it must be a whole number greater than start (1)"],
      ["value:  2500,", "value: 10001,", "components.componentSlider.steps[1].value 10001: it must be a whole number from 1 to 10000"],
      ['de: "Ein Viertel"', 'fr: "Quart"', 'components.componentSlider.steps[1].description {"en":"A Quarter","fr":"Quart"}: ' +
        'it must be a text, or an object with a text for the language "de"'],
      ['heightOverall: "8rem"', 'heightOverall: "8em"', `components.componentGallery.heightOverall "8em": ${length} "8rem"`],
      ['heightCenter: "140%"', 'heightCenter: "13rem"', 'components.componentGallery.heightCenter "13rem": ' +
        'it must be a percentage of heightOverall from 100% up, such as "130%"'],
      ['heightExpanded: "70%"', 'heightExpanded: "170%"', 'components.componentGallery.heightExpanded "170%": ' +
        'it must be a percentage of the height of the screen above 0% and up to 100%, such as "70%"'],
      ['animationSpeedScrolling: "400ms"', 'animationSpeedScrolling: "400MS"', 'components.componentGallery.animationSpeedScrolling "400MS": ' +
        'it must be a duration in ms or s, such as "400ms"'],
      ['animationSpeedImgEnlargement: "300ms"', "animationSpeedImgEnlargement: 300", 'components.componentGallery.animationSpeedImgEnlargement 300: ' +
        'it must be a duration in ms or s, such as "400ms"'],
      ['fontSizeText: "80%"', 'fontSizeText: "0%"', 'components.componentGallery.fontSizeText "0%": ' +
        'it must be a percentage of the default text size above 0%, such as "80%"'],
      ["petals: 4", "petals: 2", "components.componentFlower.petals 2: it must be a whole number from 3 to 24"],
      ['colourSystem: "triadic"', 'colourSystem: "tetradic"', 'components.componentFlower.colourSystem "tetradic": it must be "complementary" or "triadic"'],
      ["colourBaseHue: 202", "colourBaseHue: 361", "components.componentFlower.colourBaseHue 361: it must be a hue from 0 to 360, such as 202"],
      ['animationSpeedFalling: "3s"', "animationSpeedFalling: 3", 'components.componentFlower.animationSpeedFalling 3: it must be a duration in ms or s, such as "3s"'],
      ['opacityFallen: "20%"', 'opacityFallen: "0%"', 'components.componentFlower.opacityFallen "0%": it must be a percentage from 1% to 100%, such as "30%"'],
      ['fontSizeText: "60%"', 'fontSizeText: ".6rem"', 'components.componentFlower.fontSizeText ".6rem": ' +
        'it must be a percentage of the default text size above 0%, such as "60%"'],
      ['theme: "neutral"', 'theme: "pink"', 'components.componentMermaid.theme "pink": it must be "default", "neutral", "dark", "forest" or "base"'],
      ["lineWidth: 2", "lineWidth: 0", "components.componentFlowchart.lineWidth 0: it must be a number above 0 and up to 10, such as 2"],
      ['libraryVega: "https://', 'libraryVega: "http://', 'components.componentVegaLite.libraryVega "http://cdn.jsdelivr.net/npm/vega@6.4.0/build/vega.min.js": ' +
        'it must be a URL that starts with https:// or with /, such as "/assets/vega/vega.min.js"']
    ]) {
      await withConfig(search, replacement, async () => {
        const result = run(["build"], site);
        assert.equal(result.status, 1, replacement);
        assert.equal(result.stderr, `Cannot use ${message}.\n`);
        assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
      });
    }
  });

  test("writes the files of the hosts of hosting, which follow the default language and the path of the website", async () => {
    const hosts = 'hosting: ["azureStaticWebApps", "apache", "netlify", "cloudflarePages"]';
    for (const search of ['hosting: ["azureStaticWebApps"]', 'defaultLanguage: "en"', 'baseUrl: "https://example.com", // CHANGE']) {
      assert.ok(config.includes(search), search);
    }
    const files = ["staticwebapp.config.json", ".htaccess", "_redirects"];
    try {
      await writeFile(join(site, "blyss.config.js"), config.replace('hosting: ["azureStaticWebApps"]', hosts)
        .replace('defaultLanguage: "en"', 'defaultLanguage: "de"').replace('baseUrl: "https://example.com", // CHANGE', 'baseUrl: "https://example.com/my%20.docs%245", // CHANGE'));
      const result = run(["build"], site);
      assert.equal(result.status, 0, result.stderr);
      for (const file of files) assert.match(result.stdout, new RegExp(`^Built /${file.replaceAll(".", "\\.")}$`, "m"));
      const [azure, apache, redirects] = await Promise.all(files.map(file => readFile(join(site, "public", file), "utf8")));
      // Azure Static Web Apps, Netlify and Cloudflare Pages serve public/ at their root, behind a proxy that adds the path;
      // Apache serves it from the directory of the path, which it matches decoded.
      assert.deepEqual(JSON.parse(azure), {
        routes: [{ route: "/", redirect: "/my%20.docs%245/de/", statusCode: 302 }],
        responseOverrides: { 404: { rewrite: "/404.html" } },
        mimeTypes: { ".jsonld": "application/ld+json", ".md": "text/markdown; charset=utf-8", ".txt": "text/plain; charset=utf-8" }
      });
      assert.equal(apache, '# Generated by Blyss from blyss.config.js.\nRedirectMatch 302 "^(/my \\\\.docs\\\\$5)/?$" "$1/de/"\nErrorDocument 404 /my%20.docs%245/404.html\n' +
        '<IfModule mod_mime.c>\n  AddType application/ld+json .jsonld\n  AddType "text/markdown; charset=utf-8" .md\n  AddType "text/plain; charset=utf-8" .txt\n</IfModule>\n');
      assert.equal(redirects, "/ /my%20.docs%245/de/ 302\n");
      // Each target, without the path that the proxy or the directory adds, is a page of the build.
      for (const target of ["/de/", "/404.html"]) {
        assert.ok((await stat(join(site, "public", target, target.endsWith("/") ? "index.html" : ""))).isFile(), target);
      }

      await writeFile(join(site, "blyss.config.js"), config.replace('hosting: ["azureStaticWebApps"]', "hosting: []"));
      assert.equal(run(["build"], site).status, 0);
      for (const file of files) await assert.rejects(stat(join(site, "public", file)), { code: "ENOENT" });
    } finally {
      await writeFile(join(site, "blyss.config.js"), config);
    }
    assert.equal(run(["build"], site).status, 0);
  });

  test("refuses a host that it does not know or names twice, and a file of a host in static/", async () => {
    const hosts = '"azureStaticWebApps", "apache", "netlify" or "cloudflarePages"';
    for (const [replacement, message] of [
      ['hosting: "apache"', `hosting "apache": it must be a list of hosts, such as ["azureStaticWebApps"], each ${hosts}`],
      ['hosting: ["azure"]', `hosting[0] "azure": it must be ${hosts}`],
      ['hosting: ["apache", "apache"]', 'hosting[1] "apache": hosting names each host once']
    ]) {
      await withConfig('hosting: ["azureStaticWebApps"]', replacement, async () => {
        const result = run(["build"], site);
        assert.equal(result.status, 1, replacement);
        assert.equal(result.stderr, `Cannot use ${message}.\n`);
        assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
      });
    }
    const own = join(site, "static", "staticwebapp.config.json");
    await writeFile(own, "{}\n");
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 1);
      assert.equal(result.stderr, `Cannot build with ${join("static", "staticwebapp.config.json")}: hosting makes the build write ` +
        "staticwebapp.config.json from blyss.config.js.\nDelete the file, or remove its host from hosting.\n");
      assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
    } finally {
      await rm(own);
    }
    // A link, even one to nothing, would let the build write where it leads.
    await symlink(join(site, "nowhere.json"), own);
    try {
      const result = run(["build"], site);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /^Cannot build with static[\\/]staticwebapp\.config\.json: /);
      await assert.rejects(stat(join(site, "nowhere.json")), { code: "ENOENT" });
      assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
    } finally {
      await rm(own);
    }
  });
});

describe("a website without a directory or a template", () => {
  let site;
  before(async () => {
    site = join(sandbox, "incomplete");
    await createSite(site);
    assert.equal(run(["build"], site).status, 0);
  });

  test("names a missing template or content directory and keeps the previous output", async () => {
    const content = join("_content", sep);
    for (const [path, message] of [
      [join("templates", "document.html"), `Cannot build without ${join("templates", "document.html")}: a website needs the templates ` +
        "document.html, page.html and post.html.\nCreate the template, or set directories.templates to their directory.\n"],
      ["_content", `Cannot build without ${content}: it holds the content of the website, in a directory for each language such as ` +
        `${join(content, "en", sep)}.\nCreate it, or set directories.content to the directory of the content.\n`]
    ]) {
      await rename(join(site, path), join(site, `${path}.away`));
      try {
        const result = run(["build"], site);
        assert.equal(result.status, 1, path);
        assert.equal(result.stderr, message);
        assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
      } finally {
        await rename(join(site, `${path}.away`), join(site, path));
      }
    }
  });

  test("names a placeholder that a template cannot fill, in the template of a page, of a region and of the document, and keeps the previous output", async () => {
    // A misspelt placeholder, a label, which only document.html and the regions have, a placeholder of another template,
    // and the content of hero.md, which the hero shows and which is no fragment.
    for (const [name, placeholder, unknown] of [["document.html", "{{pageTitle}}", "{{pageTitel}}"], ["page.html", "{{title}}", "{{postsLabel}}"],
      ["overlay.html", "{{content}}", "{{bookToc}}"], ["hero.html", "{{content}}", "{{heroContent}}"]]) {
      const file = join(site, "templates", name);
      const template = await readFile(file, "utf8");
      assert.ok(template.includes(placeholder), placeholder);
      await writeFile(file, template.replace(placeholder, unknown));
      try {
        const result = run(["build"], site);
        assert.equal(result.status, 1, name);
        assert.equal(result.stderr, `Cannot build with ${join("templates", name)}: there is no placeholder ${unknown}.\nCorrect its name or remove it.\n`);
        assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
      } finally {
        await writeFile(file, template);
      }
    }
  });

  test("builds without static/, which leaves no files to copy", async () => {
    await rm(join(site, "static"), { recursive: true });
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
    assert.ok((await stat(join(site, "public", "en", "index.html"))).isFile());
    await assert.rejects(stat(join(site, "public", "assets")), { code: "ENOENT" });
  });
});

describe("a website whose output another program writes into", () => {
  test("builds while another program keeps adding a file to public/", async () => {
    const site = join(sandbox, "written-into");
    await createSite(site);
    assert.equal(run(["build"], site).status, 0);
    // As Finder does with .DS_Store, through the mount of a container, while the build deletes the output.
    const directory = join(site, "public", "en");
    const build = spawn(process.execPath, [cli, "build"], { cwd: site, stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    build.stderr.on("data", chunk => { stderr += chunk; });
    let running = true;
    const exited = once(build, "exit").finally(() => { running = false; });
    while (running) {
      try {
        mkdirSync(directory, { recursive: true });
        writeFileSync(join(directory, ".DS_Store"), "");
      } catch {}
      await new Promise(resolve => setImmediate(resolve));
    }
    const [code] = await exited;
    assert.equal(code, 0, stderr);
    assert.ok((await stat(join(directory, "index.html"))).isFile());
    await assert.rejects(stat(join(site, ".blyss.deleting")), { code: "ENOENT" });
  });
});

describe("the experimental reader myst-parser", () => {
  // The tests that read with myst-parser run only with BLYSS_MARKDOWN=myst, as in the job build-myst, which is not
  // required: a fault of the experimental reader cannot stop a pull request. The others check the setting itself.
  const withMyst = { skip: process.env.BLYSS_MARKDOWN !== "myst" && "reads with myst-parser: run with BLYSS_MARKDOWN=myst" };
  let site;
  let config;
  // Each build names its reader itself, whatever BLYSS_MARKDOWN the tests run with.
  const build = (reader, options = []) => {
    const env = { ...process.env };
    delete env.BLYSS_MARKDOWN;
    if (reader) env.BLYSS_MARKDOWN = reader;
    return spawnSync(process.execPath, [...options, cli, "build"], { cwd: site, encoding: "utf8", env });
  };
  const useSetting = value =>
    writeFile(join(site, "blyss.config.js"), config.replace('markdown: "marked"', `markdown: ${JSON.stringify(value)}`));
  const home = () => readFile(join(site, "public", "en", "index.html"), "utf8");

  before(async () => {
    site = join(sandbox, "myst");
    await createSite(site);
    config = await readFile(join(site, "blyss.config.js"), "utf8");
    assert.equal(config.split('markdown: "marked"').length, 2);
    // marked strikes a word between single ~ through, which myst-parser leaves as it is: so the output tells which read.
    const page = join(site, "_content", "en", "pages", "index.md");
    await writeFile(page, `${await readFile(page, "utf8")}\nReader ~text~\n`);
  });

  test('reads the Markdown with markdown: "myst", unless BLYSS_MARKDOWN names marked', withMyst, async () => {
    await useSetting("myst");
    let result = build();
    assert.equal(result.status, 0, result.stderr);
    assert.ok((await home()).includes("Reader ~text~"));
    result = build("marked");
    assert.equal(result.status, 0, result.stderr);
    assert.ok((await home()).includes("Reader <del>text</del>"));
  });

  test("refuses another reader", async () => {
    await useSetting("pandoc");
    for (const [reader, setting, value] of [[undefined, "markdown", "pandoc"], ["Myst", "BLYSS_MARKDOWN", "Myst"]]) {
      const result = build(reader);
      assert.equal(result.status, 1);
      assert.equal(result.stderr, `Cannot use ${setting} "${value}": it must be "marked", the default, or "myst", which reads with myst-parser.\n`);
    }
  });

  test("keeps the reader of each website when the library prepares several at once", withMyst, async () => {
    const other = join(sandbox, "myst-other");
    await cp(site, other, { recursive: true });
    await useSetting("myst");
    await writeFile(join(other, "blyss.config.js"), config);
    const { prepare } = await import(blyss.name);
    const reader = process.env.BLYSS_MARKDOWN;
    delete process.env.BLYSS_MARKDOWN;
    try {
      const homes = (await Promise.all([site, other].map(directory => prepare(directory)))).map(({ pages }) =>
        pages.find(({ record }) => record.languageKey === "en" && record.sourceFile.endsWith(join("pages", "index.md"))).html);
      assert.ok(homes[0].includes("Reader ~text~"));
      assert.ok(homes[1].includes("Reader <del>text</del>"));
    } finally {
      if (reader !== undefined) process.env.BLYSS_MARKDOWN = reader;
    }
  });

  test("reads Markdown that MyST reads otherwise as marked does", withMyst, async () => {
    const { readWith, renderDocument, renderMarkdown } = await import("../src/build/markdown.js");
    const { readMyst } = await import("../src/build/myst.js");
    const { languages: { en: { labels } } } = languagesOf(starterConfig);
    const myst = { ...labels };
    readWith(readMyst, { en: { labels: myst } });
    for (const markdown of [
      "> [!NOTE]\n> Callout\ncontinued\n\n- > [!TIP]\n  > Callout\n  continued\n",
      "(größe)=\n## Größe\n\n[](#größe) [Ä](https://example.org/ä?a=1&b=2)\n",
      "~~~{note}\nCode\n~~~\n",
      "[Link][defined]\n\n```{note}\n[defined]: https://example.org\n```\n",
      "- \\*literal\n",
      "&amp;copy; [Link](/a?b=1&amp;copy=2 \"&amp;copy;\") ![&amp;copy; `&amp;`](/image.png)\n",
      "Q&A; &copy; &#169; [Link](/a?b&c; \"&foo;\") [Link](/a\\&copy;) ![AT&T;](/image.png)\n",
      "<https://example.org/?a&amp;b> https://example.org/?a&amp;b www.example.org/?a&b\n",
      "Text $$x$$2 and $x$2\n",
      "{abbr}`A & B (C)` {kbd}`https://example.org <b>` {sub}`https://example.org/?a&b *c* \\* &copy;` {sc}` d `\n",
      "{sub}``a ` b`` and `c` {sub}``{sup}`d` `e` `` **{u}`f**g`** {sub}`*h` i*\n",
      "(defined)=\n## H{sub}`2`O\n\n[a {sub}``{ref}`defined` [^1] https://example.org``](/b) {sup}``{ref}`defined`[^1]``\n\n[^1]: Note {del}`x`\n",
      "- {kbd}`a`\n- b {sub}`c`\n\n| {sup}`d` |\n| - |\n| {u}`e` |\n\n![*H{sub}`2 *f*`O* {kbd}`<a>` {abbr}`A (B)`](/image.png)\n",
      ":::{figure}\n![CO{sub}`2` *b* {kbd}`<c>` `a & b`](/a.png)\n![d](/b.png)\n:::\n",
      "Text $$a\\ $$ and $$ a $$\n",
      "A <script>if (a && b) x(\"&#38; &copy;\");</script> \"b\" & <kbd>*a \"b\"* & c</kbd> \"d\" &#169;\n",
      "![\\&copy; \\*](/image.png)\n",
      "- > > [!NOTE]\n  > > Callout\n",
      "(defined)=\n## Heading\n\n[See {ref}`missing`](/a) [See {ref}`defined`](/b)\n",
      "(defined)=\n## Heading\n\n<a href=\"/a\">{ref}`missing` {ref}`defined`</a> {ref}`defined`\n",
      "[{ ref }`missing` {other}`a  b`](/a) { math }`x` ![{ ref }`a<b` {math}`x`](/image.png)\n",
      "(defined)=\n## Heading\n\n<div><a href=\"/a\">\n\nText</a>, see {ref}`defined`.[^1]\n\n</div>\n\n[^1]: Note\n",
      "> $$\n> x\n> $$ (formula)\n\n- > $$\n  > x\n  > $$\n\n>\t$$x$$\n",
      "$$x$$ and $$y$$\n\n$$x$$ and\n$$y$$\n",
      "Text\n$$\nx\n$$\ntext\n",
      "Text\n:::{note}\n---\nclass: tip\n---\nText\n:::\n\nHeading\n---\n",
      "![A long\ndescription\\\nof an image](/image.png)\n",
      "&#38;copy; ![&#38;amp;](/image.png) <https://example.org/%C3%A4>\n",
      "![Drawing](data:image/svg+xml;base64,PHN2Zz4=)\n"
    ]) {
      assert.equal(renderDocument(markdown, "test.md", myst), renderDocument(markdown, "test.md", { ...labels }), markdown);
    }
    // In a component's text, a line such as (label)= is words of its paragraph.
    const words = "Text\n(label)=\ntext\n";
    assert.equal(renderMarkdown(words, "test.md", myst), renderMarkdown(words, "test.md", { ...labels }));
  });

  test("tells how to install the packages of myst-parser if a website lacks them", async () => {
    await useSetting("myst");
    // Not those of the other optional packages, such as esbuild.
    const needed = ["markdown-it-dollarmath", "myst-parser"];
    const packages = needed.map(name => `${name}@${blyss.peerDependencies[name]}`).join(" ");
    for (const name of needed) {
      // Node.js cannot find the package, as in a website that has not installed it.
      const hide = `import { registerHooks } from "node:module";
registerHooks({ resolve(specifier, context, next) {
  if (specifier === ${JSON.stringify(name)}) {
    throw Object.assign(new Error(\`Cannot find package '\${specifier}' imported from \${context.parentURL}\`), { code: "ERR_MODULE_NOT_FOUND" });
  }
  return next(specifier, context);
} });`;
      const result = build(undefined, ["--import", `data:text/javascript,${encodeURIComponent(hide)}`]);
      assert.equal(result.status, 1, name);
      assert.equal(result.stderr, `Cannot read Markdown with myst-parser: ${name} is not installed.\n` +
        `Install its packages in the website with:\n  npm install --save-exact ${packages}\n`, name);
    }
  });
});

describe("missing configuration", () => {
  test("build and serve fail with an actionable message", async () => {
    const site = await emptyDirectory("unconfigured");
    for (const command of ["build", "serve"]) {
      const result = run([command], site);
      assert.equal(result.status, 1, command);
      assert.equal(result.stderr, `Blyss configuration not found:\n  ${join(site, "blyss.config.js")}\n\n` +
        "If your website is in another folder, run the command there. Create a new website, in a folder of its own, with:\n  npx blyss-ssg init my-site\n");
    }
    assert.deepEqual(await readdir(site), []);
  });

  test("leads to a new website, also from a folder that is not empty", async () => {
    const folder = await emptyDirectory("installed-first");
    await writeFile(join(folder, "package.json"), "{}\n"); // as after npm install
    const advised = stderr => /^ {2}npx (\S+) (.+)$/m.exec(stderr);
    const [, name, args] = advised(run(["build"], folder).stderr);
    assert.equal(name, blyss.name);
    assert.equal(run(args.split(" "), folder).status, 0);
    assert.equal(run(["check"], join(folder, "my-site")).status, 0);
    // Once more, the folder is taken: the advice names no folder, as it would be the same.
    assert.deepEqual(advised(run(args.split(" "), folder).stderr).slice(1), [blyss.name, "init <directory>"]);
  });

  test("is not confused with a missing module imported by the configuration", async () => {
    const site = await emptyDirectory("broken-config");
    await writeFile(join(site, "blyss.config.js"), 'import "./missing.js";\nexport default {};\n');
    const result = run(["build"], site);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /^Build failed: Error \[ERR_MODULE_NOT_FOUND\]: Cannot find module .*missing\.js/);
    assert.doesNotMatch(result.stderr, /Blyss configuration not found/);
  });
});

describe("co-authoring with agents", () => {
  let site;
  const turns = join("_content", "en", "posts", "turns.md");
  const contribution = (options, text) => `:::{contribution}\n${options}\n${text}\n:::\n`;
  const jsonLdOf = html => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);

  before(async () => {
    site = join(sandbox, "co-authoring");
    await createSite(site);
  });

  test("blyss new creates a draft of each kind with a valid front matter, and never replaces a file", async () => {
    const created = {};
    for (const kind of ["page", "post", "doc"]) {
      const result = run(["new", kind, "--lang", "de", `Grüße aus der Straße ${kind}`], site);
      assert.equal(result.status, 0, result.stderr);
      created[kind] = result.stdout.match(/^Created (\S+) as a draft/)[1];
      const { metadata } = parseFrontMatter(await readFile(join(site, created[kind]), "utf8"), created[kind]);
      assert.equal(metadata.title, `Grüße aus der Straße ${kind}`);
      assert.equal(metadata.draft, "true");
      assert.ok(metadata.translationKey);
    }
    assert.match(created.page, /^_content[\\/]de[\\/]pages[\\/]gruesse-aus-der-strasse-page\.md$/);
    assert.match(created.post, /^_content[\\/]de[\\/]posts[\\/]\d{6}-gruesse-aus-der-strasse-post\.md$/);
    assert.equal(created.doc, join("_content", "de", "books", firstBook, "gruesse-aus-der-strasse-doc.md"));
    const before = await readFile(join(site, created.page), "utf8");
    const again = run(["new", "page", "--lang", "de", "Grüße aus der Straße page"], site);
    assert.equal(again.status, 1);
    assert.match(again.stderr, /the file exists already, and Blyss never replaces it/);
    assert.equal(await readFile(join(site, created.page), "utf8"), before);
    const translation = run(["new", "page", "--key", "gruesse-aus-der-strasse-page", "Greetings"], site);
    assert.equal(translation.status, 0, translation.stderr);
    assert.match(run(["new", "page", "--lang", "xx", "Title"], site).stderr, /site\.languages has no such language/);
    assert.match(run(["new", "poem", "Title"], site).stderr, /needs the kind of the content/);
    assert.match(run(["new", "post"], site).stderr, /blyss new post needs a title/);
    const check = run(["check", "--json"], site);
    assert.equal(check.status, 0, check.stderr);
    const report = JSON.parse(check.stdout);
    assert.ok(report.drafts.length >= 4);
    const missing = key => report.translations.find(entry => entry.translationKey === key)?.missing;
    assert.deepEqual(missing("gruesse-aus-der-strasse-page"), []);
    assert.deepEqual(missing(parseFrontMatter(await readFile(join(site, created.post), "utf8"), created.post).metadata.translationKey), ["en"]);
    for (const file of Object.values(created)) await rm(join(site, file));
    await rm(join(site, "_content", "en", "pages", "greetings.md"));
  });

  test("blyss check advises the slug of a translation whose file name matters, with which blyss new creates it", async () => {
    const german = join("_content", "de", "pages");
    const lacking = [join(german, "index.md"), join(german, "404.md")];
    const originals = await Promise.all(lacking.map(file => readFile(join(site, file), "utf8")));
    try {
      await Promise.all(lacking.map(file => rm(join(site, file))));
      assert.equal(run(["new", "doc", "--book", "manual", "--slug", "index", "Manual"], site).status, 0);
      const { warnings } = JSON.parse(run(["check", "--json"], site).stdout);
      for (const [file, translation] of [[join("_content", "en", "pages", "index.md"), lacking[0]],
        [join("_content", "en", "pages", "404.md"), lacking[1]],
        [join("_content", "en", "books", "manual", "index.md"), join("_content", "de", "books", "manual", "index.md")]]) {
        const args = warnings.find(warning => warning.file === file)?.message.match(/, as in blyss new (.+) "<title>"\.$/)?.[1];
        assert.ok(args, file);
        const result = run(["new", ...args.split(" "), "Titel"], site);
        assert.equal(result.stdout, `Created ${translation} as a draft: remove its line draft: true to publish it.\n`, result.stderr);
      }
    } finally {
      await Promise.all(lacking.map((file, index) => writeFile(join(site, file), originals[index])));
      for (const language of ["en", "de"]) await rm(join(site, "_content", language, "books", "manual"), { recursive: true, force: true });
    }
  });

  test("the library rejects invalid post dates without creating files", async () => {
    const { createContent } = await import(blyss.name);
    const content = join(site, "_content");
    const before = (await listFiles(content)).sort();
    for (const date of [null, 42, "not-a-date", "2026-02-30", "../../../../../tmp"]) {
      await assert.rejects(createContent(site, { kind: "post", title: "Library date", date }),
        { name: "BlyssError", message: /date/ });
    }
    assert.deepEqual((await listFiles(content)).sort(), before);
    const file = await createContent(site, { kind: "post", title: "Library date", date: "2026-11-26T09:30:00+01:00" });
    try {
      assert.equal(basename(file), "261126-library-date.md");
      const { metadata } = parseFrontMatter(await readFile(join(site, file), "utf8"), file);
      assert.equal(metadata.date, "2026-11-26T09:30:00+01:00");
    } finally {
      await rm(join(site, file));
    }
  });

  test("renders the turns of a human and an agent, attributed, and names the humans as contributors and the agents in PROV-O", async () => {
    await writeFile(join(site, turns), "---\ntitle: Turns\ndate: 2026-11-26\ntranslationKey: turns\n---\n\n" +
      contribution(":by: human\n:author: Ada\n:date: 2026-11-26", "A question.") + "\n(answer)=\n" +
      contribution(":by: agent\n:author: Claude\n:date: 2026-11-27T09:30:00+01:00", "An *answer*.") + "\n" +
      contribution(":by: human", "Thanks, see [the answer](#answer)[^remark].") +
      // A turn in a footnote that the page shows, and one in a footnote that nothing refers to.
      "\n[^remark]: A remark.\n\n" + contribution(":by: agent\n:author: Robin", "A turn in a footnote.").replace(/^(?=.)/gm, "    ") +
      "\n[^unused]: Unused.\n\n" + contribution(":by: agent\n:author: Ghost", "A turn that is not shown.").replace(/^(?=.)/gm, "    "));
    const result = run(["build"], site);
    assert.equal(result.status, 0, result.stderr);
    const html = await readFile(join(site, "public", "en", "posts", "turns", "index.html"), "utf8");
    const sections = [...html.matchAll(/<section class="contribution contribution-(human|agent)"[^>]*>/g)];
    assert.deepEqual(sections.map(([, by]) => by), ["human", "agent", "human", "agent"]);
    assert.match(sections[1][0], /id="answer"/);
    assert.match(html, /<span class="contribution-author">Claude<\/span> <time datetime="2026-11-27T09:30:00\+01:00">2026-11-27T09:30:00\+01:00<\/time><\/p>\n<p>An <em>answer<\/em>.<\/p>/);
    const page = jsonLdOf(html)["@graph"].find(node => node.contributor);
    assert.deepEqual(page.contributor.map(({ "@type": type, name }) => [type, name]),
      [["Person", "Ada"], [undefined, undefined]]);
    assert.ok(page.contributor[1]["@id"]);
    const agents = page["prov:wasAttributedTo"].map(({ "@id": id }) => jsonLdOf(html)["@graph"].find(node => node["@id"] === id));
    assert.deepEqual(agents.map(({ "@type": type, name }) => [type, name]),
      ["Claude", "Robin"].map(name => [["SoftwareApplication", "prov:SoftwareAgent"], name]));
    assert.equal(page.hasPart, undefined);
    assert.deepEqual(jsonLdOf(html)["@context"], ["https://schema.org", { prov: "http://www.w3.org/ns/prov#" }]);
  });

  test("blyss check reports the problems of every file at once, with the line of a front matter, and writes nothing", async () => {
    const broken = join("_content", "en", "posts", "broken.md");
    const undecided = join("_content", "en", "posts", "undecided.md");
    await writeFile(join(site, broken), "---\ntitle: Broken\ntitle: Twice\n---\n\nText.\n");
    await writeFile(join(site, undecided), "---\ntitle: Undecided\ndraft: maybe\n---\n\nText.\n");
    await rm(join(site, "public"), { recursive: true, force: true });
    try {
      const json = run(["check", "--json"], site);
      assert.equal(json.status, 1);
      const report = JSON.parse(json.stdout);
      assert.equal(report.ok, false);
      const byFile = Object.fromEntries(report.errors.map(error => [error.file, error]));
      assert.deepEqual(Object.keys(byFile).sort(), [broken, undecided].sort());
      assert.equal(byFile[broken].line, 3);
      const text = run(["check"], site);
      assert.equal(text.status, 1);
      assert.match(text.stderr, /Blyss found 2 problem\(s\)\.\n$/);
      const build = run(["build"], site);
      assert.equal(build.status, 1);
      assert.ok(build.stderr.includes(byFile[broken].message) && build.stderr.includes(byFile[undecided].message), build.stderr);
      await rm(join(site, broken));
      await rm(join(site, undecided));
      await writeFile(join(site, turns), "---\ntitle: Turns\ntranslationKey: turns\n---\n\n" + contribution(":author: Ada", "No kind."));
      const unattributed = JSON.parse(run(["check", "--json"], site).stdout);
      assert.equal(unattributed.errors[0].file, turns);
      assert.match(unattributed.errors[0].message, /its \{contribution\} directive lacks the option by/);
      await assert.rejects(stat(join(site, "public")), { code: "ENOENT" });
      await rm(join(site, turns));
      // A fault in a template is that of the template, once, and of none of the pages that are rendered with it.
      const template = join("templates", "document.html");
      const document = await readFile(join(site, template), "utf8");
      await writeFile(join(site, template), document.replace("{{pageTitle}}", "{{pageTitel}}"));
      try {
        assert.deepEqual(JSON.parse(run(["check", "--json"], site).stdout).errors.map(error => error.file), [template]);
      } finally {
        await writeFile(join(site, template), document);
      }
    } finally {
      for (const file of [broken, undecided, turns]) await rm(join(site, file), { force: true });
    }
    const valid = run(["check"], site);
    assert.equal(valid.status, 0, valid.stderr);
    assert.match(valid.stdout, /^Blyss checked \d+ localized page\(s\): no problems/m);
  });

  test("blyss check warns of each # heading in the text of a page, which builds", async () => {
    const headed = join("_content", "en", "posts", "headed.md");
    await writeFile(join(site, headed), "---\ntitle: Headed\ntranslationKey: headed\n---\n\n# First\n\n- An item\n\n  # In a list\n\n" +
      "```markdown\n# In code\n```\n\n:::{note}\n# A title\n\n# In a note\n:::\n\n## Second[^shown]\n\n[^shown]: # In a footnote\n\n[^unused]: # Not shown\n");
    try {
      const check = run(["check", "--json"], site);
      assert.equal(check.status, 0, check.stderr);
      const headings = JSON.parse(check.stdout).warnings.filter(warning => warning.file === headed)
        .map(warning => warning.message.match(/^Its heading "(.*?)"/)?.[1]).filter(Boolean);
      assert.deepEqual(headings, ["# First", "# In a list", "# In a note", "# In a footnote"]);
      assert.equal(run(["build"], site).status, 0);
    } finally {
      await rm(join(site, headed), { force: true });
    }
  });

  test("blyss serve --watch rebuilds on a change and tells the page to reload, and --drafts needs --watch", async () => {
    assert.match(run(["serve", "--drafts"], site).stderr, /--watch/);
    const watched = join(site, "_content", "en", "pages", "watched.md");
    try {
      await whileWatching(site, async base => {
        const html = await (await fetch(`${base}/en/`)).text();
        assert.match(html, /\/__blyss\/events[\s\S]*<\/script>\n<\/body>/);
        // A request for the headers of the events ends with them: the next one on its connection is answered.
        const answers = await new Promise((resolve, reject) => {
          const socket = connect(Number(new URL(base).port), "127.0.0.1", () => {
            socket.write("HEAD /__blyss/events HTTP/1.1\r\nHost: localhost\r\n\r\nGET /en/ HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n");
          });
          let received = "";
          socket.setEncoding("utf8").on("data", chunk => { received += chunk; }).on("end", () => resolve(received)).on("error", reject);
          socket.setTimeout(5000, () => socket.destroy(new Error(`A request got no answer: ${received}`)));
        });
        assert.equal(answers.match(/^HTTP\/1\.1 200 /gm)?.length, 2, answers);
        const events = await fetch(`${base}/__blyss/events`);
        assert.match(events.headers.get("content-type"), /^text\/event-stream/);
        const reader = events.body.getReader();
        const seen = (async () => {
          let text = "";
          while (!/event: built/.test(text)) text += new TextDecoder().decode((await reader.read()).value);
        })();
        await writeFile(watched, "---\ntitle: Watched\n---\n\nText.\n");
        await seen;
        assert.match(await (await fetch(`${base}/en/pages/watched/`)).text(), /Watched/);
        await reader.cancel();
      });
    } finally {
      await rm(watched, { force: true });
    }
  });

  test("blyss serve --watch follows a file that a widget names, wherever it is, also once it is there", async () => {
    const watched = join(site, "_content", "en", "pages", "watched.md");
    const directory = join(site, "lib");
    const file = join(directory, "far.mjs");
    await mkdir(directory);
    await writeFile(file, "export default { render() {} }; // one\n");
    await writeFile(watched, "---\ntitle: Watched\n---\n\n```{anywidget} /lib/far.mjs\n```\n");
    // Nothing while a build replaces the output.
    const shown = async base => {
      const module = (await (await fetch(`${base}/en/pages/watched/`)).text()).match(/ data-module="([^"]+)"/)?.[1];
      return module ? (await fetch(`${base}${module}`)).text() : "";
    };
    try {
      await whileWatching(site, async (base, written) => {
        await until(async () => /one/.test(await shown(base)), () => `the widget, which wrote: ${written()}`);
        await writeFile(file, "export default { render() {} }; // two\n");
        await until(async () => /two/.test(await shown(base)), () => `the change of the widget, which wrote: ${written()}`);
        // A build without the file fails, and the next one is due once it is back.
        await rm(file);
        await until(() => /there is no .*far\.mjs/.test(written()), () => `the failure without the widget, which wrote: ${written()}`);
        await writeFile(file, "export default { render() {} }; // three\n");
        await until(async () => /three/.test(await shown(base)), () => `the return of the widget, which wrote: ${written()}`);
      });
    } finally {
      await rm(watched, { force: true });
      await rm(directory, { recursive: true, force: true });
    }
  });

  test("blyss serve --watch builds a widget again whenever what it imports changes, also outside widgets/ and after an error", async () => {
    const source = join(site, "widgets", "counted.ts");
    const directory = join(site, "lib");
    const file = join(directory, "count.ts");
    const configuration = join(site, "tsconfig.json");
    const installed = join(site, "node_modules", "counted");
    const manifest = await readFile(join(site, "package.json"), "utf8");
    await mkdir(directory);
    await writeFile(source, 'import { count } from "../lib/count";\nexport default { render: (): string => `count ${count}` };\n');
    await writeFile(file, "export const count: number = 1;\n");
    const shows = (base, count) => async () => new RegExp(`count ?\\$?{?${count}|=${count}[,;]`).test(await (await fetch(`${base}/widgets/counted.js`)).text());
    try {
      await whileWatching(site, async (base, written) => {
        await until(shows(base, 1), () => `the widget, which wrote: ${written()}`);
        await writeFile(file, "export const count: number = 2;\n");
        await until(shows(base, 2), () => `the change of the file, which wrote: ${written()}`);
        await writeFile(file, "export const count: number = ;\n");
        await until(() => /Cannot build lib.count\.ts: /.test(written()), () => `the error in the file, which wrote: ${written()}`);
        await writeFile(file, "export const count: number = 3;\n");
        await until(shows(base, 3), () => `the mended file, which wrote: ${written()}`);
        await rm(file);
        await until(() => /Could not resolve "\.\.\/lib\/count"/.test(written()), () => `the failure without the file, which wrote: ${written()}`);
        await writeFile(file, "export const count: number = 4;\n");
        await until(shows(base, 4), () => `the return of the file, which wrote: ${written()}`);
        // The error is one of the source, but the file mends it.
        await writeFile(file, "export const counted: number = 5;\n");
        await until(() => /No matching export in "lib\/count\.ts"/.test(written()), () => `the failure without the export, which wrote: ${written()}`);
        await writeFile(file, "export const count: number = 5;\n");
        await until(shows(base, 5), () => `the return of the export, which wrote: ${written()}`);
        // A file can make room for a directory of its name.
        await rm(file);
        await until(() => written().split('Could not resolve "../lib/count"').length > 2, () => `the second failure without the file, which wrote: ${written()}`);
        await mkdir(join(directory, "count"));
        await writeFile(join(directory, "count", "index.ts"), "export const count: number = 6;\n");
        await until(shows(base, 6), () => `the directory, which wrote: ${written()}`);
        // esbuild reads the configurations of Typescript by itself, also what one of them extends.
        const paths = path => JSON.stringify({ compilerOptions: { paths: { "@/*": [path] } } });
        await writeFile(join(directory, "seven.ts"), "export const count: number = 7;\n");
        await writeFile(join(directory, "eight.ts"), "export const count: number = 8;\n");
        await writeFile(source, 'import { count } from "@/count";\nexport default { render: (): string => `count ${count}` };\n');
        await until(() => written().includes('Could not resolve "@/count"'), () => `the failure without a configuration, which wrote: ${written()}`);
        await writeFile(join(directory, "base.json"), paths("./seven.ts"));
        await writeFile(configuration, '{\n  // "extends": "./old.json",\n  "extends": /* the paths */ "./lib/base",\n}\n');
        await until(shows(base, 7), () => `the configuration, which wrote: ${written()}`);
        await writeFile(join(directory, "base.json"), paths("./eight.ts"));
        await until(shows(base, 8), () => `the change of what it extends, which wrote: ${written()}`);
        // The baseUrl of one configuration applies to the paths of the other.
        await writeFile(join(directory, "base.json"), JSON.stringify({ compilerOptions: { paths: { "@/*": ["./lib/*"] } } }));
        await writeFile(configuration, '{ "extends": "./lib/base", "compilerOptions": { "baseUrl": "." } }');
        await writeFile(source, 'import { count } from "@/later";\nexport default { render: (): string => `count ${count}` };\n');
        await until(() => written().includes('Could not resolve "@/later"'), () => `the failure without the file of a short name, which wrote: ${written()}`);
        await writeFile(join(directory, "later.ts"), "export const count: number = 10;\n");
        await until(shows(base, 10), () => `the file of a short name, which wrote: ${written()}`);
        // The stylesheet names an image that is missing, together with its directory.
        await writeFile(join(directory, "look.css"), "b { background: url(img/dot.svg?v=1); }\n");
        await writeFile(source, 'import "../lib/look.css";\nexport default { render: (): string => `count ${11}` };\n');
        await until(() => written().includes('Could not resolve "img/dot.svg?v=1"'), () => `the failure without the image, which wrote: ${written()}`);
        await mkdir(join(directory, "img"));
        await writeFile(join(directory, "img", "dot.svg"), '<svg xmlns="http://www.w3.org/2000/svg"/>\n');
        await until(shows(base, 11), () => `the image, which wrote: ${written()}`);
        // Once npm has installed a package, it writes package.json.
        await writeFile(source, 'import { count } from "counted";\nexport default { render: (): string => `count ${count}` };\n');
        await until(() => written().includes("npm install counted"), () => `the failure without the package, which wrote: ${written()}`);
        await mkdir(installed, { recursive: true });
        await writeFile(join(installed, "index.js"), "export const count = 9;\n");
        await writeFile(join(site, "package.json"), `${manifest}\n`);
        await until(shows(base, 9), () => `the package, which wrote: ${written()}`);
      });
    } finally {
      for (const file of [source, configuration]) await rm(file, { force: true });
      for (const path of [directory, installed]) await rm(path, { recursive: true, force: true });
      await writeFile(join(site, "package.json"), manifest);
    }
  });

  test("blyss serve --watch builds the widgets once npm has installed esbuild, also by polling", async () => {
    const source = join(site, "widgets", "late.ts");
    const installed = join(site, "node_modules", ".package-lock.json");
    // Node.js finds esbuild only once npm has written its file, as in a website that had not installed it.
    const hide = `import { existsSync } from "node:fs";
import { registerHooks } from "node:module";
registerHooks({ resolve(specifier, context, next) {
  if (specifier === "esbuild" && !existsSync(${JSON.stringify(installed)})) {
    throw Object.assign(new Error("Cannot find package 'esbuild' imported from " + context.parentURL), { code: "ERR_MODULE_NOT_FOUND" });
  }
  return next(specifier, context);
} });`;
    const NODE_OPTIONS = `--import=data:text/javascript,${encodeURIComponent(hide)}`;
    for (const env of [{ NODE_OPTIONS }, { NODE_OPTIONS, BLYSS_POLL: "1" }]) {
      try {
        await whileWatching(site, async (base, written) => {
          await writeFile(source, "export default { render: (): string => `late` };\n");
          await until(() => written().includes("npm install --save-exact esbuild@"), () => `the failure without esbuild, which wrote: ${written()}`);
          await mkdir(join(site, "node_modules"), { recursive: true });
          await writeFile(installed, "{}\n");
          await until(async () => (await fetch(`${base}/widgets/late.js`)).ok, () => `the widget, which wrote: ${written()}`);
          // The build of the start and this one: neither causes a further one.
          const builds = () => written().split("Rebuilt:").length - 1;
          await until(() => builds() === 2, () => `the end of the build, which wrote: ${written()}`);
          await new Promise(resolve => setTimeout(resolve, 1500));
          assert.equal(builds(), 2, written());
        }, env);
      } finally {
        for (const file of [source, installed]) await rm(file, { force: true });
      }
    }
  });

  test("blyss serve --watch polls with BLYSS_POLL=1, and --poll needs --watch", async () => {
    assert.match(run(["serve", "--poll"], site).stderr, /--poll needs --watch/);
    const directory = join(site, "_content", "en", "pages", "polled");
    const polled = join(directory, "polled.md");
    const page = async base => (await fetch(`${base}/en/pages/polled/polled/`)).text();
    try {
      await whileWatching(site, async (base, output) => {
        assert.match(output(), /polling the sources/);
        // A file in a directory that appears after the server has started, then a change to that file.
        await mkdir(directory);
        await writeFile(polled, "---\ntitle: Polled first\n---\n\nText.\n");
        await until(async () => /Polled first/.test(await page(base)), "the page of a new file");
        await writeFile(polled, "---\ntitle: Polled again\n---\n\nText.\n");
        await until(async () => /Polled again/.test(await page(base)), "the page of a changed file");
        // A file of the operating system changes the time of its directory, which causes no build.
        const builds = () => output().split("Rebuilt:").length;
        const settled = () => new Promise(resolve => setTimeout(resolve, 1500));
        await settled();
        const before = builds();
        await writeFile(join(directory, ".DS_Store"), "");
        await settled();
        assert.equal(builds(), before, output());
      }, { BLYSS_POLL: "1" });
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  test("blyss serve --watch --poll rebuilds once a file that it could not read is readable", { skip: cannotRestrict && "an unreadable file requires POSIX permissions and a non-root user" }, async () => {
    const polled = join(site, "_content", "en", "pages", "permitted.md");
    await writeFile(polled, "---\ntitle: Permitted\n---\n\nText.\n");
    try {
      await whileWatching(site, async (base, output) => {
        await chmod(polled, 0o000);
        await until(() => output().includes("not rebuilt"), "the build that cannot read the file");
        const builds = output().split("Rebuilt:").length;
        await chmod(polled, 0o644);
        await until(() => output().split("Rebuilt:").length > builds, "the build once the file is readable");
      }, { BLYSS_POLL: "1" });
    } finally {
      await rm(polled, { force: true });
    }
  });

  test("blyss serve --watch follows its configuration, a module that it imports and a source directory that appears", async () => {
    // A website whose configuration takes the names of its output directory and of that of its static files from
    // a module, which it imports in a form that only Node reads as an import. It names more to Node, none of which
    // is to cause a build: a module in a comment, one in the output directory, which every build deletes, and that
    // directory itself. The website lies below a directory named node_modules, as a starter that is served where
    // it is installed: its own modules are watched all the same.
    const watched = join(sandbox, "node_modules", "watched");
    await createSite(watched);
    await rename(join(watched, "blyss.config.js"), join(watched, "site.config.js"));
    await writeFile(join(watched, "blyss.config.js"), 'import site from "./site.config.js";\n// import "./settings/example.js";\n' +
      "const { output, files } = await import(`./settings/${\"names\"}.js`);\nawait import(`./${output}/none.js`).catch(() => {});\n" +
      "import.meta.resolve(`./${output}`);\n\n" +
      "export default { ...site, hosting: [\"apache\"], directories: { ...site.directories, public: output, static: files } };\n");
    const names = (output, files) => writeFile(join(watched, "settings", "names.js"),
      `export const output = ${JSON.stringify(output)};\nexport const files = ${JSON.stringify(files)};\n`);
    await mkdir(join(watched, "settings"));
    await names("public", "static");
    await writeFile(join(watched, "static", "original.txt"), "Original.\n");
    const exists = path => stat(join(watched, path)).then(() => true, () => false);
    // As under node --watch, Node itself names the modules of each build on the channel on which the build tells
    // what its configuration says: the server takes only what Blyss tells.
    const underWatchMode = { WATCH_REPORT_DEPENDENCIES: "1" };
    await whileWatching(watched, async (base, written) => {
      const answers = async path => (await fetch(base + path)).status === 200;
      const wait = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));
      const builds = () => written().split("Rebuilt:").length;
      // A change is built once, and nothing else is: no build causes the next, and neither the module of the
      // comment nor the one in the output directory causes one as it appears.
      const first = builds();
      await writeFile(join(watched, "static", "more.txt"), "More.\n");
      await until(() => builds() > first, "the build of static/, which has changed");
      await writeFile(join(watched, "settings", "example.js"), "export default 1;\n");
      await writeFile(join(watched, "public", "none.js"), "export default 1;\n");
      await wait(1500);
      assert.equal(builds(), first + 1, written());
      assert.ok(await answers("/more.txt"));
      // The imported module alone changes: the website is built into the directory that it names now, and served from it.
      await names("out", "files");
      await until(() => exists(join("out", "sitemap.xml")), "a build into out/");
      await rm(join(watched, "public"), { recursive: true });
      await until(() => answers("/"), "the server to serve out/");
      // The directory of the static files that it names now is watched, though it is missing yet.
      await mkdir(join(watched, "files"));
      await writeFile(join(watched, "files", "late.txt"), "Late.\n");
      await until(() => answers("/late.txt"), "the build of files/, which was missing");
      // That directory, once it is empty, is replaced by another one at once, which only the directory above it
      // tells: the new one is watched, not the one that is gone, so that a file in it causes a build.
      await rm(join(watched, "files", "late.txt"));
      await until(async () => !await answers("/late.txt"), "the build of files/, which is empty");
      mkdirSync(join(watched, "files.new"));
      try {
        renameSync(join(watched, "files.new"), join(watched, "files"));
      } catch {
        // Windows renames no directory onto another: the old one goes first.
        rmSync(join(watched, "files"), { recursive: true });
        renameSync(join(watched, "files.new"), join(watched, "files"));
      }
      await wait(500);
      await writeFile(join(watched, "files", "anew.txt"), "Anew.\n");
      await until(() => answers("/anew.txt"), "the build of files/, which was replaced");
      // So is the directory of the imported module: the module of the new one counts, which names static/ again,
      // whatever the watching of the directory that is gone tells last.
      renameSync(join(watched, "settings"), join(watched, "settings.away"));
      mkdirSync(join(watched, "settings"));
      writeFileSync(join(watched, "settings", "names.js"), 'export const output = "out";\nexport const files = "static";\n');
      await until(() => answers("/original.txt"), "the build with the module of settings/, which was made anew");
      // That directory holds the output directory as well, which each build changes. It goes with all that it
      // holds and is made anew together with the module. No more is known than that it has gone, and then that it
      // is there again: both count, as the module is no longer what the last build has read.
      // Wait for the file that a build writes last: a build that still runs would make the deleted directory anew.
      const settled = join("settings", "out", ".htaccess");
      writeFileSync(join(watched, "settings", "names.js"), 'export const output = "settings/out";\nexport const files = "files";\n');
      await until(() => exists(settled), "a build into settings/out/");
      const failures = () => written().split("was not rebuilt").length;
      const failed = failures();
      rmSync(join(watched, "settings"), { recursive: true });
      await until(() => failures() > failed, "the build that fails without the module of settings/");
      mkdirSync(join(watched, "settings"));
      writeFileSync(join(watched, "settings", "names.js"), 'export const output = "settings/out";\nexport const files = "files";\n');
      await until(() => exists(settled), "the build once settings/ is there again");
      // Another directory takes its place at once, complete with another module, which names static/ again: no
      // file appears in it afterwards, and it counts likewise.
      mkdirSync(join(watched, "settings.new"));
      writeFileSync(join(watched, "settings.new", "names.js"), 'export const output = "settings/out";\nexport const files = "static";\n');
      renameSync(join(watched, "settings"), join(watched, "settings.old"));
      renameSync(join(watched, "settings.new"), join(watched, "settings"));
      await until(() => answers("/original.txt"), "the build with the module of settings/, which was replaced");
    }, underWatchMode);
    assert.ok(!await exists("public"));
  });

  test("blyss serve --watch follows a link on the way to a module, once it leads elsewhere", { skip: process.platform === "win32" && "Windows lets only some users make a link" }, async () => {
    // Node names the file that it has found for a module, and no link on the way to it. Here the configuration
    // imports one module that is a link to a file, and another one from a directory that is a link to a link to a
    // directory: each link is pointed elsewhere in turn, while no file changes.
    const site = join(sandbox, "linked");
    await createSite(site);
    await rename(join(site, "blyss.config.js"), join(site, "site.config.js"));
    for (const [directory, file, text] of [["names", "first.js", "First"], ["names", "second.js", "Second"], ["here", "place.js", "Here"], ["there", "place.js", "There"]]) {
      await mkdir(join(site, directory), { recursive: true });
      await writeFile(join(site, directory, file), `export default ${JSON.stringify(text)};\n`);
    }
    const link = (to, path) => {
      symlinkSync(to, `${path}.new`);
      renameSync(`${path}.new`, path);
    };
    link("first.js", join(site, "names", "current.js"));
    link("here", join(site, "now"));
    link("now", join(site, "places"));
    await writeFile(join(site, "blyss.config.js"), `import site from "./site.config.js";
import name from "./names/current.js";
import place from "./places/place.js";

export default { ...site, site: { ...site.site, name: name + " " + place } };
`);
    await whileWatching(site, async base => {
      const shows = text => async () => (await (await fetch(`${base}/en/`)).text()).includes(text);
      assert.ok(await shows("First Here")());
      link("second.js", join(site, "names", "current.js"));
      await until(shows("Second Here"), "the build with the file that the link leads to now");
      link("there", join(site, "now"));
      await until(shows("Second There"), "the build with the directory that the link behind the link leads to now");
      link("here", join(site, "places"));
      await until(shows("Second Here"), "the build with the directory that the link leads to now");
    });
  });

  test("a build tells a watching server what its configuration says, then the modules that it imports or looks for in vain", async () => {
    // What Node resolves is told, in whatever form it is imported, and no module of a comment. A module that is
    // missing is told as the file that it would be. For import, that is the file of a path, of a path from the root
    // and of a name that package.json maps. For require, it is the file that package.json maps a name to, here by
    // a pattern and for require alone, and for a path the file with its extension, the index of a directory and
    // the main of a package. In such a path and in main, # is part of a name, as paths are no URLs. A module that
    // Node finds through a link is told as that link as well, here for require, which adds the extension, and as
    // no other file that require would take for the path. A link that leads nowhere is told with the file that
    // is missing at its end, and a file that is missing below a link in a directory which is a link with both
    // links, with the link on the way that the upper one leads, and with the file where they lead to. A path of
    // require with a % in it, which is no URL, is told with its link as well.
    const links = process.platform !== "win32";
    const site = join(sandbox, "telling");
    await mkdir(join(site, "packaged"), { recursive: true });
    await writeFile(join(site, "package.json"), JSON.stringify({ type: "module",
      imports: { "#aliased": "./aliased.js", "#mapped/*": { require: "./mapped/*.cjs", default: "./mapped/*.js" } } }));
    await writeFile(join(site, "packaged", "package.json"), JSON.stringify({ main: "lib/names#main" }));
    await writeFile(join(site, "present.js"), "export default 1;\n");
    if (links) {
      for (const [to, link] of [["present.js", "linked.js"], ["present.js", "50%.js"], ["nowhere.js", "dangling.js"], [".", "detour"],
        [join("detour", "packaged"), "through"], ["../elsewhere", join("packaged", "inner")]]) {
        symlinkSync(to, join(site, link));
      }
    }
    await writeFile(join(site, "build.js"), `import { createRequire } from "node:module";
      import { tellServer } from ${JSON.stringify(pathToFileURL(join(root, "src", "server", "watch.js")).href)};
      const require = createRequire(import.meta.url);
      await tellServer(async () => ({ sources: [] }), async () => {
        process.send({ building: true });
        await import(\`./\${"present"}.js\`);
        // import "./comment.js";
        await import("./missing.js").catch(() => {});
        await import(${JSON.stringify(pathToFileURL(join(site, "absolute.js")).pathname)}).catch(() => {});
        await import("#aliased").catch(() => {});
        await import("./dangling.js").catch(() => {});
        await import("./through/inner/absent.js").catch(() => {});
        for (const path of ["./required", "./packaged", "./named#local", "#mapped/names", "./linked", "./50%"]) try { require(path); } catch {}
      });
    `);
    const build = fork(join(site, "build.js"), { cwd: site, silent: true });
    // Under node --test --watch, Node itself names modules on this channel: what Blyss tells is marked as its own.
    const messages = [];
    const [files] = await Promise.all([new Promise(resolve => build.on("message", message => {
      if (message?.blyss || message?.building) messages.push(message);
      if (message?.blyss?.files) resolve(message.blyss.files);
    })), once(build, "exit")]);
    // The configuration is told before the build, so that its sources are watched while the build reads them, and
    // the modules after it, each with its version.
    assert.deepEqual(messages.slice(0, 2), [{ blyss: { served: { sources: [] } } }, { building: true }]);
    assert.equal(messages.length, 3);
    const told = files.map(([file]) => relative(site, file));
    for (const file of ["present.js", "missing.js", "absolute.js", "aliased.js", "required.js", join("required", "index.js"),
      join("packaged", "lib", "names#main.js"), "named#local.js", join("mapped", "names.cjs")]) {
      assert.ok(told.includes(file), `${file} is not among ${told.join(", ")}`);
    }
    for (const file of ["comment.js", "named.js", join("packaged", "lib", "names.js"), join("mapped", "names.js")]) assert.ok(!told.includes(file), file);
    if (links) {
      assert.deepEqual(told.filter(file => /^(linked|50%|dangling|nowhere|through|detour|elsewhere)/.test(file)),
        ["dangling.js", "nowhere.js", join("through", "inner"), "through", "detour", join("elsewhere", "absent.js"), "linked.js", "50%.js"]);
    }
  });

  // The server learns of a module once the build that imports it first has ended. Here that build, and no other,
  // changes the module after it has read it, as an editor may while a build runs: only a build has process.send.
  // One more build makes up for that, and no further one, as the module is watched by then. In the second case,
  // that build goes on while a static file changes as well, which is watched: one more build is due for both.
  for (const [name, what, meanwhile] of [
    ["changing", " if a module has changed since a build read it, before it was watched", ""],
    ["lasting", ", and not twice, if a watched file has changed during that build as well",
      'writeFileSync(new URL("./static/changed.txt", import.meta.url), "Changed.\\n");\n  await new Promise(resolve => setTimeout(resolve, 500));']
  ]) {
    test(`blyss serve --watch builds once more${what}`, async () => {
      const site = join(sandbox, name);
      await createSite(site);
      await rename(join(site, "blyss.config.js"), join(site, "site.config.js"));
      await mkdir(join(site, "settings"));
      await writeFile(join(site, "settings", "name.js"), 'export const name = "Before";\n');
      await writeFile(join(site, "blyss.config.js"), `import { existsSync, writeFileSync } from "node:fs";
import site from "./site.config.js";
import { name } from "./settings/name.js";

const done = new URL("./done", import.meta.url);
if (process.send && !existsSync(done)) {
  writeFileSync(done, "");
  writeFileSync(new URL("./settings/name.js", import.meta.url), 'export const name = "Afterwards";\\n');
  ${meanwhile}
}

export default { ...site, site: { ...site.site, name } };
`);
      await whileWatching(site, async (base, written) => {
        const builds = () => written().split("Rebuilt:").length - 1;
        await until(() => builds() > 1, "one more build");
        assert.match(await (await fetch(`${base}/en/`)).text(), /Afterwards/);
        await new Promise(resolve => setTimeout(resolve, 1500));
        assert.equal(builds(), 2, written());
      });
    });
  }

  test("a build ends once the server that runs it has gone, and does not start if it has gone before", { timeout: 20_000 }, async () => {
    const site = join(sandbox, "gone");
    await mkdir(site);
    const watch = JSON.stringify(pathToFileURL(join(root, "src", "server", "watch.js")).href);
    await writeFile(join(site, "build.mjs"), `import { tellServer } from ${watch};
      await tellServer(async () => undefined, () => new Promise(resolve => { process.send({ building: true }); setTimeout(resolve, 60_000); }));
    `);
    const build = fork(join(site, "build.mjs"), { cwd: site, silent: true });
    try {
      await new Promise(resolve => build.on("message", told => { if (told?.building) resolve(); }));
      build.disconnect();
      await once(build, "exit");
    } finally {
      build.kill();
    }
    // A server may go while the build is still loading its modules: here the build starts only after that.
    await writeFile(join(site, "late.mjs"), `import { writeFileSync } from "node:fs";
      import { tellServer } from ${watch};
      const start = () => tellServer(async () => undefined, async () => writeFileSync("built", ""));
      if (process.connected) process.once("disconnect", start);
      else start();
    `);
    const late = fork(join(site, "late.mjs"), { cwd: site, silent: true });
    try {
      late.disconnect();
      await once(late, "exit");
    } finally {
      late.kill();
    }
    await assert.rejects(stat(join(site, "built")), { code: "ENOENT" });
  });

  test("a build that another program runs with a channel is a build like any other", async () => {
    // Only a server says in the environment of a build that it runs it. A process manager, say, gets no message
    // on its channel, and its build goes on once it has closed the channel, as to let the build run on its own.
    // The watch mode of Node is no such program: it has each process tell its modules on the channel, which fails
    // once the channel is closed.
    const site = join(sandbox, "managed");
    await createSite(site);
    const env = { ...process.env, WATCH_REPORT_DEPENDENCIES: "" };
    for (const closes of [false, true]) {
      await rm(join(site, "public"), { recursive: true, force: true });
      const build = fork(cli, ["build"], { cwd: site, env, silent: true });
      const messages = [];
      build.on("message", message => { if (message?.blyss) messages.push(message); });
      if (closes) build.disconnect();
      const [code] = await once(build, "exit");
      assert.equal(code, 0);
      assert.ok((await stat(join(site, "public", "sitemap.xml"))).isFile());
      assert.deepEqual(messages, []);
    }
  });

  test("a watching server that closes lets its running build end first", async () => {
    await rm(join(site, "public"), { recursive: true, force: true });
    // The first build runs while the server closes; the sitemap is the last file that a build writes.
    // A text rather than a truth value: under node --test in a terminal with colours, FORCE_COLOR would colour that.
    const script = `
      import { existsSync } from "node:fs";
      import { loadConfig, serve } from ${JSON.stringify(pathToFileURL(join(root, "src", "index.js")).href)};
      const server = serve(process.cwd(), await loadConfig(process.cwd()), { watch: true, port: ${await freePort()} });
      server.on("listening", () => server.close(() => console.log(\`closed with its sitemap: \${existsSync("public/sitemap.xml")}\`)));
    `;
    const result = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: site, encoding: "utf8", timeout: 60_000 });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /closed with its sitemap: true\n$/);
  });

  test("reports watcher errors in the terminal and to connected pages", () => {
    const script = `
      import fs from "node:fs";
      import { EventEmitter } from "node:events";
      import { syncBuiltinESMExports } from "node:module";
      const watchers = [];
      fs.watch = () => {
        const watcher = new EventEmitter();
        watcher.close = () => {};
        watchers.push(watcher);
        return watcher;
      };
      syncBuiltinESMExports();
      const { rebuildOnChange } = await import(${JSON.stringify(pathToFileURL(join(root, "src", "server", "watch.js")).href)});
      const results = [];
      const stop = rebuildOnChange(process.cwd(), { sources: ["_content"], publicDirectory: "public" }, "blyss.config.js",
        { onBuilt: result => results.push(result) });
      watchers[0].emit("error", new Error("watch unavailable"));
      stop();
      console.log(JSON.stringify(results));
    `;
    const result = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: site, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stderr, /Cannot watch _content: watch unavailable/);
    assert.deepEqual(JSON.parse(result.stdout), [{ ok: false, message: "Cannot watch _content: watch unavailable" }]);
  });

  test("builds anew after a change, but not after the operating system has written a file of its own into a folder", () => {
    // Each build counts, and ends at once.
    const script = `
      import childProcess from "node:child_process";
      import { EventEmitter } from "node:events";
      import fs from "node:fs";
      import { syncBuiltinESMExports } from "node:module";
      import { resolve } from "node:path";
      import { setTimeout as wait } from "node:timers/promises";
      const listeners = new Map();
      fs.watch = (path, options, listener) => {
        listeners.set(path, listener);
        return Object.assign(new EventEmitter(), { close() {} });
      };
      let builds = 0;
      childProcess.spawn = () => {
        builds++;
        const build = Object.assign(new EventEmitter(), { stdout: new EventEmitter(), stderr: new EventEmitter() });
        setImmediate(() => build.emit("close", 0));
        return build;
      };
      syncBuiltinESMExports();
      const { rebuildOnChange } = await import(${JSON.stringify(pathToFileURL(join(root, "src", "server", "watch.js")).href)});
      const stop = rebuildOnChange(process.cwd(), { sources: ["_content"], publicDirectory: "public" }, "blyss.config.js");
      const changed = listeners.get(resolve("_content"));
      for (const name of [".DS_Store", "en/._about.md", "en/pages/Thumbs.db", "de/desktop.ini"]) changed("rename", name);
      await wait(300);
      const before = builds;
      changed("change", "en/pages/about.md");
      while (builds === before) await wait(10);
      await stop();
      console.log(JSON.stringify([before, builds]));
    `;
    const result = spawnSync(process.execPath, ["--input-type=module", "--eval", script], { cwd: site, encoding: "utf8", timeout: 20_000 });
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(JSON.parse(result.stdout.trim().split("\n").at(-1)), [1, 2]);
  });

  test("is a library through the exports of its package", async () => {
    const module = await import(blyss.name);
    for (const name of ["build", "check", "createContent", "serve", "BlyssError"]) assert.equal(typeof module[name], "function", name);
    const report = await module.check(site);
    assert.equal(report.ok, true);
  });
});
