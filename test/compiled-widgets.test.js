import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cp, mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, posix, sep } from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { useTestContent } from "./site.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const cli = join(root, "bin", "blyss.js");
const { peerDependencies } = JSON.parse(await readFile(join(root, "package.json"), "utf8"));

describe("the sources of widgets", () => {
  let site;
  const run = (args, node = []) => spawnSync(process.execPath, [...node, cli, ...args], { cwd: site, encoding: "utf8" });
  const put = async files => {
    for (const [file, text] of Object.entries(files)) {
      await mkdir(dirname(join(site, file)), { recursive: true });
      await writeFile(join(site, file), text);
    }
  };
  const text = join("_content", "en", "pages", "widgets.md");
  const show = (...blocks) => put({ [text]: `---\ntitle: Widgets\n---\n\n${blocks.map(block => `\`\`\`{anywidget} ${block}\n\`\`\`\n`).join("\n")}` });
  const page = async () => readFile(join(site, "public", "en", "pages", "widgets", "index.html"), "utf8");
  const urlsOf = html => [...html.matchAll(/ data-module="([^"]*)" data-css="([^"]*)"/g)].map(([, module, css]) => [module, css]);
  const published = async () => (await readdir(join(site, "public", "widgets"), { recursive: true, withFileTypes: true })).filter(entry => entry.isFile())
    .map(entry => join(entry.parentPath, entry.name).slice(join(site, "public", "widgets").length + 1).split(sep).join(posix.sep)).sort();
  const sources = {
    "widgets/one.jsx": 'import { greet } from "tiny";\nimport { who } from "./parts/who";\nimport { far } from "../lib/far.js";\nimport "./one.css";\n' +
      "export default { render: () => <b title={greet(who)}>{far}</b> };\n",
    "widgets/two.ts": 'import { greet } from "tiny";\nexport default { render: (): string => greet("Bob") };\n',
    "widgets/three.jsx": 'import { greet } from "tiny";\nexport default { render: () => greet(process.env.NODE_ENV), load: () => import("/assets/js/more.js") };\n',
    "widgets/four.tsx": 'import "tiny/dist/tiny.css";\n' + "type Size = number;\nexport default { render: (size: Size) => <i>{size}</i> };\n",
    "widgets/one.css": '@import "./parts/base.css";\nb { color: red; }\n',
    "widgets/parts/base.css": "b { margin: 0; background: url(/assets/a.svg); }\ni { background: url(../../assets/b.svg?v=1#c); }\nu { background: url(d.png); }\n",
    "widgets/parts/who.ts": 'export const who: string = "Ada";\n',
    "widgets/types.d.ts": 'declare module "tiny";\n',
    "widgets/done.mjs": "export default { render() {} }; // finished\n",
    "widgets/plain.js": 'import { text } from "./parts/text.js";\nexport default { render: () => text }; // finished as well\n',
    "widgets/parts/text.js": 'export const text = "plain";\n',
    "lib/far.js": 'export const far = "far";\n'
  };

  before(async () => {
    site = await mkdtemp(join(tmpdir(), "blyss-compiled-"));
    assert.equal(run(["init", "."]).status, 0);
    await useTestContent(site);
    // The widgets of the starter make room, and small packages stand in for those of npm.
    await rename(join(site, "widgets"), join(site, "starter-widgets"));
    await put({
      "node_modules/tiny/package.json": '{ "name": "tiny", "type": "module", "main": "index.js" }',
      "node_modules/tiny/index.js": "globalThis.tinyLoads = (globalThis.tinyLoads ?? 0) + 1;\nexport const greet = name => `Hello ${name}`;\n",
      "node_modules/tiny/dist/tiny.css": "b { background: url(img/dot.svg); }\n",
      "node_modules/tiny/dist/img/dot.svg": '<svg xmlns="http://www.w3.org/2000/svg"/>\n',
      "node_modules/react/package.json": '{ "name": "react", "type": "module", "exports": { "./jsx-runtime": "./jsx.js" } }',
      "node_modules/react/jsx.js": "export const jsx = (type, props) => ({ type, props });\nexport const jsxs = jsx;\n"
    });
  });
  after(() => rm(site, { recursive: true, force: true }));

  test("become modules that share what several of them import, and Javascript is published as it is", async () => {
    await put(sources);
    await show("/widgets/one.js\n:css: /widgets/one.css", "../../../widgets/two.js?v=1", "/widgets/three.js", "/widgets/four.js", "/widgets/done.mjs", "/widgets/plain.js");
    const result = run(["build"]);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(urlsOf(await page()), [["/widgets/one.js", "/widgets/one.css"], ["/widgets/two.js?v=1", ""], ["/widgets/three.js", ""],
      ["/widgets/four.js", ""], ["/widgets/done.mjs", ""], ["/widgets/plain.js", ""]]);
    const files = await published();
    const shared = files.filter(file => file.startsWith("blyss-shared/"));
    assert.ok(shared.length > 0);
    // No source, also of those in parts/: its other files are published, as a finished module or a text can name them.
    assert.deepEqual(files.filter(file => !shared.includes(file)), ["done.mjs", "four.css", "four.js", "one.css", "one.js", "parts/base.css", "parts/text.js", "plain.js", "three.js", "two.js"]);
    for (const name of ["done.mjs", "plain.js", "parts/text.js"]) {
      assert.equal(await readFile(join(site, "public", "widgets", name), "utf8"), sources[`widgets/${name}`]);
    }
    const css = await readFile(join(site, "public", "widgets", "one.css"), "utf8");
    assert.ok(css.includes("margin:0") && css.includes("color:red"), css);
    // Each URL leads from the published stylesheet to where it led from its source.
    assert.deepEqual([...css.matchAll(/url\("?([^")]*)/g)].map(([, url]) => url), ["/assets/a.svg", "../assets/b.svg?v=1#c", "parts/d.png"]);
    // The image of a package is published with it, as nothing else publishes it.
    const [, image] = /url\("?\.\/(blyss-shared\/dot-\w+\.svg)/.exec(await readFile(join(site, "public", "widgets", "four.css"), "utf8"));
    assert.equal(await readFile(join(site, "public", "widgets", image), "utf8"), '<svg xmlns="http://www.w3.org/2000/svg"/>\n');
    assert.match(await readFile(join(site, "public", "widgets", "three.js"), "utf8"), /import\("\/assets\/js\/more\.js"\)/);
    // Node.js runs the modules as a browser does.
    await put({ "public/package.json": '{ "type": "module" }' });
    const [one, two, three, four] = await Promise.all(["one", "two", "three", "four"].map(name =>
      import(pathToFileURL(join(site, "public", "widgets", `${name}.js`)).href).then(module => module.default)));
    assert.deepEqual([one.render(), two.render(), three.render(), four.render(3)],
      [{ type: "b", props: { title: "Hello Ada", children: "far" } }, "Hello Bob", "Hello production", { type: "i", props: { children: 3 } }]);
    assert.equal(globalThis.tinyLoads, 1);
    delete globalThis.tinyLoads;
  });

  test("become modules in a directory as well, if they are named after it", async () => {
    await put(sources);
    const nested = {
      "widgets/_shared/_shared.ts": 'export const mark: string = "!";\n',
      "widgets/own/six/six.jsx": 'import { mark } from "../../_shared/_shared";\nimport { label } from "./label";\nimport "./six.css";\nimport "../../parts/base.css";\nexport default { render: () => <p>{label + mark}</p> };\n',
      "widgets/own/six/label.ts": 'export const label: string = "six";\n',
      "widgets/own/six/six.css": "p { background: url(six.png); }\nq { background: url(../../../assets/c.svg); }\n",
      "widgets/own/six/six.d.ts": "export {};\n"
    };
    const [source, finished] = [join("widgets", "own", "six", "six.jsx"), join("widgets", "own", "six", "six.js")];
    try {
      await put(nested);
      await show("/widgets/own/six/six.js\n:css: /widgets/own/six/six.css", "/widgets/one.js");
      const result = run(["build"]);
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(urlsOf(await page()), [["/widgets/own/six/six.js", "/widgets/own/six/six.css"], ["/widgets/one.js", ""]]);
      assert.deepEqual((await published()).filter(file => /^(own|_shared)\//.test(file)), ["own/six/six.css", "own/six/six.js"]);
      // Each URL leads from the published stylesheet to the same file as from its source.
      const at = "https://example.com/widgets/own/six/six.css";
      const css = await readFile(join(site, "public", "widgets", "own", "six", "six.css"), "utf8");
      assert.deepEqual([...css.matchAll(/url\("?([^")]*)/g)].map(([, url]) => new URL(url, at).pathname).sort(),
        ["/assets/a.svg", "/assets/b.svg", "/assets/c.svg", "/widgets/own/six/six.png", "/widgets/parts/d.png"]);
      await put({ "public/package.json": '{ "type": "module" }' });
      const { default: six } = await import(pathToFileURL(join(site, "public", "widgets", "own", "six", "six.js")).href);
      assert.deepEqual(six.render(), { type: "p", props: { children: "six!" } });

      await show("/widgets/own/six/six.jsx");
      assert.equal(run(["build"]).stderr, `Cannot build ${text}: its {anywidget} block cannot use module "/widgets/own/six/six.jsx", ` +
        `which must be the path of the module that Blyss makes of ${source}: "/widgets/own/six/six.js".\n`);
      await put({ "widgets/own/six/six.js": 'import { greet } from "tiny";\nexport default { render: greet };\n' });
      assert.equal(run(["build"]).stderr, `Cannot build with ${source} and ${finished}: both would be published at /widgets/own/six/six.js.\nRemove or rename one of them.\n`);
      await rm(join(site, source));
      await show("/widgets/own/six/six.js");
      assert.deepEqual(JSON.parse(run(["check", "--json"]).stdout).warnings.filter(({ message }) => message.startsWith("It imports")), [{ file: finished,
        message: 'It imports "tiny", a package, which a browser cannot find by its name. ' +
          `Make it ${source}, which Blyss builds with its packages, and name /widgets/own/six/six.js in the text.` }]);
    } finally {
      await rm(join(site, "widgets", "own"), { recursive: true });
      await rm(join(site, "widgets", "_shared", "_shared.ts"));
    }
  });

  test("stop the build and the check with what is wrong and what helps", async () => {
    await put(sources);
    await show("/widgets/one.js");
    const one = join("widgets", "one.jsx");
    const cannot = message => `Cannot build ${text}: its {anywidget} block cannot use module ${message}.\n`;
    const importing = name => `import x from ${JSON.stringify(name)};\nexport default x;\n`;
    for (const [files, message, block] of [
      [{ "widgets/one.jsx": "export default <b>;\n" }, new RegExp(`^Cannot build ${RegExp.escape(one)}: .+\\n  \\d \\| .*\\n`)],
      [{ "lib/far.js": "export const far = ;\n" }, `Cannot build ${join("lib", "far.js")}: Unexpected ";"\n  1 | export const far = ;\n`],
      [{ "widgets/one.jsx": importing("@scope/none/part") }, `Cannot build ${one}: Could not resolve "@scope/none/part"\n  1 | import x from "@scope/none/part";\n` +
        "If it is a package of npm, install it in the website: npm install @scope/none\n"],
      [{ "widgets/one.jsx": importing("node:fs") }, `Cannot build ${one}: Could not resolve "node:fs"\n  1 | import x from "node:fs";\nIt is a module of Node.js, which a browser lacks.\n`],
      [{ "widgets/one.jsx": importing("@/none") }, `Cannot build ${one}: Could not resolve "@/none"\n  1 | import x from "@/none";\n`],
      [{ "widgets/one.jsx": importing("~/none") }, `Cannot build ${one}: Could not resolve "~/none"\n  1 | import x from "~/none";\n`],
      [{ "widgets/one.jsx": importing("./none") }, `Cannot build ${one}: Could not resolve "./none"\n  1 | import x from "./none";\n`],
      // Only an @import of a stylesheet can name a package.
      [{ "widgets/one.css": '@import "none/all.css";\n' }, `Cannot build ${join("widgets", "one.css")}: Could not resolve "none/all.css"\n  1 | @import "none/all.css";\n` +
        "If it is a package of npm, install it in the website: npm install none\n"],
      [{ "widgets/four.tsx": 'import "tiny/gap.css";\nexport default {};\n', "node_modules/tiny/gap.css": "b { background: url(none.svg); }\n" },
        `Cannot build ${join("node_modules", "tiny", "gap.css")}: Could not resolve "none.svg"\n  1 | b { background: url(none.svg); }\n`],
      // It counts for nothing that a stylesheet, which esbuild reads long before, names the image as well.
      [{ "widgets/four.tsx": 'import "tiny/dist/tiny.css";\nimport "./parts/1";\nexport default {};\n',
        ...Object.fromEntries(Array.from({ length: 20 }, (_, index) => [`widgets/parts/${index + 1}.js`, index < 19 ? `import "./${index + 2}";\n` : 'import "tiny/dist/img/dot.svg";\n'])) },
      `Cannot build ${join("widgets", "parts", "20.js")}: No loader is configured for ".svg" files: node_modules/tiny/dist/img/dot.svg\n  1 | import "tiny/dist/img/dot.svg";\n` +
        "Put an image or another file that a widget shows into static/, and name it by its URL.\n"],
      [{ "widgets/one.ts": "export default {};\n" }, `Cannot build with ${one} and ${join("widgets", "one.ts")}: both would be published at /widgets/one.js.\nRemove or rename one of them.\n`],
      [{ "widgets/one.js": "// finished\n" }, `Cannot build with ${one} and ${join("widgets", "one.js")}: both would be published at /widgets/one.js.\nRemove or rename one of them.\n`],
      // Names that differ only in case are one file on macOS and Windows.
      ...["ONE.js", "one.JS", "One.ts"].map(other => [{ [`widgets/${other}`]: "export default {};\n" },
        new RegExp(`^Cannot build with (?:${[[one, join("widgets", other)], [join("widgets", other), one]].map(pair => pair.map(RegExp.escape).join(" and ")).join("|")}): ` +
          "both would be published at /widgets/one\\.js, as macOS and Windows ignore the case of a name\\.\\nRemove or rename one of them\\.\\n$", "i")]),
      [{ "widgets/TWO.css": "i { color: red; }\n", "widgets/two.ts": 'import "./parts/base.css";\nexport default {};\n' },
        `Cannot build with ${join("widgets", "TWO.css")}: a widget imports a stylesheet, which would be published at /widgets/two.css as well, ` +
          "as macOS and Windows ignore the case of a name.\nRename the file.\n"],
      [{ "widgets/Two.css": "i { color: red; }\n", "widgets/two.ts": 'import "./Two.css";\nexport default {};\n' },
        `Cannot build with ${join("widgets", "Two.css")}: a widget imports a stylesheet, which would be published at /widgets/two.css as well, ` +
          "as macOS and Windows ignore the case of a name.\nRename the file.\n"],
      // A directory of static/ would keep its name, which the URL of a widget does not have, and so would one within it.
      ...[["static/Widgets/logo.svg", "static/Widgets", "widgets", "/widgets"], ["static/widgets/Parts/logo.svg", "static/widgets/Parts", "widgets/parts", "/widgets/parts"],
        ["static/widgets/Done.MJS", "static/widgets/Done.MJS", "widgets/done.mjs", "/widgets/done.mjs"]].map(([file, taken, other, place]) => [{ [file]: "Taken.\n" },
        `Cannot build with ${join(...other.split("/"))} and ${join(...taken.split("/"))}: both would be published at ${place}, ` +
          "as macOS and Windows ignore the case of a name.\nRemove or rename one of them.\n"]),
      [{ "static/widgets/ONE.js": "// taken\n" }, `Cannot build with ${join("static", "widgets", "ONE.js")}: Blyss writes files of its own at /widgets/one.js, ` +
        "as macOS and Windows ignore the case of a name.\nRemove or rename it.\n"],
      [{ "static/widgets/one.js": "// taken\n" }, `Cannot build with ${join("static", "widgets", "one.js")}: Blyss writes files of its own at /widgets/one.js.\nRemove or rename it.\n`],
      [{ "widgets/two.css": "i { color: red; }\n", "widgets/two.ts": 'import "./parts/base.css";\nexport default {};\n' },
        `Cannot build with ${join("widgets", "two.css")}: a widget imports a stylesheet, which would be published at /widgets/two.css as well.\nRename the file.\n`],
      // Another widget imports the stylesheet that this one would replace.
      [{ "widgets/three.css": "i { color: red; }\n", "widgets/three.jsx": 'import "./parts/base.css";\nexport default {};\n', "widgets/two.ts": 'import "./three.css";\nexport default {};\n' },
        `Cannot build with ${join("widgets", "three.css")}: a widget imports a stylesheet, which would be published at /widgets/three.css as well.\nRename the file.\n`],
      [{ "widgets/blyss-shared": "A file in the place of a directory.\n" },
        /^Cannot build with widgets.blyss-shared: Blyss writes a file of its own at \/widgets\/blyss-shared\/.+\.js\.\nRemove or rename it\.\n$/],
      [{ "widgets/one.js/done.mjs": "// a directory in the place of a file\n" },
        `Cannot build with ${join("widgets", "one.js", "done.mjs")}: Blyss writes a file of its own at /widgets/one.js.\nRemove or rename it.\n`],
      ...["_content/en/pages/beside.tsx", "static/assets/beside.jsx"].map(file => [{ [file]: "export default {};\n" },
        cannot(`"/${file.replace("static/", "")}", which must be the path of a module that a browser can run, which ${join(...file.split("/"))} is not: ` +
          "Blyss makes modules for browsers only of sources in directories.widgets, outside static/"), `/${file.replace("static/", "")}`]),
      [{}, cannot(`"/widgets/one.jsx", which must be the path of the module that Blyss makes of ${one}: "/widgets/one.js"`), "/widgets/one.jsx"],
      [{}, cannot(`"/widgets/parts/who.ts", which must be the path of a widget: ${join("widgets", "parts", "who.ts")} is only for other sources to import. ` +
        "Blyss makes modules of the sources directly in widgets/, and of one named after its directory, such as counter/counter.jsx"), "/widgets/parts/who.ts"]
    ]) {
      await put(files);
      if (block) await show(block);
      const { status, stderr } = run(["build"]);
      assert.equal(status, 1, stderr);
      if (message instanceof RegExp) assert.match(stderr, message);
      else assert.equal(stderr, message);
      for (const file of Object.keys(files)) if (!(file in sources)) await rm(join(site, file));
      await rm(join(site, "widgets", "one.js"), { recursive: true, force: true });
      for (const name of ["Widgets", "widgets"]) await rm(join(site, "static", name), { recursive: true, force: true });
      await put(sources);
      await show("/widgets/one.js");
    }
    await show("/widgets/one.js");
    // A file of an earlier output, copied into widgets/, is in the place of one that the build makes.
    assert.equal(run(["build"]).status, 0);
    await cp(join(site, "public", "widgets", "blyss-shared"), join(site, "widgets", "blyss-shared"), { recursive: true });
    assert.match(run(["build"]).stderr, /^Cannot build with widgets.blyss-shared.chunk-\w+\.js: Blyss writes a file of its own at \/widgets\/blyss-shared\/chunk-\w+\.js\.\nRemove or rename it\.\n$/);
    await rm(join(site, "widgets", "blyss-shared"), { recursive: true });
    await put({ "lib/far.js": "\nexport const far = ;\n", "widgets/two.ts": "export default {;\n" });
    const { errors } = JSON.parse(run(["check", "--json"]).stdout);
    assert.deepEqual(errors.map(({ file, line }) => [file, line]).sort(), [[join("lib", "far.js"), 2], [join("widgets", "two.ts"), 1]]);
    await put(sources);
    await put({ "widgets/two.ts": "export default { a: 1, a: 2 };\n" });
    const { ok, warnings } = JSON.parse(run(["check", "--json"]).stdout);
    assert.deepEqual([ok, warnings.filter(({ file }) => file === join("widgets", "two.ts")).length], [true, 1]);
    await put(sources);
  });

  test("need esbuild, which a website without them does not", async () => {
    // Node.js cannot find the package, as in a website that has not installed it.
    const hide = `import { registerHooks } from "node:module";
registerHooks({ resolve(specifier, context, next) {
  if (specifier === "esbuild") throw Object.assign(new Error("Cannot find package 'esbuild' imported from " + context.parentURL), { code: "ERR_MODULE_NOT_FOUND" });
  return next(specifier, context);
} });`;
    const without = ["--import", `data:text/javascript,${encodeURIComponent(hide)}`];
    await put(sources);
    await show("/widgets/one.js");
    assert.equal(run(["build"], without).stderr, "Cannot build the widgets in widgets/: esbuild, which makes modules of their sources, is not installed.\n" +
      `Install it in the website with:\n  npm install --save-exact esbuild@${peerDependencies.esbuild}\n`);
    for (const file of Object.keys(sources)) if (/^widgets\/[^/]+\.(?:jsx|tsx?)$/.test(file) && !file.endsWith(".d.ts")) await rm(join(site, file));
    // Whatever else is wrong is told first, so that nobody installs esbuild in vain.
    await put({ "widgets/one.jsx": sources["widgets/one.jsx"], "widgets/one.js": "// finished\n" });
    assert.match(run(["build"], without).stderr, /^Cannot build with widgets.one\.jsx and widgets.one\.js: both /);
    for (const name of ["one.jsx", "one.js"]) await rm(join(site, "widgets", name));
    await show("/widgets/done.mjs", "/widgets/plain.js");
    const result = run(["build"], without);
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(await published(), ["done.mjs", "one.css", "parts/base.css", "parts/text.js", "plain.js"]);
  });

  test("are what a finished module that imports a package should be, which a warning tells", async () => {
    await put(sources);
    const packaged = name => `import { a } from "./parts/text.js";\nimport {\n  greet\n} from ${JSON.stringify(name)};\nexport default { render: () => greet("Eve") };\n`;
    const warned = () => JSON.parse(run(["check", "--json"]).stdout).warnings.filter(({ message }) => message.startsWith("It imports"));
    const warning = (file, name) => ({ file, message: `It imports "${name}", a package, which a browser cannot find by its name. ` +
      `Make it ${join("widgets", "packaged.jsx")}, which Blyss builds with its packages, and name /widgets/packaged.js in the text.` });
    await show("/widgets/packaged.js", "./packaged.mjs", "/widgets/packaged.js");
    await put({ "widgets/packaged.js": packaged("tiny"), "_content/en/pages/packaged.mjs": '/* A library */"use client";export{a}from"./a.js";import"@scope/tiny/part.js";export default {};\n' });
    assert.deepEqual(warned(), [warning(join("widgets", "packaged.js"), "tiny"), warning(join("_content", "en", "pages", "packaged.mjs"), "@scope/tiny/part.js")]);
    await put({ "widgets/packaged.js": `// A widget\n${packaged("tiny")}`.replaceAll("\n", "\r\n"), "_content/en/pages/packaged.mjs": "export default {};\n" });
    assert.deepEqual(warned(), [warning(join("widgets", "packaged.js"), "tiny")]);
    // What a browser finds, and what is no import.
    await put({ "widgets/packaged.js": packaged("https://example.org/tiny.js"), "_content/en/pages/packaged.mjs":
      'import "/assets/js/a.js";\nexport * from "../b.js";\n// import "tiny";\nexport const from = "tiny";\nexport default { render: () => "import x from" + "tiny" };\n' });
    assert.deepEqual(warned(), []);
    await put({ "widgets/packaged.js": 'export default {\n  // The value comes from "value" in the text.\n  render() {}\n};\n', "_content/en/pages/packaged.mjs":
      'export class Clock {\n  // Adapted from "clock" of the old website\n}\nexport const speed = 3 // taken from "Physics for all"\nexport default {};\n' });
    assert.deepEqual(warned(), []);
    await put({ "widgets/packaged.js": '/*\nimport { useState } from "react";\n*/\nimport {\n  a // from "tiny"\n} from "./parts/text.js";\nexport default {};\n',
      "_content/en/pages/packaged.mjs": 'const sample = `\nimport { html } from "lit";\n`;\nexport default { sample };\n' });
    assert.deepEqual(warned(), []);
    // The text stays as it is once the file is a source.
    await show("/widgets/packaged.js");
    await put({ "widgets/packaged.jsx": packaged("tiny").replace(/^.*\n/, "") });
    await rm(join(site, "widgets", "packaged.js"));
    assert.deepEqual(warned(), []);
    assert.equal(run(["build"]).status, 0);
    assert.deepEqual(urlsOf(await page()), [["/widgets/packaged.js", ""]]);
  });

  test("can be in another directory, and their URLs get the path of the website", async () => {
    const file = join(site, "blyss.config.js");
    const config = await readFile(file, "utf8");
    await rm(join(site, "widgets"), { recursive: true });
    await put({ "src/small/five.jsx": "export default { render: () => <u /> };\n" });
    const changed = config.replace('widgets: "widgets"', 'widgets: "src/small"').replace('baseUrl: "https://example.com"', 'baseUrl: "https://example.com/docs"');
    assert.notEqual(changed, config);
    await writeFile(file, changed);
    try {
      await show("/widgets/five.js", "../../../src/small/five.js");
      const result = run(["build"]);
      assert.equal(result.status, 0, result.stderr);
      assert.deepEqual(urlsOf(await page()), [["/docs/widgets/five.js", ""], ["/docs/widgets/five.js", ""]]);
      assert.deepEqual(await published(), ["five.js"]);
    } finally {
      await writeFile(file, config);
    }
  });
});
