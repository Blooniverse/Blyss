// Renders the media of the hero player of the starter: two videos, their posters and two images, from the scenes in
// scripts/hero-media/scenes/, so that anyone can make them again, exactly.
//
// Usage, from the root of the Blyss repository:
//   node scripts/hero-media/render.js [name…]
//
// Without a name, it renders every item of ITEMS. It writes the videos to starters/lean/static/assets/media/blyss/ and
// the images and posters to starters/lean/static/assets/img/blyss/. A scene draws inline SVG and sets every attribute
// from the time alone with window.render(t), and window.timing tells the duration of its video and the time of its
// image. Each frame is a screenshot of headless Chrome that ffmpeg encodes; an image is the scene's SVG at one time,
// with its texts turned into outlines, so that it needs no fonts.
//
// Needs Google Chrome (CHROME names another binary of Chrome or Chromium), ffmpeg with libx264 and an internet
// connection: it downloads the fonts from Google Fonts and opentype.js from npm into a temporary folder, which it
// removes at the end. None of them is a dependency of Blyss.

import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { once } from "node:events";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, resolve, sep } from "node:path";

const SCENES = resolve("scripts/hero-media/scenes");
const VIDEOS = "starters/lean/static/assets/media/blyss";
const IMAGES = "starters/lean/static/assets/img/blyss";
const CHROME = process.env.CHROME ?? "/usr/bin/google-chrome";
const WIDTH = 1280;
const HEIGHT = 720;
const FPS = 30;
const IMAGE_BUDGET = 40_000;
const OPENTYPE = "opentype.js@1.3.4";
const FONTS = {
  "Fira Sans Condensed": "Fira+Sans+Condensed:wght@400;600;700",
  "Fira Mono": "Fira+Mono:wght@400;700",
  "STIX Two Text": "STIX+Two+Text:ital@0;1",
};

// A video starts at the constant rate factor crf, the lowest that fits its budget in bytes when it was last tuned,
// and takes a higher one if a changed scene makes it too large.
const ITEMS = [
  { name: "markdown-to-website", video: { crf: 12, budget: 300_000 }, image: true },
  { name: "markdown-plus", image: true },
  { name: "write-preview-publish", video: { crf: 14, budget: 600_000 }, image: true },
  { name: "local-control", image: true },
];

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".ttf": "font/ttf" };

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
      const file = `${fonts.size}.ttf`;
      writeFileSync(join(folder, file), Buffer.from(await (await fetch(url)).arrayBuffer()));
      fonts.set(`${family}/${style}/${weight}`, { id: `f${fonts.size}`, family, style, weight, file, font: opentype.loadSync(join(folder, file)) });
    }
  }
  return fonts;
}

// Serves the scenes, as a browser loads ES modules only over HTTP, and the fonts under /fonts/.
async function serve(folder) {
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    const [root, name] = path.startsWith("/fonts/") ? [folder, path.slice(7)] : [SCENES, path.slice(1)];
    const file = resolve(root, name);
    let body;
    try {
      if (file.startsWith(root + sep)) body = readFileSync(file);
    } catch {}
    if (body) response.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(body);
    else response.writeHead(404).end();
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return server;
}

