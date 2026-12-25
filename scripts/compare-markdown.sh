#!/usr/bin/env bash
# Builds a website with each reader of its Markdown, marked and the experimental myst-parser (see src/build/myst.js),
# times both builds and compares their output, leaving out the copies of the libraries for the browser, which differ anyway.
# Its argument is the directory of the website, by default the root of this repository, which builds the starter;
# that website keeps the output of the build with marked.
set -euo pipefail
blyss=$(cd "$(dirname "$0")/.." && pwd)/bin/blyss.js
cd -- "${1:-$(dirname "$0")/..}"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
public=$(node --input-type=module -e "
  const { pathToFileURL } = await import('node:url');
  const { default: config } = await import(pathToFileURL(process.cwd() + '/blyss.config.js').href);
  console.log(config.directories?.public ?? 'public');
")
for reader in myst marked; do
  start=$(node -p "Date.now()")
  BLYSS_MARKDOWN=$reader node "$blyss" build >"$out/$reader.log"
  echo "$reader, $(( $(node -p "Date.now()") - start )) ms: $(tail -n 1 "$out/$reader.log")"
  cp -r -- "$public" "$out/$reader"
  rm -rf "$out/$reader/components/blyss-renderer/libraries"
done
if diff -rq "$out/marked" "$out/myst" >"$out/files"; then
  echo "The output is the same."
else
  echo "$(wc -l <"$out/files") files differ:"
  diff -r "$out/marked" "$out/myst" || true
  exit 1
fi
