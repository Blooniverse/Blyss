#!/usr/bin/env bash
# Tests the theme for Myst in starters/lean/_authoring/desktop/blyss-myst-theme/: builds the website in test/myst-theme/site/
# with mystmd and with Jupyter Book 2, and checks the results. Needs the internet, as it installs the two in a temporary
# folder; they are no dependencies of Blyss.
#
# Usage, from the root of the repository:
#   scripts/test-myst-theme.sh            with the versions below
#   scripts/test-myst-theme.sh latest     with the newest versions
set -euo pipefail

mystmd=1.15.0
jupyter_book=2.2.0
if [ "${1:-}" = latest ]; then
  mystmd=latest
  jupyter_book=latest
fi

cd "$(dirname "$0")/.."
tools="$(mktemp -d)"
trap 'rm -rf "$tools"' EXIT
npm install --prefix "$tools" --no-audit --no-fund --silent "mystmd@$mystmd" "jupyter-book@$jupyter_book"
MYST_TOOLS="$tools" node --test test/myst-theme/theme.test.js
