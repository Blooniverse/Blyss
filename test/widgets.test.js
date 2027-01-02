import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { lstat, mkdir, mkdtemp, readdir, readFile, rename, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join, sep } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { prepare } from "../src/build/build.js";
import { namedFiles } from "../src/build/files.js";
import { isPublished } from "../src/build/paths.js";
import { useTestContent } from "./site.js";
import { data as fixtureData, expected } from "./widgets/expected.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const cli = join(root, "bin", "blyss.js");
const starter = join(root, "starters", "lean");

// What the starter publishes in widgets/blyss/: its directory sources/ only holds what finished modules are made of.
const starterWidgets = (await readdir(join(starter, "widgets"), { recursive: true }))
  .filter(file => file.split(sep).every(isPublished) && !file.startsWith(join("blyss", "sources")));

describe("a site with widgets", () => {
  let site;
  const run = args => spawnSync(process.execPath, [cli, ...args], { cwd: site, encoding: "utf8" });
  const text = join("_content", "en", "pages", "widgets.md");
  const write = markdown => writeFile(join(site, text), `---\ntitle: Widgets\n---\n\n${markdown}`);
  const page = path => readFile(join(site, "public", path, "index.html"), "utf8");
  // The widgets of a page: the attributes of each and its data.
  const widgetsOf = html => [...html.slice(0, html.indexOf("</main>"))
    .matchAll(/<component-anywidget class="([^"]*)" id="([^"]*)" data-module="([^"]*)" data-css="([^"]*)" data-class="([^"]*)"[^>]*>\s*<script type="application\/json">(.*?)<\/script>/g)]
    .map(([, classes, id, module, css, names, data]) => ({ classes, id, module, css, names, data }));

  before(async () => {
    site = await mkdtemp(join(tmpdir(), "blyss-widgets-"));
    assert.equal(run(["init", "."]).status, 0);
    await useTestContent(site);
    await mkdir(join(site, "widgets", "parts"), { recursive: true });
    await mkdir(join(site, "static", "scripts"));
    await mkdir(join(site, "lib"));
    for (const [file, source] of [["widgets/parts/part.mjs", "export const part = 1;\n"], ["widgets/_notes.md", "Notes.\n"], ["widgets/_draft.mjs", "export default {};\n"],
      ["widgets/parts/my part#1.mjs", "export const part = 1;\n"], ["widgets/my recipe.mjs", "export default { render() {} };\n"],
      ["static/scripts/still.js", "export default { render() {} };\n"], ["lib/far.mjs", "export default { render() {} }; // far\n"],
      ["_content/en/pages/near.mjs", "export default { render() {} }; // near\n"]]) await writeFile(join(site, file), source);
  });
  after(() => rm(site, { recursive: true, force: true }));

  test("finds the files of a widget as MyST does, and those of static/, and publishes them", async () => {
    await write("```{anywidget} /widgets/blyss/recipe/recipe.mjs\n:css: /widgets/blyss/recipe/recipe.css\n:class: wide tall\n\n" +
      '{ "text": "</script><b>", "list": [1, true, null] }\n```\n\n' +
      "- Item\n\n  :::{anywidget} ../../../widgets/blyss/recipe/recipe.mjs\n  :::\n\n```{anywidget} ./near.mjs\n```\n\n```{anywidget} near.mjs?theme=dark\n{}\n```\n\n" +
      "```{anywidget} /lib/far.mjs\n```\n\n```{anywidget} /scripts/still.js?v=2\n```\n\n```{anywidget} ../../../static/scripts/still.js\n```\n\n" +
      "```{anywidget} https://example.org/remote.mjs\n:css: https://example.org/remote.css\n```\n\n" +
      '```{componentAnywidget}\n---\nmodule: /widgets/blyss/recipe/recipe.mjs\n---\n{ "value": 1 }\n```\n\n```{anywidget} /widgets/my recipe.mjs\n```\n\n```{anywidget} /widgets/parts/my part#1.mjs\n```\n');
    const result = run(["build"]);
    assert.equal(result.status, 0, result.stderr);
    const widgets = widgetsOf(await page("en/pages/widgets"));
    const [near, dark, far] = [["near"], ["near", "\\?theme=dark"], ["far"]].map(([name, query = ""]) =>
      new RegExp(`^/components/blyss-files/${name}-[0-9a-f]{10}\\.mjs${query}$`));
    const expected = ["/widgets/blyss/recipe/recipe.mjs", "/widgets/blyss/recipe/recipe.mjs", near, dark, far, "/scripts/still.js?v=2", "/scripts/still.js",
      "https://example.org/remote.mjs", "/widgets/blyss/recipe/recipe.mjs", "/widgets/my%20recipe.mjs", "/widgets/parts/my%20part%231.mjs"];
    assert.equal(widgets.length, expected.length);
    for (const [index, module] of expected.entries()) {
      if (typeof module === "string") assert.equal(widgets[index].module, module);
      else assert.match(widgets[index].module, module);
      assert.equal(widgets[index].id, `componentAnywidget-${index + 1}`);
    }
    assert.deepEqual([widgets[0].css, widgets[0].classes, widgets[0].names], ["/widgets/blyss/recipe/recipe.css", "component wide tall", "wide tall"]);
    assert.equal(widgets[7].css, "https://example.org/remote.css");
    assert.equal(widgets[0].data, '{"text":"\\u003c/script>\\u003cb>","list":[1,true,null]}');
    assert.deepEqual([widgets[1].data, widgets[8].data], ["{}", '{"value":1}']);
    // The whole of widgets/ is published, but for the names that start with a dot or an underscore.
    assert.deepEqual((await readdir(join(site, "public", "widgets"), { recursive: true })).sort(),
      ["my recipe.mjs", "parts", join("parts", "my part#1.mjs"), join("parts", "part.mjs"), ...starterWidgets].sort());
    const copies = await readdir(join(site, "public", "components", "blyss-files"));
    assert.equal(copies.length, 2);
    assert.equal(await readFile(join(site, "public", widgets[2].module), "utf8"), await readFile(join(site, "_content/en/pages/near.mjs"), "utf8"));
  });

  test("tells what a widget cannot use, and checks the same without writing", async () => {
    const at = join("_content", "en", "pages");
    const fails = (block, message) => [block, `Cannot build ${text}: its {anywidget} block cannot use ${message}.\n`];
    for (const [markdown, message] of [
      fails("```{anywidget}\n```\n", 'module "", which must be the path of a file, or a URL that starts with https://'),
      fails("```{anywidget} ./recipe.mjs\n```\n", `module "./recipe.mjs", which must be the path of a file: there is no ${join(at, "recipe.mjs")}`),
      fails("```{anywidget} /widgets/recipes.mjs\n```\n",
        `module "/widgets/recipes.mjs", which must be the path of a file: there is no ${join("static", "widgets", "recipes.mjs")} and no ${join("widgets", "recipes.mjs")}`),
      fails("```{anywidget} http://example.org/a.mjs\n```\n", 'module "http://example.org/a.mjs", which must be the path of a file, or a URL that starts with https://'),
      fails("```{anywidget} /public/en/index.html\n```\n",
        `module "/public/en/index.html", which must be the path of a file: there is no ${join("static", "public", "en", "index.html")} and no ${join("public", "en", "index.html")}`),
      fails("```{anywidget} near.mjs\n:css: near.css\n```\n", `css "near.css", which must be the path of a file: there is no ${join(at, "near.css")}`),
      ['```{componentAnywidget}\n---\nmodule: near.mjs\ncss: ["https://example.org/a.css", "https://example.org/b.css"]\n---\n```\n', `Cannot build ${text}: its {componentAnywidget} block cannot use ` +
        'css ["https://example.org/a.css","https://example.org/b.css"], which must be the path of a file, or a URL that starts with https://.\n'],
      ["```{componentAnywidget}\n---\nmodule: near.mjs\ncss: false\n---\n```\n", `Cannot build ${text}: its {componentAnywidget} block cannot use ` +
        "css false, which must be the path of a file, or a URL that starts with https://.\n"],
      fails("```{anywidget} near.mjs\n:class: a.b\n```\n", 'class "a.b", which must be the names of classes, each of letters, digits, hyphens and underscores, such as "wide"'),
      fails("```{anywidget} near.mjs\n[1]\n```\n", 'the data "[1]", which must be an object in JSON, such as { "value": 3 } (it is no object)'),
      ["```{anywidget} near.mjs\n:cs: near.css\n```\n", `Cannot build ${text}: its {anywidget} directive has the option "cs", which Blyss does not know.\n` +
        'A {anywidget} directive can have "css" and "class"; a line of text that starts like an option follows an empty line.\n']
    ]) {
      await write(markdown);
      const result = run(["build"]);
      assert.equal(result.status, 1, markdown);
      assert.equal(result.stderr, message);
    }
    const [error] = JSON.parse(run(["check", "--json"]).stdout).errors;
    assert.deepEqual([error.file, error.message.split("\n")[0]], [text, `Cannot build ${text}: its {anywidget} directive has the option "cs", which Blyss does not know.`]);
    await write("```{anywidget} near.mjs\n{ value: 3 }\n```\n");
    assert.match(run(["build"]).stderr, /its {anywidget} block cannot use the data "{ value: 3 }", which must be an object in JSON, such as { "value": 3 } \(.+\)\.\n$/);
    // Nothing outside the website is published.
    const outside = join(site, "..", `${site.split(/[\\/]/).at(-1)}.mjs`);
    await writeFile(outside, "export default {};\n");
    try {
      await write(`\`\`\`{anywidget} ../../../../${outside.split(/[\\/]/).at(-1)}\n\`\`\`\n`);
      assert.match(run(["build"]).stderr, /which must be the path of a file: there is no \.\./);
    } finally {
      await rm(outside);
    }
  });

  test("refuses a file that would be published twice, but follows a link to static/", async () => {
    await write("```{anywidget} /widgets/blyss/recipe/recipe.mjs\n```\n");
    const twin = join(site, "static", "widgets", "blyss", "recipe");
    await mkdir(twin, { recursive: true });
    await writeFile(join(twin, "recipe.mjs"), "export default {};\n");
    try {
      assert.equal(run(["build"]).stderr, `Cannot build with ${join("widgets", "blyss", "recipe", "recipe.mjs")} and ${join("static", "widgets", "blyss", "recipe", "recipe.mjs")}: ` +
        "both would be published at /widgets/blyss/recipe/recipe.mjs.\nRemove or rename one of them.\n");
    } finally {
      await rm(join(site, "static", "widgets"), { recursive: true });
    }
    // As for MyST, which looks for /scripts/still.js in the folder of the website.
    await symlink(join(site, "static", "scripts"), join(site, "scripts"), "junction");
    try {
      await write("```{anywidget} /scripts/still.js\n```\n\n```{anywidget} ../../../scripts/still.js\n```\n");
      assert.equal(run(["build"]).status, 0);
      assert.deepEqual(widgetsOf(await page("en/pages/widgets")).map(widget => widget.module), ["/scripts/still.js", "/scripts/still.js"]);
    } finally {
      await rm(join(site, "scripts"));
    }
  });

  test("publishes the files that links in widgets/ lead to, and stops before it writes if one leads nowhere", async () => {
    await write("```{anywidget} /widgets/blyss/recipe/recipe.mjs\n```\n\n```{anywidget} /widgets/again/blyss/recipe/recipe.mjs\n```\n");
    const widgets = join(site, "widgets");
    const shared = `${site}-shared`;
    const output = join(site, "public", "widgets");
    await rename(widgets, shared);
    await symlink(shared, widgets, "junction");
    await symlink(join(site, "lib"), join(shared, "linked"), "junction");
    await symlink(shared, join(shared, "again"), "junction");
    try {
      assert.equal(run(["build"]).status, 0);
      for (const { module } of widgetsOf(await page("en/pages/widgets"))) assert.ok((await lstat(join(site, "public", module))).isFile(), module);
      for (const path of [output, join(output, "linked")]) assert.ok((await lstat(path)).isDirectory(), path);
      assert.ok((await lstat(join(output, "linked", "far.mjs"))).isFile());
      assert.deepEqual((await readdir(output)).sort(), ["blyss", "linked", "my recipe.mjs", "parts"]);
      // A server watches these files, which are in none of the directories that it watches.
      const files = [];
      const [contentDirectory, publicDirectory, staticDirectory] = ["_content", "public", "static"].map(name => join(site, name));
      await namedFiles(site, { contentDirectory, publicDirectory, staticDirectory, widgetsDirectory: widgets }, path => files.push(path));
      assert.deepEqual(files, [join(widgets, "linked", "far.mjs")]);
      await symlink(join(site, "gone"), join(shared, "gone"), "junction");
      assert.equal(run(["build"]).stderr, `Cannot build with ${join("widgets", "gone")}: this link leads to no file.\nRemove it, or put the file back.\n`);
      assert.ok((await readdir(output)).includes("blyss"));
      await rm(join(shared, "gone"));
    } finally {
      for (const name of ["linked", "again"]) await rm(join(shared, name));
      await rm(widgets);
      await rename(shared, widgets);
    }
  });

  test("never writes through a link in static/", async () => {
    await write("```{anywidget} near.mjs\n```\n");
    const twin = join(site, "static", "widgets");
    const before = await readdir(join(site, "lib"));
    try {
      for (const name of ["", "parts"]) {
        if (name) await mkdir(twin);
        await symlink(join(site, "lib"), join(twin, name), "junction");
        assert.equal(run(["build"]).stderr, `Cannot build with ${join("widgets", name)} and ${join("static", "widgets", name)}: ` +
          `both would be published at /widgets${name && `/${name}`}.\nRemove or rename one of them.\n`);
        await rm(join(twin, name));
      }
      const files = join(site, "static", "components", "blyss-files");
      await mkdir(join(files, ".."));
      for (const put of [() => symlink(join(site, "lib"), files, "junction"), () => writeFile(files, "A file.\n")]) {
        await put();
        assert.equal(run(["build"]).stderr, `Cannot build with ${join("static", "components", "blyss-files")}: ` +
          "Blyss writes files of its own at /components/blyss-files.\nRemove or rename it.\n");
        await rm(files);
      }
      assert.deepEqual(await readdir(join(site, "lib")), before);
    } finally {
      for (const path of [twin, join(site, "static", "components")]) await rm(path, { recursive: true, force: true });
    }
  });

  test("starts a relative path where it is set: in a block, in blyss.config.js or in the text of a component", async () => {
    const file = join(site, "blyss.config.js");
    const config = await readFile(file, "utf8");
    const own = config.replace(/^  components: \{$/m, '$&\n    componentAnywidget: { css: "./widgets/blyss/recipe/recipe.css" },\n    componentCover: { cover: "./nowhere.svg" },');
    assert.notEqual(own, config);
    await writeFile(file, own);
    const cover = join(site, "components", "componentCover");
    await mkdir(cover);
    await writeFile(join(cover, "componentCover.html"), '<img class="cover" src="{{cover}}" alt="{{hours}}">');
    // blyss.config.js sets the cover as well, but the component takes that of its text.
    await writeFile(join(cover, "componentCover.data.js"), 'export const directives = [{ name: "opening", options: ["hours"] }];\n' +
      'export default async ({ frontMatter, settings, urlOf }) => ({ cover: await urlOf("cover", frontMatter.cover), hours: (settings.hours ?? []).join(" and ") });\n');
    const texts = ["en", "de"].map(language => join(site, "_content", language, "components", "componentCover.md"));
    for (const path of texts) await writeFile(path, "---\ncover: ../../../static/scripts/still.js\n---\n");
    try {
      await write("```{anywidget} ./near.mjs\n```\n\n```{componentCover}\n```\n\n```{opening}\n---\nhours:\n  - nine\n  - ten\n---\n```\n");
      const result = run(["build"]);
      assert.equal(result.status, 0, result.stderr);
      const html = await page("en/pages/widgets");
      const [{ module, css }] = widgetsOf(html);
      assert.equal(css, "/widgets/blyss/recipe/recipe.css");
      assert.match(module, /^\/components\/blyss-files\/near-/);
      for (const hours of ["", "nine and ten"]) assert.ok(html.includes(`<img class="cover" src="/scripts/still.js" alt="${hours}">`), hours);
      // Another component can name a video that ends in .ts, or Javascript to download: neither has to run in a browser.
      await writeFile(join(site, "static", "scripts", "clip.ts"), "A video.\n");
      await writeFile(join(site, "static", "scripts", "sample.js"), 'import { useState } from "react";\n');
      for (const [index, name] of ["clip.ts", "sample.js"].entries()) await writeFile(texts[index], `---\ncover: ../../../static/scripts/${name}\n---\n`);
      const { ok, errors, warnings } = JSON.parse(run(["check", "--json"]).stdout);
      assert.ok(ok, JSON.stringify(errors));
      assert.deepEqual(warnings.filter(({ message }) => message.startsWith("It imports")), []);
    } finally {
      await writeFile(file, config);
      for (const path of [cover, ...texts]) await rm(path, { recursive: true });
      for (const name of ["clip.ts", "sample.js"]) await rm(join(site, "static", "scripts", name), { force: true });
    }
  });

  test("takes the widgets from directories.widgets, tells which files it looks for and adds the path of the website", async () => {
    const file = join(site, "blyss.config.js");
    const config = await readFile(file, "utf8");
    assert.ok(config.includes('widgets: "widgets"') && config.includes('baseUrl: "https://example.com"'));
    await mkdir(join(site, "src", "small"), { recursive: true });
    await writeFile(join(site, "src", "small", "own.mjs"), "export default { render() {} };\n");
    await writeFile(file, config.replace('widgets: "widgets"', 'widgets: "src/small"').replace('baseUrl: "https://example.com"', 'baseUrl: "https://example.com/docs"'));
    try {
      const data = { html: "<a href='/about/'>About</a>" };
      await write(`\`\`\`{anywidget} /widgets/own.mjs\n${JSON.stringify(data)}\n\`\`\`\n`);
      const result = run(["build"]);
      assert.equal(result.status, 0, result.stderr);
      const [widget] = widgetsOf(await page("en/pages/widgets"));
      assert.deepEqual([widget.module, JSON.parse(widget.data)], ["/docs/widgets/own.mjs", data]);
      assert.deepEqual(await readdir(join(site, "public", "widgets")), ["own.mjs"]);
      const files = [];
      await prepare(site, file, { onFile: path => files.push(path) });
      assert.deepEqual(files, [join(site, "static", "widgets", "own.mjs"), join(site, "src", "small", "own.mjs"), join(site, "widgets", "own.mjs")]);
      // The directory can also lie in static/, whose files keep their own URLs, or outside the website.
      const inside = await readFile(file, "utf8");
      for (const directory of ["static/small", `../${basename(site)}-small`]) {
        await rename(join(site, "src", "small"), join(site, directory));
        await writeFile(file, inside.replace('"src/small"', JSON.stringify(directory)));
        const { status, stderr } = run(["build"]);
        await rename(join(site, directory), join(site, "src", "small"));
        assert.equal(status, 0, stderr);
        assert.equal(widgetsOf(await page("en/pages/widgets"))[0].module, "/docs/widgets/own.mjs");
        assert.deepEqual(await readdir(join(site, "public", "widgets")), ["own.mjs"]);
      }
      // static/widgets/ is published with static/, also as a link.
      await symlink(join(site, "src", "small"), join(site, "static", "widgets"), "junction");
      await writeFile(file, inside.replace('"src/small"', '"static/widgets"'));
      const linked = run(["build"]);
      await rm(join(site, "static", "widgets"));
      assert.equal(linked.status, 0, linked.stderr);
      // A widget beside its text is found wherever the texts are.
      await write("```{anywidget} near.mjs\n```\n");
      const content = `../${basename(site)}-content`;
      await rename(join(site, "_content"), join(site, content));
      await writeFile(file, inside.replace('content: "_content"', `content: ${JSON.stringify(content)}`));
      const outside = run(["build"]);
      await rename(join(site, content), join(site, "_content"));
      assert.equal(outside.status, 0, outside.stderr);
    } finally {
      await writeFile(file, config);
    }
  });

  test("shows a diagram for the directive {mermaid} of MyST, and warns of its options that change nothing", async () => {
    await write("```mermaid\ngraph TD\n```\n\n```{mermaid}\n:label: fig-flow\n:title: Flow\ngraph TD\n```\n");
    const result = run(["build"]);
    assert.equal(result.status, 0, result.stderr);
    assert.ok(result.stdout.includes(`Warning: ${text}: Its {mermaid} directive has the MyST option "label", which Blyss ignores.\n`));
    const html = await page("en/pages/widgets");
    const [plain, titled] = [1, 2].map(id => html.slice(html.indexOf(`id="componentMermaid-${id}"`)).match(/<pre tabindex="0">([^<]*)<\/pre>\s*(?:<figcaption>([^<]*)<\/figcaption>\s*)?<\/figure>/).slice(1));
    assert.deepEqual([plain, titled], [["graph TD", undefined], ["graph TD", "Flow"]]);
    // Also of a directive that can have any other option, as it names none.
    const file = join(site, "components", "componentMermaid", "componentMermaid.data.js");
    const source = await readFile(file, "utf8");
    await writeFile(file, source.replace(/export const directives = \[[\s\S]*?\n\}\];/, 'export const directives = [{ name: "mermaid", ignores: ["label"] }];'));
    try {
      const { status, stdout } = run(["build"]);
      assert.deepEqual([status, stdout.includes('directive has the MyST option "label", which Blyss ignores.')], [0, true]);
    } finally {
      await writeFile(file, source);
    }
  });

  test("refuses directives of a component that are taken or described wrongly", async () => {
    await write("Text.\n");
    const file = join(site, "components", "componentMermaid", "componentMermaid.data.js");
    const source = await readFile(file, "utf8");
    const at = join("components", "componentMermaid", "componentMermaid.data.js");
    const shape = `Cannot build ${at}: its directives must be a list of the directives that the component serves, each with its name and, if it has them, ` +
      'arg, options and ignores, such as [{ name: "anywidget", arg: "module", options: ["css"] }].\n';
    try {
      for (const [directives, message] of [
        ['[{ name: "note" }]', `Cannot build ${at}: its directives name {note}, which is a directive of Blyss already.\n`],
        ['[{ name: "componentSlider" }]', `Cannot build ${at}: its directives name {componentSlider}, which is a directive of componentSlider already.\n`],
        ['[{ name: "anywidget" }]', `Cannot build ${at}: its directives name {anywidget}, which is a directive of componentAnywidget already.\n`],
        ['["mermaid"]', shape], ['[{ name: "a b" }]', shape], ['[{ name: "a", options: "css" }]', shape]
      ]) {
        await writeFile(file, source.replace(/export const directives = \[[\s\S]*?\n\}\];/, `export const directives = ${directives};`));
        assert.equal(run(["build"]).stderr, message, directives);
      }
      await writeFile(file, source.replace(/export const languages = .*;/, "export const languages = null;"));
      assert.match(run(["build"]).stderr, /^Cannot build .*: its languages must be a list/);
    } finally {
      await writeFile(file, source);
    }
  });
});

