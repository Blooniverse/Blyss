---
title: "Blyss 1.0.0: die erste Version auf npm"
description: Blyss 1.0.0 bringt den mehrsprachigen Static-Site-Generator auf npm, mit zweisprachigem Starter, Büchern, Formeln, Komponenten und Co-Authoring mit KI-Agenten.
datePublished: 2026-11-29
author: Blyss SSG
translationKey: 261129-blyss-release-v1-0-0
tags: [Blyss]
---

Blyss 1.0.0 ist die erste Version von Blyss auf npm, als [`@blooniverse/blyss`](https://www.npmjs.com/package/@blooniverse/blyss), und auf [Github](https://github.com/Blooniverse/Blyss/releases/tag/v1.0.0). Blyss macht aus Markdown eine statische Website, in so vielen Sprachen, wie Sie brauchen; Englisch und Deutsch sind schon dabei. Dafür genügen Node.js 24 oder neuer und drei Pakete, die selbst keine Abhängigkeiten haben: marked, Temml und highlight.js.

## Eine Website anlegen

```bash
npx @blooniverse/blyss@latest init meine-website
cd meine-website
npm install
npm run build
npm run start
```

Öffnen Sie dann `http://localhost:3000`. [Installation und Einstieg](/de/books/blyss/installation/) erklärt jeden Schritt.

## Was 1.0.0 bringt

- **Ein zweisprachiger Starter**: `blyss init` kopiert eine vollständige Website auf Englisch und Deutsch, mit Seiten, Beiträgen, Schlagwörtern, einer Sitemap und einem Buch über Blyss. Eine [weitere Sprache](/de/books/blyss/konfiguration/#sprachen) braucht ihren Eintrag in `blyss.config.js` und ihre Inhalte.
- **Befehle für Autorinnen, Autoren und Agenten**: `blyss new` legt einen Entwurf mit gültigem Front Matter an, `blyss check` meldet alle fehlerhaften Dateien auf einmal, auch als JSON, und `blyss serve --watch` baut bei jeder Änderung neu und lädt die offenen Seiten neu.
- **Bücher**: [Bücher](/de/books/blyss/verfassen/buecher/) fassen Dokumente zusammen, mit Navigation, Inhaltsverzeichnis und Pager.
- **Markdown und mehr**: LaTeX-Formeln, die der Build in MathML umsetzt, Fußnoten, hervorgehobener Code sowie Hinweisboxen, Abbildungen, Labels und Referenzen wie in Myst. Mehr dazu in [Markdown und mehr](/de/books/blyss/markdown-und-mehr/).
- **Komponenten**: Eine [Komponente](/de/books/blyss/komponenten/) bringt ihre Vorlage, ihr Stylesheet und ihr Skript mit, und ein Block im Markdown gibt jedem ihrer Vorkommen einen eigenen Text und eigene Einstellungen. So zeigt der Starter Diagramme von Mermaid, flowchart.js und Vega-Lite und auf seinen Startseiten eine Live-Demo von Markdown.
- **Co-Authoring mit KI-Agenten**: Die Direktive `{contribution}` zeigt bei jedem Wechsel von Mensch und Agent, wer was geschrieben hat, und `AGENTS.md` sagt einem Agenten, wie er an der Website arbeitet. Mehr dazu in [Agentisches Co-Authoring](/de/books/blyss/agentisches-co-authoring/).
- **Hosting**: Der Build schreibt einfache Dateien nach `public/`, auch für eine Website unterhalb eines Pfads, etwa als Projektseite auf Github Pages, und der Starter bringt eine Konfiguration für Azure Static Web Apps mit. Mehr dazu in [Veröffentlichung](/de/books/blyss/bereitstellung/).

## Von Blyss 0.9

Eine Website, die mit Blyss 0.9 entstanden ist, braucht Änderungen: `content/` heißt jetzt `_content/`, Seiten erscheinen unterhalb von `/<sprache>/pages/`, und Dollarzeichen beginnen Formeln, um nur einige zu nennen. Das [Changelog von 1.0.0](https://github.com/Blooniverse/Blyss/blob/main/CHANGELOG.md#100--2026-11-29) führt sie alle unter "Breaking changes" auf. Lesen Sie es, bevor Sie aktualisieren.