async function launch(folder) {
  const flags = [
    "--headless", "--remote-debugging-port=0", `--user-data-dir=${join(folder, "chrome")}`, `--window-size=${WIDTH},${HEIGHT}`,
    "--hide-scrollbars", "--force-color-profile=srgb", "--font-render-hinting=none", "--disable-gpu", "--disable-extensions",
    "--no-first-run", "--no-default-browser-check", "--disable-component-update", "--mute-audio",
  ];
  // Chrome refuses to start its sandbox as root, as in a container.
  if (process.getuid?.() === 0) flags.push("--no-sandbox");
  const chrome = spawn(CHROME, [...flags, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  const url = await new Promise((resolveUrl, reject) => {
    let log = "";
    chrome.stderr.on("data", (chunk) => {
      log += chunk;
      const match = log.match(/DevTools listening on (ws:\/\/\S+)/);
      if (match) resolveUrl(match[1]);
    });
    chrome.on("error", reject);
    chrome.on("exit", (code) => reject(new Error(`Chrome exited with ${code} before it listened:\n${log}`)));
  });
  return { chrome, url };
}

// A connection to one page of Chrome over the DevTools protocol.
async function connect(url) {
  const socket = new WebSocket(url);
  await new Promise((done, reject) => {
    socket.addEventListener("open", done, { once: true });
    socket.addEventListener("error", () => reject(new Error(`no connection to Chrome at ${url}`)), { once: true });
  });
  const pending = new Map();
  const listeners = new Set();
  let sessionId;
  let next = 0;
  // Rejects once Chrome or its page is gone: every wait for an answer races it, as no answer would come any more.
  let fail;
  const broken = new Promise((_, reject) => (fail = reject));
  broken.catch(() => {});
  socket.addEventListener("close", () => fail(new Error("Chrome closed the connection")));
  listeners.add(({ method }) => method === "Inspector.targetCrashed" && fail(new Error("the page crashed in Chrome")));
  socket.addEventListener("message", ({ data }) => {
    const message = JSON.parse(data);
    if (message.id === undefined) {
      for (const listener of listeners) listener(message);
      return;
    }
    const { resolve: done, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(`${message.error.message} (${message.error.code})`));
    else done(message.result);
  });
  const send = (method, params = {}) => Promise.race([broken, new Promise((done, reject) => {
    pending.set(++next, { resolve: done, reject });
    socket.send(JSON.stringify({ id: next, method, params, sessionId }));
  })]);
  const { targetId } = await send("Target.createTarget", { url: "about:blank" });
  ({ sessionId } = await send("Target.attachToTarget", { targetId, flatten: true }));
  const errors = [];
  listeners.add(({ method, params }) => {
    if (method === "Runtime.exceptionThrown") errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text);
  });
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: false });

  const evaluate = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
    return result.value;
  };
  const open = async (address) => {
    const loaded = new Promise((done) => {
      const listener = ({ method }) => method === "Page.loadEventFired" && (listeners.delete(listener), done());
      listeners.add(listener);
    });
    errors.length = 0;
    await send("Page.navigate", { url: address });
    await Promise.race([broken, loaded]);
    if (errors.length) throw new Error(`${address}: ${errors.join("\n")}`);
  };
  const screenshot = async () => Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64");
  // Closes Chrome itself, which then removes the files that it keeps in the system's temporary folder; a signal leaves
  // them there.
  const close = () => {
    pending.set(++next, { resolve() {}, reject() {} });
    socket.send(JSON.stringify({ id: next, method: "Browser.close" }));
  };
  return { evaluate, open, screenshot, close };
}

// Waits until Chrome has closed, and ends it with a signal if it does not close over the protocol.
async function quit(chrome, page) {
  if (chrome.exitCode !== null || chrome.signalCode !== null) return;
  const exit = once(chrome, "exit");
  page?.close();
  const timer = setTimeout(() => chrome.kill(), page ? 5000 : 0);
  await exit;
  clearTimeout(timer);
}

// Loads a scene and its fonts, and returns its timing.
async function load(page, base, name, fonts) {
  await page.open(`${base}/${name}.html`);
  const faces = [...fonts.values()].map(({ family, style, weight, file }) => ({ family, style, weight, url: `/fonts/${file}` }));
  return page.evaluate(`Promise.all(${JSON.stringify(faces)}.map(async ({ family, style, weight, url }) =>
    document.fonts.add(await new FontFace(family, \`url(\${url})\`, { style, weight }).load())))
    .then(() => document.fonts.ready).then(() => window.timing)`);
}

// Renders the frame at time t, once the browser has laid it out.
async function frame(page, t) {
  await page.evaluate(`render(${t}); new Promise((done) => requestAnimationFrame(() => done()))`);
  return page.screenshot();
}

