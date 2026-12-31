---
title: Bei jedem Pull Request geprüft
description: Ein Workflow des Starters führt blyss check bei jedem Pull Request aus, und sein JSON-Bericht sagt einem KI-Agenten genau, was zu beheben ist.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: demo-agentic-check
tags: [co-authoring, ki, cli, github]
---

Ein Wechsel geht nie unbemerkt online, wenn er Ihre Website brechen würde. Jede neue Blyss-Website bringt eine Prüfung mit, die bei jedem Pull Request läuft. Den Bericht der Prüfung kann ein KI-Agent selbst lesen und umsetzen.

## So sieht es aus

Angenommen, ein Agent gibt in seinem Wechsel die Urheberschaft falsch an: `:by: robot`. Dann meldet `npx blyss check --json` das Problem mit seiner Datei, und der Pull Request zeigt eine fehlgeschlagene Prüfung:

```json
{
  "ok": false,
  "errors": [
    {
      "file": "_content/de/posts/261201-repair-cafe.md",
      "message": "Cannot build _content/de/posts/261201-repair-cafe.md: its {contribution} directive cannot use by \"robot\", which must be \"human\" or \"agent\"."
    }
  ],
  "warnings": [],
  "pages": 0,
  "drafts": [],
  "translations": []
}
```

Der Agent korrigiert seinen Wechsel und prüft erneut. Er ist fertig, sobald die Prüfung `"ok": true` meldet.

## Der Code

Die Prüfung ist ein Github-Actions-Workflow im Starter, `.github/workflows/ci-dev-check-content.yml`. Seine Schritte, gekürzt:

```yaml
name: Check content

on:
  push:
    branches: [main]
  pull_request:

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm install --no-audit --no-fund
      - run: npm run check
```

## So geht's

- Legen Sie Ihre Website in einem Github-Repository ab: Der Workflow läuft bei jedem Pull Request und jedem Push auf `main`.
- Lassen Sie den Agenten nach jeder Änderung `npx blyss check --json` ausführen und jeden Eintrag in `errors` beheben.
- Lesen Sie auch die `warnings`, etwa zu einer fehlenden Übersetzung: Sie halten den Build nicht auf, zeigen aber, was einer Seite noch fehlt.
- Verlassen Sie sich auch bei Entwürfen auf die Prüfung, denn sie schließt diese ein. Würde ein Entwurf den Build brechen, fällt das lange vor der Veröffentlichung auf.

## Mehr erfahren

- [Befehle](/de/books/blyss/installation/#befehle), darunter `blyss check` und sein Bericht mit `--json`
- [Der Ablauf in Wechseln](/de/books/blyss/agentisches-co-authoring/#der-ablauf-in-wechseln) in der Dokumentation
