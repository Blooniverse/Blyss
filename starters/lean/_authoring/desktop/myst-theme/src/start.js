// Shows the website for "myst start" and "jupyter book start": it renders what the content server of Myst has, anew after each
// change, and tells the open pages to reload.
import { createServer } from "node:http";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createPages, themeFiles } from "./pages.js";
import { loadSite } from "./site.js";

const { CONTENT_CDN_PORT: contentPort, PORT = "3000", HOST = "localhost", BASE_URL = "" } = process.env;
const basePath = BASE_URL.replace(/\/+$/, "");
const server = `http://${HOST}:${contentPort}`;
const types = { html: "text/html", css: "text/css", js: "text/javascript", json: "application/json", xml: "application/xml", txt: "text/plain" };
const script = '<script>new EventSource("/blyss-theme/reload").onmessage = () => location.reload();</script>'.replace('"/blyss', `"${basePath}/blyss`);

const theme = themeFiles();
const listeners = new Set();
let pages;
function load() {
  if (pages) return pages;
  const loading = loadSite(server).then(site => createPages(site, { basePath, script, withDrafts: true, warn: message => console.log(`⚠️  ${message}`) }));
  // A failure is tried again at the next request, unless a change has already started a new attempt.
  loading.catch(() => { if (pages === loading) pages = undefined; });
  return pages = loading;
}

// Myst sends RELOAD once it has read a change.
function listen() {
  const socket = new WebSocket(`ws://${HOST}:${contentPort}/socket`);
  socket.addEventListener("message", ({ data }) => {
    if (JSON.parse(data).type !== "RELOAD") return;
    pages = undefined;
    for (const response of listeners) response.write("data: reload\n\n");
  });
  socket.addEventListener("close", () => setTimeout(listen, 1000).unref());
  socket.addEventListener("error", () => {});
}
listen();

createServer(async (request, response) => {
  const send = (status, type, content) => response.writeHead(status, { "content-type": type, "cache-control": "no-store" }).end(request.method === "HEAD" ? undefined : content);
  try {
    const { pathname, search } = new URL(request.url, "http://localhost");
    const path = basePath && pathname.startsWith(`${basePath}/`) ? pathname.slice(basePath.length) : pathname;
    if (path === "/blyss-theme/reload") {
      response.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" }).write("\n");
      listeners.add(response);
      request.on("close", () => listeners.delete(response));
      return;
    }
    const files = await load();
    const address = decodeURIComponent(path);
    const file = theme.get(address) ?? files.get(address);
    if (file !== undefined) return send(200, `${types[address.endsWith("/") ? "html" : address.split(".").at(-1)] ?? "application/octet-stream"}; charset=utf-8`, file);
    if (files.has(`${address}/`)) return response.writeHead(302, { location: `${basePath}${encodeURI(address)}/${search}` }).end();
    // The rest are files of the authors, such as an image; a video needs its ranges to seek.
    const headers = request.headers.range ? { range: request.headers.range } : {};
    const left = new AbortController();
    response.on("close", () => left.abort());
    const found = await fetch(`${server}${path}`, { headers, method: request.method === "HEAD" ? "HEAD" : "GET", signal: left.signal });
    if (found.status === 404) return send(404, "text/html; charset=utf-8", files.get(`/${address.split("/")[1]}/404.html`) ?? files.get("/404.html"));
    const passed = ["content-type", "content-length", "content-range", "accept-ranges"].filter(name => found.headers.has(name)).map(name => [name, found.headers.get(name)]);
    response.writeHead(found.status, Object.fromEntries(passed));
    if (!found.body) return response.end();
    await pipeline(Readable.fromWeb(found.body), response);
  } catch (error) {
    if (response.destroyed) return; // a visitor who has left, such as one who seeks in a video
    console.error(error.message);
    if (!response.headersSent) send(500, "text/plain; charset=utf-8", error.message);
  }
}).listen(Number(PORT), HOST, () => console.log(`Blyss theme on http://${HOST}:${PORT}`));
