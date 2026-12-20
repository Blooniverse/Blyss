---
title: Checked on every pull request
description: A workflow of the starter runs blyss check on every pull request, and its JSON report tells an AI agent exactly what to fix.
order: 4
translationKey: demo-agentic-check
---

A turn that would break your website never goes live unnoticed. Every new Blyss website comes with a check that runs on each pull request, and a report that an AI agent can read and act on by itself.

## See it

Say an agent's turn misspells who wrote it, `:by: robot`. Then `npx blyss check --json` reports the problem with its file, and the pull request shows a failed check:

```json
{
  "ok": false,
  "errors": [
    {
      "file": "_content/en/posts/261201-repair-cafe.md",
      "message": "Cannot build _content/en/posts/261201-repair-cafe.md: its {contribution} directive cannot use by \"robot\", which must be \"human\" or \"agent\"."
    }
  ],
  "warnings": [],
  "pages": 0,
  "drafts": [],
  "translations": []
}
```

The agent fixes the turn, runs the check again and finishes once it reports `"ok": true`.

## The code

The check is a Github Actions workflow in the starter, `.github/workflows/ci-dev-check-content.yml`. Its steps, in short:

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

## How to

- Keep your website in a Github repository: the workflow runs on every pull request and every push to `main`.
- Let the agent run `npx blyss check --json` after each change and fix every entry in `errors`.
- Read the `warnings` too, such as a missing translation: they don't stop the build, but they point to what a page still lacks.
- Rely on it for drafts as well: the check includes them, so a draft that would break the build shows up long before you publish it.

## Learn more

- [Commands](/en/books/blyss/installation/#commands), including `blyss check` and its `--json` report
- [The workflow in turns](/en/books/blyss/authoring/agentic-co-authoring/#the-workflow-in-turns) in the Documentation
