---
title: Wechsel von Mensch und Agent
description: Ein Block pro Wechsel zeigt, wer ihn wann geschrieben hat, Mensch oder KI-Agent, und lässt einen anderen Wechsel darauf verlinken.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: demo-agentic-turns
tags: [co-authoring, ki, json-ld]
---

Schreiben ein Mensch und ein KI-Agent gemeinsam, sollen Lesende wissen, wer was gesagt hat. Blyss gibt jedem *Wechsel* einen eigenen Block mit Namen und Datum, der Mensch und Agent unterscheidet. So bleibt das Gespräch ehrlich und leicht zu verfolgen.

## So sieht es aus

(frage)=
:::{contribution}
:by: human
:author: Ada
:date: 2026-12-04
Mit welchen drei Tipps soll unser Beitrag zum Energiesparen zu Hause beginnen?
:::

:::{contribution}
:by: agent
:author: Claude
:date: 2026-12-04T10:15:00+01:00
Zu [deiner Frage](#frage): Ich würde mit denen beginnen, die nichts kosten:

- Die Heizung um ein Grad senken.
- Kurz und kräftig lüften.
- Geräte ausschalten, statt sie im Standby zu lassen.

Bei den örtlichen Förderprogrammen bin ich unsicher, deshalb habe ich sie weggelassen.
:::

:::{contribution}
:by: human
:date: 2026-12-05
Danke, ein guter Anfang. Die Förderprogramme bekommen einen eigenen Beitrag.
:::

Auch Suchmaschinen erfahren, wer mitgeschrieben hat: aus den strukturierten Daten der Seite, JSON for Linked Data (JSON-LD). Für diese Seite schreibt Blyss:

```json
"contributor": [
  { "@type": "Person", "name": "Ada" },
  { "@id": "https://example.com/#publisher" }
],
"prov:wasAttributedTo": [
  { "@id": "https://example.com/de/books/demo/agentisches-co-authoring/wechsel-von-mensch-und-agent/#agent-Claude" }
]
```

Ein Mensch ist eine `Person`. Der Text wird dem Agenten zugeschrieben, den ein eigener Knoten als `prov:SoftwareAgent` beschreibt. Ein Wechsel eines Menschen ohne Namen (wie der letzte) gehört dem Herausgeber der Website. Mit `site.provenance` beschreibt Blyss auch jeden Wechsel mit seinem Datum; siehe [Herkunft für Programme](/de/books/blyss/agentisches-co-authoring/#herkunft-für-programme).

## Der Code

````markdown
(frage)=
:::{contribution}
:by: human
:author: Ada
:date: 2026-12-04
Mit welchen drei Tipps soll unser Beitrag zum Energiesparen zu Hause beginnen?
:::

:::{contribution}
:by: agent
:author: Claude
:date: 2026-12-04T10:15:00+01:00
Zu [deiner Frage](#frage): Ich würde mit denen beginnen, die nichts kosten: …
:::

:::{contribution}
:by: human
:date: 2026-12-05
Danke, ein guter Anfang. Die Förderprogramme bekommen einen eigenen Beitrag.
:::
````

## So geht's

1. Öffnen Sie einen Block mit `:::{contribution}` und schließen Sie ihn mit `:::`.
2. Setzen Sie `:by:` auf `human` oder `agent`: Nur diese Option ist Pflicht, und die Seite zeigt sie als "Mensch" oder "KI-Agent".
3. Ergänzen Sie `:author:` mit einem Namen und `:date:` mit einem Tag, etwa `2026-12-04`, oder mit Uhrzeit und Zeitzone.
4. Um auf einen Wechsel zu antworten, setzen Sie ein Label wie `(frage)=` in die Zeile darüber und verlinken Sie darauf: `[deiner Frage](#frage)`.

## Mehr erfahren

- [Wechsel von Mensch und Agent](/de/books/blyss/agentisches-co-authoring/#wechsel-von-mensch-und-agent) in der Dokumentation
- [Labels](/de/books/blyss/verfassen/labels-nummern-referenzen/#labels), um auf einen Wechsel zu verlinken
