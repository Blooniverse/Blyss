---
title: Warum Blyss
---

#### Markdown++
- **Datenvisualisierung**: Umfangreiche Diagramme – mit [Flowchart.js](https://flowchart.js.org/), [Mermaid](https://mermaid.js.org/) und sogar [Vega-Lite](https://vega.github.io/vega-lite/).
- **Multimedia-Player**: Videos, Klänge, Bilder und Texte in einer Wiedergabeliste, dazu Video- und Audioplayer – lokale und entfernte Dateien, HLS- und DASH-Streams, Youtube und Vimeo nach Zustimmung, in der Seite oder in einem Overlay.
- **Formeln**: LaTeX in Markdown wird zu MathML in HTML – mit [Temml.org](https://temml.org/).
- **Syntaxhervorhebung**: Unterstützt fast 200 Sprachen – mit [Highlight.js](https://highlightjs.org/).
- **Hinweise und Abbildungen**: Hinweise, Bilder und Abbildungen als [Myst](https://mystmd.org/)-Direktiven sowie Github Alerts.
- **Aufgabenlisten**: `- [x]` und `- [ ]` als Checkboxen.
- **Labels, Nummern und Referenzen**: Nummerierte Abbildungen und Formeln sowie Referenzen, die ihren Text selbst ergänzen.
- **Fußnoten**: `[^footnote]`
- **Kompatibilität**: [Marktext.me](https://marktext.me), [Obsidian.md](https://obsidian.md) usw.

#### Inhalte
- **3 Inhaltstypen**: Dokument, Seite, Beitrag.
    - Beliebig viele Bücher, jedes mit eigener Navigation.
    - `draft: true` im Front Matter.
    - Inhalte im Browser bearbeiten mit [Decap CMS](https://decapcms.org/) oder [Tina](https://tina.io/).
- **KI-Co-Authoring**: Wechsel von Mensch und Agent als zugeschriebene, datierte `{contribution}`-Blöcke.
- **Kombinierbar**: Markdown-Komponenten und ihre Fragmente lassen sich überall verwenden.
- **Gestaltbar**: Blyss bringt einen schlanken Starter mit.
- **Konfigurierbar**: Über blyss.config.js und das Markdown der Komponenten.
- **Mehrsprachig**: EN/DE sind die Voreinstellung und lassen sich erweitern.
- **AIO & SEO**: Semantischer RDF-Graph (Resource Description Framework) als JSON-LD, dazu eine klassische sitemap.xml.
- **RSS-Feeds**: RSS-XML-Feeds der Beiträge jeder Sprache und der Dokumente jedes Buchs.

#### Lokale Kontrolle und Sicherheit
> [!IMPORTANT]
> - **Local-first**: Volle Kontrolle für alle, die entwickeln und schreiben. Ideal für Git-basierte Workflows.
> - **Cybersicherheit**:
>     - 0 (NULL) Abhängigkeiten im Node.js-Server!
>     - 3 (DREI) Abhängigkeiten in der Build-Engine: `highlight.js`, `marked`, `temml` (und keine weiteren Abhängigkeiten)!
- **Bibliotheks-API**: `import { build, check, createContent } from "@blooniverse/blyss"`.
- **Server**: Live-Vorschau und Checks. 
    - Änderungen werden live im Browser nachgeführt – automatisch.
    - Inhaltsprüfung (samt Entwürfen) – mit JSON-Berichten für Agenten und Skripte.
