---
title: Werkzeugkiste zum Verfassen
description: "AGENTS.md, ein Styleguide, ein Glossar und Briefings: die Dateien, die einem KI-Agenten sagen, wie er für Ihre Website schreibt."
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 3
translationKey: demo-agentic-kit
tags: [co-authoring, ki]
---

Ein KI-Agent schreibt besser, wenn er Ihre Regeln kennt. Jede neue Blyss-Website bringt eine kleine Werkzeugkiste aus einfachen Dateien mit. Die Dateien sagen dem Agenten, wie er arbeitet, welchen Ton er trifft und was jeder Inhalt braucht. Blyss veröffentlicht sie nie.

## So sieht es aus

Diese Dateien liegen neben Ihren Inhalten:

```text
AGENTS.md              wie ein Agent an dieser Website arbeitet
_authoring/
  style-guide.md       Stimme, Ton und Konventionen
  glossary.md          die Begriffe der Website in jeder Sprache
  briefs/
    _template.md       Vorlage für ein neues Briefing
```

:::{tip} Was AGENTS.md von einem Agenten verlangt
- Fügen Sie Ihren Wechsel unter dem letzten an. Ändern, kürzen oder verschieben Sie nie den Wechsel eines anderen Menschen oder Agenten.
- Lassen Sie einen neuen Beitrag oder eine neue Seite als Entwurf, und überlassen Sie das Veröffentlichen dem Menschen.
- Sie sind fertig, sobald `npx blyss check --json` `"ok": true` meldet.
:::

## Der Code

Ein *Briefing* ist die Aufgabe eines Menschen an einen Agenten, eines pro Inhalt. Dieses folgt der Vorlage `_authoring/briefs/_template.md`. Es stand am Anfang des Beitrags über das Repair-Café in der [Einführung in dieses Kapitel](/de/books/demo/agentisches-co-authoring/):

```markdown
# Briefing: Repair-Café im Dezember

- **Art**: Beitrag
- **Sprachen**: en, de
- **Datei**: _content/de/posts/261201-repair-cafe.md
- **Lesende**: Nachbarinnen und Nachbarn jeden Alters, ohne Technikkenntnisse
- **Ziel**: Lesende wissen, wann das Café öffnet und was sie mitbringen können

## Kernpunkte

1. Samstag, 12. Dezember, mit Kaffee und Kuchen
2. Kinder sind willkommen

## Der Wechsel des Agenten

Schreibe einen ersten Entwurf in drei Sätzen und sage, wo du unsicher bist.
```

## So geht's

1. Passen Sie `_authoring/style-guide.md` an Ihre Lesenden an: Er sagt, für wen und wie Sie schreiben.
2. Tragen Sie die Begriffe Ihrer Website in `_authoring/glossary.md` ein, eine Zeile pro Begriff mit seiner Übersetzung in jede Sprache.
3. Kopieren Sie für jeden neuen Inhalt `_authoring/briefs/_template.md` und füllen Sie die Kopie aus.
4. Verweisen Sie den Agenten auf das Briefing: `AGENTS.md` weist ihn an, vor dem Schreiben den Styleguide und das Glossar zu lesen.

## Mehr erfahren

- [Der Ablauf in Wechseln](/de/books/blyss/agentisches-co-authoring/#der-ablauf-in-wechseln), der `AGENTS.md` und `_authoring/` vorstellt
