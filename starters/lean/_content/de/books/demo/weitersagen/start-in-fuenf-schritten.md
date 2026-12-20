---
title: Ein Start in fünf Schritten
description: Vom ersten Build einer Blyss-Website zu ihren ersten Leserinnen und Lesern, in fünf Schritten.
order: 2
translationKey: demo-launch
---

1. **Platzhalter ersetzen.** Suchen Sie in `blyss.config.js` nach "CHANGE BEFORE PRODUCTION" und setzen Sie Namen, URL und Herausgeber Ihrer Website.
2. **Inhalte prüfen.** Führen Sie `npx blyss check` aus: Es meldet alle fehlerhaften Dateien auf einmal und die Seiten, denen eine Übersetzung fehlt.
3. **Hoster wählen.** Tragen Sie ihn in `hosting` in `blyss.config.js` ein, etwa `"apache"` oder `"netlify"`, damit der Build die Dateien schreibt, mit denen er `/` zu Ihrer Standardsprache weiterleitet und eine fehlende Seite mit Ihrer 404-Seite beantwortet.
4. **Veröffentlichen.** Führen Sie `npm run build` aus und laden Sie `public/` hoch, oder lassen Sie einen Workflow sie bei jedem Push bereitstellen.
5. **Es allen sagen.** Schreiben Sie einen ersten Beitrag: Er erscheint im Archiv, unter seinen Schlagwörtern und im Feed seiner Sprache. Teilen Sie dann seinen Link dort, wo Ihre Leserinnen und Leser sind.

## Nach dem Start

Schreiben Sie weiter. Jeder Beitrag fügt der Sitemap eine Seite und dem Feed einen Eintrag hinzu, und Schlagwörter bündeln Beiträge zu einem Thema, sodass, wer für einen Beitrag kommt, den nächsten findet.