describe("the host of the widgets of the starter", () => {
  let Host;
  let modules;
  const observers = [];
  const errors = [];
  const settle = () => new Promise(resolve => setTimeout(resolve, 5));

  // The page of the widgets, as far as the script needs it.
  class Element {
    children = [];
    dataset = {};
    attributes = {};
    listeners = {};
    isConnected = false;
    prepend(child) { this.children.unshift(child); }
    append(child) { this.children.push(child); child.parent = this; }
    replaceChildren(...children) { this.children = children; }
    remove() { this.parent.children = this.parent.children.filter(child => child !== this); }
    setAttribute(name, value) { this.attributes[name] = value; }
    addEventListener(name, listener) { this.listeners[name] = listener; }
    attachShadow() { return this.shadowRoot = new Element(); }
    querySelector(selector) {
      return selector === "script" ? { textContent: this.data } : this.children.find(child => child.attributes.role === "alert");
    }
  }

  before(async () => {
    modules = await mkdtemp(join(tmpdir(), "blyss-host-"));
    Object.assign(globalThis, {
      HTMLElement: Element,
      customElements: { define: (_name, constructor) => { Host = constructor; } },
      document: { createElement: tag => Object.assign(new Element(), { tag }) },
      IntersectionObserver: class {
        constructor(callback) { this.callback = callback; observers.push(this); }
        observe() {}
        disconnect() { this.gone = true; }
      },
      reportError: error => errors.push(error.message)
    });
    await import(pathToFileURL(join(starter, "components", "componentAnywidget", "componentAnywidget.js")).href);
  });
  after(async () => {
    for (const name of ["HTMLElement", "customElements", "document", "IntersectionObserver", "reportError"]) delete globalThis[name];
    await rm(modules, { recursive: true, force: true });
  });

  // Puts a widget with the source of its module on the page and shows it, as once it comes near the window.
  let count = 0;
  async function place(source, { data = "{}", ...dataset } = {}) {
    const file = join(modules, `${++count}.mjs`);
    await writeFile(file, source);
    const module = pathToFileURL(file).href;
    await import(module); // so that the widget need not wait for its first load, however long that takes
    const widget = Object.assign(new Host(), { data, isConnected: true });
    Object.assign(widget.dataset, { module, class: "", css: "", error: "Sorry.", ...dataset });
    widget.connectedCallback();
    observers.at(-1).callback([{ isIntersecting: false }, { isIntersecting: true }]);
    await settle();
    return widget;
  }
  const leave = async widget => { widget.isConnected = false; widget.disconnectedCallback(); await settle(); };

  test("gives a module its model, its element and the signals, in the order of the specification", async () => {
    globalThis.log = [];
    const widget = await place(`export default async () => ({
      async initialize({ model, signal, host }) {
        await null; log.push("initialize", model.get("value"), host); signal.addEventListener("abort", () => log.push("abort"));
        return () => log.push("clean initialize");
      },
      async render({ model, el, signal, host }) {
        log.push("render", el.className, signal.aborted);
        for (const reference of ["anywidget:1", 1]) log.push(await host.getWidget(reference).catch(error => error.message));
        return () => log.push("clean render");
      }
    });`, { data: '{ "value": 3 }', class: "wide" });
    assert.deepEqual(log, ["initialize", 3, undefined, "render", "wide", false,
      "Blyss does not support widgets that use other widgets, such as anywidget:1.", '1 is no reference to a widget, such as "anywidget:<id>".']);
    // A widget that moves is back at once, and one that has gone cleans up, its view first.
    widget.disconnectedCallback();
    widget.connectedCallback();
    await settle();
    assert.equal(log.length, 8);
    await leave(widget);
    assert.deepEqual(log.slice(8), ["clean render", "abort", "clean initialize"]);
    delete globalThis.log;
  });

  // scripts/compare-widgets.js runs the same widgets in Myst.
  test("keeps to the part of the specification that the docs name", async () => {
    const directory = join(root, "test", "widgets");
    const names = (await readdir(directory)).filter(file => file.endsWith(".mjs")).map(file => file.slice(0, -4));
    assert.deepEqual(names.sort(), Object.keys(expected).sort());
    try {
      for (const name of names) {
        const widget = await place(await readFile(join(directory, `${name}.mjs`), "utf8"), { data: JSON.stringify(fixtureData) });
        assert.equal(widget.querySelector('[role="alert"]')?.textContent, undefined, name);
        await leave(widget);
        assert.deepEqual(globalThis.afm?.[name], expected[name].blyss, name);
      }
    } finally {
      delete globalThis.afm;
    }
  });

  test("tells the listeners of a model of each change, until they are off", async () => {
    globalThis.seen = [];
    await place(`export default { render({ model }) {
      const first = () => seen.push("first", model.get("a")); const second = () => seen.push("second");
      model.on("change:a", () => { throw new Error("broken listener"); }); model.on("change:a", first); model.on("change", second);
      model.set("a", 1); model.set("a", 1);
      model.off("change:a", first); model.set("a", 2); model.off(); model.set("a", 3); seen.push(model.get("a"));
    } };`);
    assert.deepEqual(seen, ["first", 1, "second", "second", 3]);
    assert.deepEqual(errors.splice(0), ["broken listener", "broken listener"]);
    delete globalThis.seen;
  });

  test("waits for the stylesheet, and shows a widget without one that cannot be loaded", async () => {
    globalThis.rendered = 0;
    const widget = await place("export default { render() { rendered++; } };", { css: "/a.css" });
    const [link] = widget.shadowRoot.children;
    assert.deepEqual([link.tag, link.rel, link.href, rendered], ["link", "stylesheet", "/a.css", 0]);
    link.listeners.error();
    await settle();
    assert.equal(rendered, 1);
    delete globalThis.rendered;
  });

  test("tells why a widget cannot be shown, cleans up, and starts afresh once it is back", async t => {
    const logged = t.mock.method(console, "error", () => {});
    globalThis.cleaned = 0;
    for (const [source, reason] of [
      ["export default { initialize: () => () => { cleaned++; }, render() { throw new Error('No light.'); } };", /^Sorry\. No light\.$/],
      ["export default {};", /^Sorry\. .*exports no widget/], ["export const render = 1;", /^Sorry\. .*exports no widget/]
    ]) {
      const widget = await place(source);
      const [alert] = widget.children;
      assert.match(alert.textContent, reason);
      assert.deepEqual([alert.attributes.role, widget.shadowRoot.children.map(child => child.tag)], ["alert", ["slot"]]);
      await leave(widget);
      widget.isConnected = true;
      widget.connectedCallback();
      observers.at(-1).callback([{ isIntersecting: true }]);
      await settle();
      assert.equal(widget.children.length, 1);
    }
    assert.equal(cleaned, 2);
    assert.equal(logged.mock.callCount(), 6);
    delete globalThis.cleaned;
  });

  test("leaves a component without a module empty", () => {
    const before = observers.length;
    const widget = Object.assign(new Host(), { data: "{}", isConnected: true });
    Object.assign(widget.dataset, { module: "", class: "", css: "", error: "" });
    widget.connectedCallback();
    assert.equal(observers.length, before);
  });

  test("does not show a widget that has gone before its module has loaded", async () => {
    globalThis.shown = 0;
    const file = join(modules, "slow.mjs");
    await writeFile(file, "await new Promise(resolve => setTimeout(resolve, 20));\nexport default () => { shown++; return { render() { shown++; } }; };");
    const widget = Object.assign(new Host(), { data: "{}", isConnected: true });
    Object.assign(widget.dataset, { module: pathToFileURL(file).href, class: "", css: "", error: "" });
    widget.connectedCallback();
    observers.at(-1).callback([{ isIntersecting: true }]);
    await leave(widget);
    // A report that was under way when the widget went changes nothing.
    const content = widget.shadowRoot.children;
    observers.at(-1).callback([{ isIntersecting: true }]);
    await new Promise(resolve => setTimeout(resolve, 40));
    assert.deepEqual([shown, widget.shadowRoot.children === content], [0, true]);
    delete globalThis.shown;
  });
});