// x264 encodes the same frames into the same bytes only with the same number of threads, whatever the processors. Level
// 4.0, which the decoders of phones accept too, has it use fewer reference frames than veryslow would.
function encode(frames, crf, file) {
  const ffmpeg = spawn("ffmpeg", [
    "-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
    "-an", "-c:v", "libx264", "-preset", "veryslow", "-tune", "animation", "-crf", String(crf), "-threads", "4", "-level:v", "4.0",
    "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
    "-color_primaries", "bt709", "-color_trc", "bt709", "-colorspace", "bt709", "-color_range", "tv",
    "-movflags", "+faststart", "-map_metadata", "-1", "-fflags", "+bitexact", file,
  ], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((resolveExit, reject) => {
    ffmpeg.on("error", reject);
    ffmpeg.stdin.on("error", reject);
    ffmpeg.on("exit", (code) => (code === 0 ? resolveExit() : reject(new Error(`ffmpeg exited with ${code}`))));
  });
  for (const png of frames) ffmpeg.stdin.write(png);
  ffmpeg.stdin.end();
  return done;
}

async function video(page, name, { duration }, { crf, budget }, folder) {
  const frames = [];
  for (let index = 0; index < Math.round(duration * FPS); index++) frames.push(await frame(page, index / FPS));
  const hash = createHash("sha256");
  for (const png of frames) hash.update(png);
  const draft = join(folder, `${name}.mp4`);
  for (let rate = crf; rate <= 51; rate++) {
    await encode(frames, rate, draft);
    const { size } = statSync(draft);
    if (size > budget) continue;
    const target = join(VIDEOS, `${name}.mp4`);
    writeFileSync(target, readFileSync(draft));
    console.log(`ok: ${target}, ${frames.length} frames (sha256 ${hash.digest("hex").slice(0, 16)}), crf ${rate}, ${size} bytes`);
    return;
  }
  throw new Error(`${name}.mp4 does not fit in ${budget} bytes`);
}

// Leaves out what the time hides and the definitions that nothing uses any more, then serialises the SVG.
const SERIALISE = `(() => {
  const svg = document.querySelector("svg");
  for (const node of svg.querySelectorAll("[display=none]")) node.remove();
  for (let pruned = true; pruned;) {
    pruned = false;
    for (const node of svg.querySelectorAll("defs [id]")) {
      const outside = svg.outerHTML.replace(node.outerHTML, "");
      if (outside.includes("#" + node.id + ")") || outside.includes("#" + node.id + '"')) continue;
      node.remove();
      pruned = true;
    }
  }
  return new XMLSerializer().serializeToString(svg);
})()`;

const attribute = (attributes, name) => attributes.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];
const decode = (text) => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&amp;/g, "&");

// Turns each <text> into a group of glyphs, each a <use> of a path defined once, as scripts/showcase/outline.js does.
function outline(markup, fonts) {
  const glyphs = new Map();
  const families = new Set();
  const body = markup.replace(/<text\b([^>]*)>([^<]*)<\/text>/g, (element, attributes, content) => {
    const family = attribute(attributes, "font-family").match(/^\s*'?([^',]+)/)[1];
    const key = `${family}/${attribute(attributes, "font-style") ?? "normal"}/${attribute(attributes, "font-weight") ?? "400"}`;
    if (!fonts.has(key)) throw new Error(`no font for ${key}: ${content}`);
    const { id, font } = fonts.get(key);
    families.add(family);
    const size = Number(attribute(attributes, "font-size"));
    const em = font.unitsPerEm;
    const list = font.stringToGlyphs(decode(content));
    const uses = [];
    let pen = 0;
    list.forEach((glyph, index) => {
      if (glyph.index === 0) throw new Error(`${family} has no glyph for a character of ${content}`);
      const name = `${id}g${glyph.index}`;
      const path = glyph.getPath(0, 0, em).toPathData(0);
      if (path) {
        glyphs.set(name, path);
        uses.push(`<use href="#${name}"${pen ? ` x="${Math.round(pen)}"` : ""}/>`);
      }
      const next = list[index + 1];
      pen += glyph.advanceWidth + (next ? font.getKerningValue(glyph, next) : 0);
    });
    const width = pen * size / em;
    const anchor = attribute(attributes, "text-anchor");
    const x = Number(attribute(attributes, "x") ?? 0) - (anchor === "end" ? width : anchor === "middle" ? width / 2 : 0);
    const y = Number(attribute(attributes, "y") ?? 0);
    const kept = attributes.replace(/\s(x|y|font-[a-z]+|text-anchor|transform)="[^"]*"/g, "");
    const transform = [attribute(attributes, "transform"), `translate(${+x.toFixed(2)} ${+y.toFixed(2)}) scale(${+(size / em).toPrecision(5)})`];
    return `<g${kept} transform="${transform.filter(Boolean).join(" ")}">${uses.join("")}</g>`;
  });
  const definitions = [...glyphs].map(([name, path]) => `<path id="${name}" d="${path}"/>`).join("");
  return { markup: body.replace(/<defs\b([^>]*)>/, (open) => open + definitions), families: [...families] };
}

