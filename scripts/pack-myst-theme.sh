#!/usr/bin/env bash
# Packs the theme for Myst in starters/lean/_authoring/desktop/myst-theme/ for websites of Myst and Jupyter Book 2 that have
# no Blyss: blyss-myst-theme.zip, and its plugin, blyss-myst-plugin.mjs, which Myst loads on its own. They hold what is
# committed. cd-prod-publish-npm.yml attaches both to each release.
#
# Usage, from the root of the repository:
#   scripts/pack-myst-theme.sh <folder>
set -euo pipefail

mkdir -p "$1"
folder="$(cd "$1" && pwd)"
cd "$(dirname "$0")/.."
theme=starters/lean/_authoring/desktop/myst-theme
git archive --format=zip --add-file=LICENSE --output="$folder/blyss-myst-theme.zip" "HEAD:$theme"
git show "HEAD:$theme/plugin/blyss.mjs" > "$folder/blyss-myst-plugin.mjs"
