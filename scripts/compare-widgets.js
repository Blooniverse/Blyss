#!/usr/bin/env node
// Runs the widgets of test/widgets/ in a website of Blyss and in one of Myst, with the same Markdown, and compares what
// each records with test/widgets/expected.js. It fails if one differs: then correct expected.js, and with it the docs
// that state the same, or the host of Blyss.
//
//   node scripts/compare-widgets.js
//
// Needs Google Chrome (CHROME names another binary of Chrome or Chromium) and an internet connection: npx fetches
// mystmd, and mystmd its theme. The version of mystmd is fixed below, but the theme is always the newest.
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { rmSync } from "node:fs";
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { isDeepStrictEqual } from "node:util";
import { data, expected } from "../test/widgets/expected.js";

const MYSTMD = "1.15.0";
const CHROME = process.env.CHROME ?? "/usr/bin/google-chrome";
const TYPES = { ".css": "text/css", ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".mjs": "text/javascript", ".svg": "image/svg+xml" };
const root = fileURLToPath(new URL("..", import.meta.url));
const fixtures = join(root, "test", "widgets");
const names = Object.keys(expected);
const running = []; // what stops each process that the script has started
const markdown = names.map(name => `\`\`\`{anywidget} /widgets/${name}.mjs\n${JSON.stringify(data)}\n\`\`\`\n`).join("\n");

function run(command, args, cwd) {
  const { status, error, stdout, stderr } = spawnSync(command, args, { cwd, encoding: "utf8" });
  if (status !== 0) throw error ?? new Error(`${command} ${args.join(" ")} failed:\n${stdout}${stderr}`);
}

async function copyWidgets(site) {
  await mkdir(join(site, "widgets"), { recursive: true });
  for (const name of names) await cp(join(fixtures, `${name}.mjs`), join(site, "widgets", `${name}.mjs`));
}

async function buildBlyss(site) {
  const cli = join(root, "bin", "blyss.js");
  run(process.execPath, [cli, "init", site], root);
  await copyWidgets(site);
  await writeFile(join(site, "_content", "en", "pages", "widgets.md"), `---\ntitle: Widgets\n---\n\n${markdown}`);
  run(process.execPath, [cli, "build"], site);
  return { files: join(site, "public"), path: "/en/pages/widgets/" };
}

