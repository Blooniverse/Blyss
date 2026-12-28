import { cp, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// The content of the website that the tests build: small, in both languages, and with every component. The tests take
// their expectations from it rather than from the starter, whose texts can thus change without breaking a test.
export const content = fileURLToPath(new URL("content", import.meta.url));

// Gives a website that blyss init has just made this content in place of that of the starter, and keeps the rest:
// the configuration, the templates, the components, the widgets and the static files.
export async function useTestContent(site) {
  const directory = join(site, "_content");
  for (const name of await readdir(directory)) await rm(join(directory, name), { recursive: true });
  await cp(content, directory, { recursive: true });
}