describe("the solar system of the starter", () => {
  let positionOf;
  let timeOf;
  before(async () => ({ positionOf, timeOf } = await import(pathToFileURL(join(starter, "widgets", "blyss", "solar-system", "solar-system.mjs")).href)));
  const fromEarth = (name, time) => {
    const earth = positionOf("earth", time);
    return (name === "sun" ? [0, 0, 0] : positionOf(name, time)).map((value, axis) => value - earth[axis]);
  };
  // The angle between two bodies in the sky, in degrees.
  const between = (one, other, time) => {
    const [a, b] = [one, other].map(name => fromEarth(name, time));
    return Math.acos(a.reduce((sum, value, axis) => sum + value * b[axis], 0) / Math.hypot(...a) / Math.hypot(...b)) * 180 / Math.PI;
  };

  test("has the planets where they stood on dates that are known", () => {
    assert.ok(between("mercury", "sun", Date.parse("2019-11-11T15:20Z")) < .27, "the transit of Mercury of 2019");
    assert.ok(between("neptune", "sun", Date.parse("2011-08-22T23:00Z")) > 179, "the opposition of Neptune of 2011");
    const mars = Math.hypot(...fromEarth("mars", Date.parse("2003-08-27T10:00Z"))) * 149.5978707;
    assert.ok(Math.abs(mars - 55.76) < .2, `Mars in 2003, ${mars} million kilometres away`);
  });

  test("shows events at their very time, given with it or as a date alone", () => {
    // The Sun is half a degree wide in the sky: Venus is in front of it below about a quarter.
    const events = { "1982": time => {
      const angles = ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"].map(name => {
        const [x, y] = positionOf(name, time);
        return Math.atan2(y, x) * 180 / Math.PI + 360;
      }).sort((one, other) => one - other);
      return Math.max(...angles.map((angle, index) => (angles[index + 1] ?? angles[0] + 360) - angle)) > 180;
    }, "2012": time => between("venus", "sun", time) < .26, "2020": time => between("jupiter", "saturn", time) < .2 };
    for (const date of ["1982-03-10", "2012-06-06T01:30Z", "2020-12-21"]) assert.ok(events[date.slice(0, 4)](timeOf(date)), date);
    assert.ok(!events["2012"](timeOf("2012-06-06")), "at noon, the transit was over");
  });

  test("reads dates with and without a time, and names one that it cannot use", () => {
    assert.equal(timeOf("1969-07-20"), Date.UTC(1969, 6, 20, 12));
    assert.equal(timeOf("1969-07-20T20:17Z"), Date.UTC(1969, 6, 20, 20, 17));
    for (const wrong of ["21.12.2020", "2026-06-31", "2026-13-01", "2012-06-06T25:00Z", "2012-06-06T01:30", "1799-12-31", "2051-01-01", "", undefined]) {
      assert.throws(() => timeOf(wrong), error => error.message.startsWith(`The solar system has no date ${JSON.stringify(wrong)}`), String(wrong));
    }
  });
});