async function buildMyst(site) {
  await copyWidgets(site);
  await writeFile(join(site, "myst.yml"), "version: 1\nproject:\n  title: Widgets\nsite:\n  template: book-theme\n");
  await writeFile(join(site, "index.md"), `# Widgets\n\n${markdown}`);
  await writeFile(join(site, "second.md"), "# Second\n\nText.\n");
  // The server of Myst, and not a website that it has built: only the server changes to another page in place and lets the
  // widgets go. A built website loads each page anew. Both show widgets with the same code.
  const [port, contentPort] = [await freePort(), await freePort()];
  const args = ["-y", `mystmd@${MYSTMD}`, "start", "--port", port, "--server-port", contentPort];
  const server = spawn("npx", args.map(String), { cwd: site, detached: true, stdio: ["ignore", "pipe", "pipe"] });
  const stop = () => { try { process.kill(-server.pid); } catch {} };
  running.push(stop);
  const origin = `http://localhost:${port}`;
  let log = "";
  for (const stream of [server.stdout, server.stderr]) stream.on("data", chunk => { log += chunk; });
  let failed;
  server.on("error", error => { failed = error; });
  for (let left = 240; !(await fetch(origin).then(response => response.ok, () => false)); left--) {
    if (failed || server.exitCode !== null || !left) {
      stop();
      throw failed ?? new Error(`mystmd did not start:\n${log}`);
    }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  // The theme names no version: mystmd fetches the newest commit of this repository.
  const { stdout } = spawnSync("git", ["ls-remote", "https://github.com/myst-templates/book-theme", "refs/heads/main"], { encoding: "utf8" });
  console.log(`mystmd ${MYSTMD} with myst-templates/book-theme at ${stdout?.slice(0, 7) || "an unknown commit"}`);
  return { origin, path: "/", stop };
}

async function freePort() {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  server.close();
  await once(server, "close");
  return port;
}

// Runs in Chrome, in a page around that of the widgets: waits for them, lets them go and sends what they recorded.
async function collect(path, waited) {
  const wait = time => new Promise(resolve => setTimeout(resolve, time));
  const until = async done => { for (let left = 200; left && !done(); left--) await wait(100); };
  const frame = document.querySelector("iframe");
  frame.src = path;
  await until(() => waited.every(name => frame.contentWindow.afm?.[name]));
  await wait(500);
  const page = frame.contentDocument;
  const { afm } = frame.contentWindow;
  const own = page.querySelectorAll("component-anywidget");
  // A page of Blyss never lets a widget go by itself, but its scripts can. The server of Myst changes to another page in place.
  if (own.length) for (const widget of own) widget.remove();
  else {
    page.querySelector('a[href="/second"]').click();
    await until(() => frame.contentWindow.location.pathname.startsWith("/second") && !page.querySelector(".myst-anywidget"));
  }
  await wait(500);
  // JSON has no undefined.
  await fetch("/results", { method: "POST", body: JSON.stringify(afm ?? {}, (_key, value) => (value === undefined ? "(undefined)" : value)) });
}

async function record({ files, origin, path }, host, folder) {
  let done;
  const results = new Promise(resolve => { done = resolve; });
  const waited = names.filter(name => expected[name][host].length);
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, "http://localhost");
    if (pathname === "/results") {
      done(JSON.parse(Buffer.concat(await request.toArray()).toString()));
      return response.end();
    }
    if (pathname === "/collect") {
      return response.writeHead(200, { "content-type": "text/html" }).end('<!doctype html><iframe style="width: 1200px; height: 7000px"></iframe>' +
        `<script type="module">(${collect})(${JSON.stringify(path)}, ${JSON.stringify(waited)}).catch(error => ` +
        'fetch("/results", { method: "POST", body: JSON.stringify({ error: String(error) }) }));</script>');
    }
    if (origin) {
      // The page of the widgets has to share its origin with the page around it.
      const answer = await fetch(origin + request.url).catch(() => undefined);
      if (!answer) return response.writeHead(502).end();
      return response.writeHead(answer.status, { "content-type": answer.headers.get("content-type") ?? "application/octet-stream" }).end(Buffer.from(await answer.arrayBuffer()));
    }
    const asked = join(files, decodeURIComponent(pathname));
    for (const file of extname(asked) ? [asked] : [join(asked, "index.html"), `${asked}.html`]) {
      const body = file.startsWith(files + sep) && await readFile(file).catch(() => undefined);
      if (body) return response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
    }
    response.writeHead(404).end();
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const flags = ["--headless", `--user-data-dir=${join(folder, `chrome-${host}`)}`, "--window-size=1280,8000", "--disable-gpu",
    "--disable-extensions", "--no-first-run", "--no-default-browser-check", "--disable-component-update"];
  // Chrome refuses to start its sandbox as root, as in a container.
  if (process.getuid?.() === 0) flags.push("--no-sandbox");
  const chrome = spawn(CHROME, [...flags, "--remote-debugging-port=0", `http://127.0.0.1:${server.address().port}/collect`], { stdio: "ignore" });
  running.push(() => chrome.kill());
  const ended = new Promise((_, reject) => {
    chrome.on("error", reject);
    chrome.on("exit", code => reject(new Error(`Chrome exited with ${code} before the widgets of ${host} were done.`)));
  });
  let timer;
  const late = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(`The widgets of ${host} took too long.`)), 90000); });
  try {
    const result = await Promise.race([results, ended, late]);
    if (result.error) throw new Error(`The page of ${host} failed: ${result.error}`);
    return result;
  } finally {
    clearTimeout(timer);
    ended.catch(() => {});
    if (chrome.exitCode === null && chrome.signalCode === null && chrome.pid) {
      chrome.kill();
      await once(chrome, "exit");
    }
    server.closeAllConnections();
    server.close();
  }
}

const missing = (await readdir(fixtures)).filter(file => file.endsWith(".mjs") && !expected[file.slice(0, -4)]);
if (missing.length) throw new Error(`test/widgets/expected.js lacks ${missing.join(", ")}.`);
const folder = await mkdtemp(join(tmpdir(), "blyss-compare-widgets-"));
// The server of Myst has a process group of its own, which an interrupt in the terminal does not reach.
for (const [name, code] of [["SIGINT", 130], ["SIGTERM", 143]]) process.once(name, async () => {
  for (const stop of running) stop();
  await new Promise(resolve => setTimeout(resolve, 1000)); // until they no longer write into the folder
  rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  process.exit(code);
});
try {
  const rows = {};
  let differ = 0;
  for (const [host, build] of [["blyss", buildBlyss], ["myst", buildMyst]]) {
    const site = await build(join(folder, host));
    let seen;
    try {
      seen = await record(site, host, folder);
    } finally {
      site.stop?.();
    }
    for (const name of names) {
      const wanted = expected[name][host].map(value => (value === undefined ? "(undefined)" : value));
      const same = isDeepStrictEqual(seen[name] ?? [], wanted);
      if (!same) differ++;
      (rows[name] ??= {})[host] = `${(seen[name] ?? []).join(", ") || "nothing"}${same ? "" : `; expected ${wanted.join(", ") || "nothing"}`}`;
    }
  }
  console.table(rows);
  console.log(differ ? `${differ} results differ from test/widgets/expected.js.` : "All results are as expected.");
  process.exitCode = differ ? 1 : 0;
} finally {
  await rm(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
