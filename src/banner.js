import { readFileSync } from "node:fs";

const logo = [
  "██████╗ ██╗   ██╗   ██╗███████╗███████╗",
  "██╔══██╗██║   ╚██╗ ██╔╝██╔════╝██╔════╝",
  "██████╔╝██║    ╚████╔╝ ███████╗███████╗",
  "██╔══██╗██║     ╚██╔╝  ╚════██║╚════██║",
  "██████╔╝███████╗ ██║   ███████║███████║",
  "╚═════╝ ╚══════╝ ╚═╝   ╚══════╝╚══════╝",
];

// Greets a person at a terminal with the logo and the package; a pipe or a log gets only the messages.
// Synchronous, so that the server is still set up in the turn in which it starts to listen.
export function greet() {
  if (!process.stdout.isTTY) return;
  const { name, version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  const lines = [...logo, "", `NPM package: ${name} ${version}`];
  const width = Math.max(...lines.map(line => line.length));
  console.log([
    "",
    `╭${"─".repeat(width + 4)}╮`,
    ...lines.map(line => `│  ${line.padEnd(width)}  │`),
    `╰${"─".repeat(width + 4)}╯`,
    ""
  ].join("\n"));
}