describe("the widget of the starter for 3D models", () => {
  let readModel;
  let addressOf;
  before(async () => ({ readModel, addressOf } = await import(pathToFileURL(join(starter, "widgets", "blyss", "model", "model.mjs")).href)));

  // A file of glTF with one triangle, in a node that moves it, turns it a quarter and mirrors it.
  const pack = (changes = {}) => {
    const binary = Buffer.alloc(80);
    [0, 0, 0, 2, 0, 0, 0, 4, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1].forEach((value, at) => binary.writeFloatLE(value, at * 4));
    [0, 1, 2].forEach((value, at) => binary.writeUInt16LE(value, 72 + at * 2));
    const json = {
      asset: { version: "2.0" }, scenes: [{ nodes: [0] }], buffers: [{ byteLength: 80 }],
      nodes: [{ translation: [10, 0, 0], children: [1] }, { rotation: [0, 0, Math.SQRT1_2, Math.SQRT1_2], scale: [1, 1, -1], mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }] }],
      materials: [{ pbrMetallicRoughness: { baseColorFactor: [1, 0, 0, 1], metallicFactor: 0 } }],
      bufferViews: [{ buffer: 0, byteLength: 72 }, { buffer: 0, byteOffset: 72, byteLength: 6 }],
      accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: "VEC3" }, { bufferView: 0, byteOffset: 36, componentType: 5126, count: 3, type: "VEC3" },
        { bufferView: 1, componentType: 5123, count: 3, type: "SCALAR" }], ...changes
    };
    let text = JSON.stringify(json);
    text = text.padEnd(Math.ceil(Buffer.byteLength(text) / 4) * 4);
    const chunk = (kind, content) => { const head = Buffer.alloc(8); head.writeUInt32LE(content.length, 0); head.writeUInt32LE(kind, 4); return Buffer.concat([head, content]); };
    const body = Buffer.concat([chunk(0x4e4f534a, Buffer.from(text)), chunk(0x004e4942, binary)]);
    const head = Buffer.alloc(12);
    [0x46546c67, 2, 12 + body.length].forEach((value, at) => head.writeUInt32LE(value, at * 4));
    return new Uint8Array(Buffer.concat([head, body])).buffer;
  };
  const rounded = values => [...values].map(value => Math.round(value * 1000) / 1000 + 0);

  test("places the points of a model as its nodes say", () => {
    const { parts: [part], middle, radius } = readModel(pack());
    assert.deepEqual(rounded(part.places), [10, 0, 0, 10, 2, 0, 6, 0, 0]);
    assert.deepEqual(rounded(part.normals), [0, 0, -1, 0, 0, -1, 0, 0, -1]);
    assert.deepEqual([...part.triangles], [0, 1, 2]);
    assert.deepEqual(part.colour, [1, 0, 0, 1]);
    assert.deepEqual([rounded(middle), rounded([radius])], [[8, 1, 0], [2.236]]);
  });
  test("separates the triangles of strips and fans", () => {
    const trianglesOf = mode => [...readModel(pack({
      meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 2, mode }] }], bufferViews: [{ buffer: 0, byteLength: 80 }, { buffer: 0, byteOffset: 72, byteLength: 8 }],
      accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: "VEC3" }, {}, { bufferView: 1, componentType: 5123, count: 4, type: "SCALAR" }]
    })).parts[0].triangles];
    assert.deepEqual(trianglesOf(5), [0, 1, 2, 1, 0, 2]); // the four corners are 0, 1, 2 and 0
    assert.deepEqual(trianglesOf(6), [0, 1, 2, 0, 2, 0]);
  });
  test("takes only the pictures that it shows, and places them as the file says", () => {
    const { parts: [part], pictures } = readModel(pack({
      meshes: [{ primitives: [{ attributes: { POSITION: 0, TEXCOORD_0: 1 }, material: 0 }] }],
      accessors: [{ bufferView: 0, componentType: 5126, count: 3, type: "VEC3" }, { bufferView: 0, componentType: 5126, count: 3, type: "VEC2" }],
      materials: [{ normalTexture: { index: 0 }, emissiveTexture: { index: 1 }, emissiveFactor: [1, 1, 1],
        pbrMetallicRoughness: { baseColorTexture: { index: 2, extensions: { KHR_texture_transform: { offset: [.5, 0], rotation: Math.PI / 2, scale: [3, 1] } } } } }],
      textures: [{ source: 0 }, { source: 1 }, { source: 2 }], images: [{ uri: "bumps.png" }, { bufferView: 0, mimeType: "image/png" }, { bufferView: 0, mimeType: "image/png" }]
    }));
    assert.deepEqual([[...pictures.keys()].sort(), part.picture, part.lamp], [[1, 2], 2, 1]);
    assert.deepEqual([rounded(part.lampCorners), rounded(part.corners)], [[0, 0, 0, 2, 0, 0], [.5, 0, 2.5, 0, .5, 0]]);
  });
  test("names what it cannot read", () => {
    assert.throws(() => readModel(new TextEncoder().encode("solid of an STL file, long enough").buffer), /no \.glb file/);
    assert.throws(() => readModel(pack({ extensionsRequired: ["KHR_draco_mesh_compression"] })), /KHR_draco_mesh_compression.*without compression/);
    assert.throws(() => readModel(pack({ buffers: [{ byteLength: 80, uri: "model.bin" }] })), /another file/);
    assert.throws(() => readModel(pack({ scenes: [{ nodes: [] }] })), /no surfaces/);
  });
  test("finds a file of the website, also below a path", () => {
    const at = base => addressOf("/assets/chair.glb", `${base}/widgets/blyss/model/model.mjs`);
    assert.equal(at("https://example.com"), "https://example.com/assets/chair.glb");
    assert.equal(at("https://example.com/docs"), "https://example.com/docs/assets/chair.glb");
    assert.equal(addressOf("https://other.example/chair.glb", "https://example.com/widgets/blyss/model/model.mjs"), "https://other.example/chair.glb");
  });
});
