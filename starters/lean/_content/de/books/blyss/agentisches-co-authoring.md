---
title: Agentisches Co-Authoring
description: Wie ein Mensch und ein KI-Agent einen Text gemeinsam schreiben, in Wechseln, die die Seite zuschreibt und datiert.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: blyss-agentic-co-authoring
tags: [co-authoring, ki, json-ld]
---

Schreiben ein Mensch und ein KI-Agent gemeinsam einen Text, zeigt dieser, wer was geschrieben hat: Jeder *Wechsel* ist ein `{contribution}`, der nennt, wer ihn verfasst hat, und wann.



## Wechsel von Mensch und Agent

`{contribution}` ist eine eigene Direktive von Blyss, in der Form der [Direktiven](/de/books/blyss/verfassen/markdown-wuerze/#direktiven) von Myst:

````markdown
:::{contribution}
:by: human
:author: Ada
:date: 2026-11-26
Welcher Static Site Generator passt zu einer kleinen mehrsprachigen Website?
:::

:::{contribution}
:by: agent
:author: Claude
:date: 2026-11-27
Einer, der jede Sprache in eigenen Markdown-Dateien hält.
:::
````

:::{contribution}
:by: human
:author: Ada
:date: 2026-11-26
Welcher Static Site Generator passt zu einer kleinen mehrsprachigen Website?
:::

:::{contribution}
:by: agent
:author: Claude
:date: 2026-11-27
Einer, der jede Sprache in eigenen Markdown-Dateien hält.
:::

- `:by:` ist Pflicht: `human` oder `agent`. Die Bezeichnungen `contributionHuman` und `contributionAgent` der Sprache benennen die Art.
- `:author:` nennt, wer den Wechsel verfasst hat. `:date:` datiert den Wechsel, etwa `2026-11-26`. Das Datum kann auch Uhrzeit und Zeitzone enthalten, etwa `2026-11-26T09:30:00+01:00` oder `2026-11-26T08:30:00Z`.
- Ein Label in der Zeile darüber, `(name)=`, lässt einen anderen Wechsel darauf verlinken; siehe [Labels und Nummern](/de/books/blyss/verfassen/labels-nummern-referenzen/#labels).
- Das JSON-LD der Seite nennt die Menschen als ihre `contributor`, jeden als `Person`, und die Agenten in `prov:wasAttributedTo`. Ein Mensch ohne Namen ist der Herausgeber der Website.

Hat ein Agent einen ganzen Text verfasst? Nennen Sie ihn im Front Matter, mit [`by: agent`](/de/books/blyss/verfassen/seiten-und-beitraege/#verfassende) neben seinem `name` in `authors`.

### Herkunft für Programme

Schema.org erwartet als `contributor` eine Person oder eine Organisation, keinen KI-Agenten. Die [Provenance Ontology (PROV-O)](https://www.w3.org/TR/prov-o/), ein Vokabular des World Wide Web Consortium (W3C), hat eine Klasse für Agenten. Ein Agent ist deshalb außer einer `SoftwareApplication` auch ein `prov:SoftwareAgent`, und der Text nennt ihn in `prov:wasAttributedTo`. Das gilt für die Agenten der Wechsel und für jene in `authors`.

`provenance: true` in `site` von `blyss.config.js` beschreibt die Wechsel genauer:

- **Menschen** stehen neben `contributor` auch in `prov:wasAttributedTo`.
- **Jeder Wechsel** wird zu einem Teil des Textes (`hasPart`) und nennt, wer ihn verfasst hat. Sein Datum ist `dateCreated`. Ein Datum mit Uhrzeit ist auch `prov:generatedAtTime`. Die `url` eines Wechsels mit Label führt zu diesem Wechsel.

Derselbe Name steht innerhalb einer Seite für dieselbe Person oder denselben Agenten, nicht aber über Seiten hinweg. Eine Seite ohne Agenten nutzt allein Schema.org, solange die Einstellung fehlt. Die Seite selbst sieht in beiden Fällen gleich aus.



## Der Ablauf in Wechseln

Der Starter bereitet eine Website auf das Schreiben mit Agenten vor, mit Dateien, die Blyss weder liest noch veröffentlicht:

- `AGENTS.md` sagt einem Agenten, wie er an der Website arbeitet. Er fügt seine Wechsel unter dem letzten an und ändert nie einen anderen. Eine neue Seite belässt er als [Entwurf](/de/books/blyss/verfassen/seiten-und-beitraege/#entwürfe). Fertig ist er erst, wenn [`npx blyss check --json`](/de/books/blyss/installation/#befehle) `"ok": true` meldet.
- `_authoring/` enthält das Material hinter den Seiten: den Styleguide `style-guide.md` und das Glossar `glossary.md` mit den Begriffen in jeder Sprache. In `briefs/` enthält es ein *Briefing* pro Inhalt: die Aufgabe, die ein Mensch einem Agenten gibt.
- `.github/workflows/ci-dev-check-content.yml` führt `blyss check` für jeden Pull Request aus. Dort fällt auf, wenn ein Wechsel den Build brechen würde.

Ein Text wächst dann in Wechseln:

1. Ein Mensch schreibt ein Briefing oder beginnt einen Beitrag mit `npx blyss new post --lang de "Ein Titel"` und schreibt den ersten Wechsel, mit `:by: human`.
2. Ein Agent fügt in einem eigenen Git-Branch einen Wechsel mit `:by: agent` an, führt `npx blyss check --json` aus und öffnet einen Pull Request.
3. Der Mensch prüft die Änderungen und die Vorschau von `npm run dev`, die die Entwürfe zeigt. Dann antwortet er in einem eigenen Wechsel oder bittet um Änderungen.
4. Ist der Text fertig, entfernt der Mensch `draft: true` und führt den Pull Request zusammen. Die Seite zeigt dann bei jedem Wechsel, wer ihn verfasst hat.

Git hält fest, wer was wann geändert hat. Jeder Pull Request bewahrt die Diskussion eines Wechsels.
