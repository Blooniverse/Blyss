---
title: Agentisches Co-Authoring
description: Schreiben Sie mit einem KI-Agenten im Wechsel, und alle Lesenden sehen, wer was wann geschrieben hat.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-agentic
tags: [co-authoring, ki]
---

Schreiben Sie einen Text gemeinsam mit einem KI-Agenten, und jede Stimme bleibt erkennbar: Jeder *Wechsel* nennt, wer ihn verfasst hat (Mensch oder Agent), und trägt sein Datum. So ist ein Beitrag über ein Repair-Café entstanden, Wechsel für Wechsel.

:::{contribution}
:by: human
:author: Ada
:date: 2026-12-01
Lass uns die Nachbarschaft zum Repair-Café am 12. Dezember einladen. Herzlich und kurz, und mit dem Hinweis, dass Kinder willkommen sind.
:::

(erster-entwurf)=
:::{contribution}
:by: agent
:author: Claude
:date: 2026-12-02
Hier ein erster Entwurf:

> Bringen Sie Ihren wackligen Stuhl, Ihre zerrissene Jacke oder Ihr verstummtes Radio mit: Am Samstag, dem 12. Dezember, reparieren unsere Ehrenamtlichen sie gemeinsam mit Ihnen bei Kaffee und Kuchen. Kinder sind willkommen und dürfen selbst zum Schraubenzieher greifen.

Ob das Café auch Elektrogeräte annimmt, weiß ich nicht sicher; ich habe sie weggelassen, bis du es bestätigst.
:::

:::{contribution}
:by: human
:author: Ada
:date: 2026-12-02
[Dein erster Entwurf](#erster-entwurf) liest sich gut. Ja, Lampen und Toaster reparieren wir, Mikrowellen aber nicht.
:::

:::{contribution}
:by: agent
:author: Claude
:date: 2026-12-03
Ich habe einen Satz ergänzt: "Auch Lampen und Toaster sind willkommen; Mikrowellen bleiben zur Sicherheit zu Hause." `npx blyss check --json` meldet `"ok": true`, der Beitrag ist also bereit für deine Durchsicht.
:::

Jeder Wechsel bleibt so auf der Seite, wie er geschrieben wurde: Kein Wechsel schreibt einen anderen um, er antwortet darauf. Auch Suchmaschinen erfahren aus den strukturierten Daten der Seite, wer mitgeschrieben hat.

## In diesem Kapitel

1. [Wechsel von Mensch und Agent](/de/books/demo/agentisches-co-authoring/wechsel-von-mensch-und-agent/): ein Block pro Wechsel, mit Namen, Datum und einem Label, um darauf zu antworten.
2. [Der Ablauf in Wechseln](/de/books/demo/agentisches-co-authoring/der-ablauf-in-wechseln/): vom Briefing bis zum veröffentlichten Beitrag, mit Prüfung und Vorschau unterwegs.
3. [Werkzeugkiste zum Verfassen](/de/books/demo/agentisches-co-authoring/werkzeugkiste-zum-verfassen/): Anweisungen, Styleguide, Glossar und Briefings, die einen Agenten auf Kurs halten.
4. [Bei jedem Pull Request geprüft](/de/books/demo/agentisches-co-authoring/bei-jedem-pull-request-geprueft/): Ein Workflow fängt einen fehlerhaften Wechsel ab, bevor er Ihre Website erreicht.
