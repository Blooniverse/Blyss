---
title: Blyss entwickeln
description: Engine, Starter und Tests im Blyss-Repository bearbeiten.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 9
translationKey: blyss-development
tags: [blyss, github, javascript]
---

## Repository

Das Blyss-Repository enthält:

- `bin/` und `src/`: die Engine.
- `starters/lean/`: den gebündelten Starter, den `blyss init` in neue Websites kopiert.
- `test/`: die Tests.

Die `blyss.config.js` im Repository rendert den Starter zur Vorschau; Inhalte, statische Dateien, Vorlagen und Komponenten gehören in `starters/lean/` und nicht in die Repository-Wurzel.

Mit Node.js 24 oder neuer:

```bash
npm ci
npm run build
npm run start
npm run dev
npm run test
```

- `npm ci` installiert die Abhängigkeiten der Engine, wie `package-lock.json` sie nennt, und legt keine Website an.
- `npm run build` rendert den Starter in `public/`, das Git ignoriert.
- `npm run start` liefert diese Ausgabe aus, standardmäßig auf Port 3000.
- `npm run dev` erstellt sie samt Entwürfen, liefert sie aus und erstellt und lädt sie bei jeder Änderung neu.
- `npm run test` erstellt sie zunächst neu und führt dann die Tests aus.

Die Tests legen Websites im Ordner für temporäre Dateien an, meist `/tmp`, und löschen sie wieder. Schlagen sie mit `ENOSPC` fehl, ist dieser Ordner voll, etwa in einem Container mit kleinem `/tmp`. Nennen Sie in `TMPDIR` einen anderen:

```bash
mkdir -p ~/.cache/tmp
TMPDIR=~/.cache/tmp npm run test
```

`public/` ist generiert: Bearbeiten Sie es nie von Hand.

## Markdown-Abhängigkeiten

`src/build/markdown.js` liest Markdown, `src/build/directives.js` die Direktiven von Myst. Die Engine hat drei Abhängigkeiten:

- `marked` für Markdown. Getestet ist die Engine mit `marked` 18; Versionen vor 16.3.0 fehlen Hooks, die Formeln vor Markdown-Hervorhebung schützen.
- `temml` für MathML. Temml ist auf eine exakte Version festgelegt, da der Starter das zugehörige Stylesheet und die Schrift mitliefert. Nach einer Versionsänderung kopieren Sie `Temml-Local.css` und `Temml.woff2` aus `node_modules/temml/dist/` sowie `node_modules/temml/LICENSE` als `LICENSE.txt` nach `starters/lean/static/assets/temml/`; ein Test prüft, ob Stylesheet und Schrift übereinstimmen.
- `highlight.js` für Syntaxhervorhebung.

`myst-parser` und `markdown-it-dollarmath` sind optionale Peer-Abhängigkeiten mit exakten Versionen. Nur eine Website, die sie verlangt, erhält sie von npm; dieses Repository installiert sie als Entwicklungsabhängigkeiten. Mit ihnen lässt die experimentelle Option `markdown: "myst"` das Markdown von `myst-parser` lesen. `src/build/myst.js` macht aus dem Baum des Parsers die Tokens von `marked`, und nur ein Build mit der Option lädt dieses Modul. `scripts/compare-markdown.sh [Pfad/zur/Website]` erstellt eine Website mit beiden Parsern und vergleicht die Ausgabe. Ohne Pfad nimmt es den Starter, mit `--test` die Texte der Tests in `test/content/`. Der Job `build-myst` der CI führt dieses Skript mit `--test` aus, danach die Tests mit `myst-parser`. Die Tests des Starters behalten dort `marked`, sodass eine Änderung an seinen Texten den Job nicht scheitern lässt. Er ist nicht erforderlich, sodass ein Fehler der Option keinen Merge blockiert.

`esbuild` ist ebenfalls eine optionale Peer-Abhängigkeit mit exakter Version, weil seine Nebenversionen etwas brechen können. `src/build/widgets.js` macht damit die Module der [Widgets mit Quellen](/de/books/blyss/komponenten/widgets-mit-paketen/). Nur der Build einer Website mit solchen Widgets lädt diese Abhängigkeit.

Nur `src/build/libraries.js` nennt die drei Abhängigkeiten. Für eine Komponente, die Markdown im Browser liest, veröffentlicht `src/build/browser.js` unverändert `markdown.js` und die Module, die es importiert. Dazu kommt eine `libraries.js`, die Kopien der Bibliotheken nennt. Die veröffentlichten Module dürfen deshalb nichts verwenden, was nur Node.js hat; ein Test prüft ihre Importe.

Prüfen Sie Änderungen an der Engine zusammen mit dem Starter und beiden Sprachen. Hinweise zur Pflege einer erzeugten Website stehen unter [Installation](/de/books/blyss/installation/) und [Bereitstellung](/de/books/blyss/bereitstellung/).

Blyss wurde anfangs im August 2026 mit Unterstützung von Microsoft 365 Copilot entwickelt. Blooniverse und Github Copilot entwickeln es gemeinsam weiter.
