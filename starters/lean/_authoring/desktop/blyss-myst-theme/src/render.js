// Writes the website for "myst build --html" and "jupyter book build --html": Myst runs this with the address of its content
// server, the folder of the output and the path below which the website is hosted.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, relative, sep } from "node:path";
import { encodePath } from "./html.js";
import { createPages, themeFiles } from "./pages.js";
import { filesOfDrafts, loadSite } from "./site.js";

const { CONTENT_CDN: server, BUILD_DIRECTORY: output, BASE_URL = "" } = process.env;
const warn = message => console.warn(`⚠️  ${message}`);

async function write(url, content) {
  const file = join(output, ...(url.endsWith("/") ? `${url}index.html` : url).split("/"));
  // An address with ".." would leave the folder.
  if (relative(output, file).split(sep)[0] === "..") throw new Error(`The address ${url} leaves the website.`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, content);
}

try {
  if (!server || !output) throw new Error("Myst runs this theme: use it with site.template in myst.yml.");
  const site = await loadSite(server);
  const warned = new Set();
  const pages = createPages(site, { basePath: BASE_URL.replace(/\/+$/, ""), warn: message => { if (!warned.has(message)) warn(message); warned.add(message); } });
  for (const [url, content] of [...themeFiles(), ...pages]) await write(url, content);
  // The images and downloads of the authors.
  const unpublished = filesOfDrafts(site);
  for (const url of site.files.filter(file => !unpublished.has(file))) {
    const response = await fetch(`${server}${encodePath(url)}`);
    if (response.ok) await write(url, Buffer.from(await response.arrayBuffer()));
    else warn(`Myst has no file ${url} (${response.status}).`);
  }
  console.log(`📄 Wrote ${[...pages.keys()].filter(url => url.endsWith("/")).length} pages with the Blyss theme`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