// The lines of an SVG, one element on each, indented by its depth; an outlined SVG holds no text between its tags.
function indent(markup) {
  let depth = 0;
  return markup.match(/<[^>]+>/g).map((tag) => {
    if (tag.startsWith("</")) depth--;
    const line = "  ".repeat(depth) + tag;
    if (!tag.startsWith("</") && !tag.endsWith("/>")) depth++;
    return line;
  });
}

async function image(page, name, { still }, fonts) {
  await page.evaluate(`render(${still})`);
  const { markup, families } = outline(await page.evaluate(SERIALISE), fonts);
  const lines = indent(markup);
  if (families.length) {
    const list = families.length > 1 ? `${families.slice(0, -1).join(", ")} and ${families.at(-1)}` : families[0];
    // The notice opens the <svg> element: it follows the line of its start tag.
    lines.splice(1, 0, `  <!-- The glyphs are outlines of the typefaces ${list}, licensed under the SIL Open Font License 1.1. -->`);
  }
  const svg = `${lines.join("\n")}\n`;
  if (/<text\b|@font-face|href="(?!#)/.test(svg)) throw new Error(`${name}.svg keeps a text, a font or an external reference`);
  const size = Buffer.byteLength(svg);
  if (size > IMAGE_BUDGET) throw new Error(`${name}.svg has ${size} bytes, more than ${IMAGE_BUDGET}`);
  const target = join(IMAGES, `${name}.svg`);
  writeFileSync(target, svg);
  console.log(`ok: ${target}, ${size} bytes`);
}

const names = process.argv.slice(2);
const items = names.length ? ITEMS.filter(({ name }) => names.includes(name)) : ITEMS;
if (items.length < names.length) throw new Error(`unknown item; the items are ${ITEMS.map(({ name }) => name).join(", ")}`);

const folder = mkdtempSync(join(tmpdir(), "blyss-hero-media-"));
let server;
let browser;
let page;
try {
  // npm runs in the folder, so that no path goes through the shell that Windows needs for npm.cmd.
  writeFileSync(join(folder, "package.json"), "{}");
  execFileSync("npm", ["install", "--no-audit", "--no-fund", "--silent", OPENTYPE], { cwd: folder, stdio: "inherit", shell: process.platform === "win32" });
  const opentype = createRequire(join(folder, "package.json"))("opentype.js");
  const fonts = await download(folder, opentype);
  server = await serve(folder);
  browser = await launch(folder);
  page = await connect(browser.url);
  mkdirSync(VIDEOS, { recursive: true });
  mkdirSync(IMAGES, { recursive: true });
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const item of items) {
    const timing = await load(page, base, item.name, fonts);
    if (item.video) await video(page, item.name, timing, item.video, folder);
    // The image last, as serialising it removes nodes from the scene.
    if (item.image) await image(page, item.name, timing, fonts);
  }
} finally {
  if (browser) await quit(browser.chrome, page);
  server?.close();
  rmSync(folder, { recursive: true, force: true });
}
