---
title: Schlank und sicher
description: Drei Abhängigkeiten, ein Server ohne jede und einfache statische Dateien bieten wenig Angriffsfläche, und Links zu anderen Websites bleiben sicher.
order: 7
translationKey: demo-reach-lean-and-secure
---

Jede Software, auf die sich eine Website stützt, braucht Updates, und jedes Update kann etwas zerbrechen. Blyss stützt sich auf sehr wenig, und die Website, die es erstellt, braucht auf ihrem Server keinerlei Pflege.

## So sieht es aus

- **Drei Abhängigkeiten**: marked liest Markdown, highlight.js färbt Code ein und Temml macht aus Formeln MathML. Alles andere bringt Node.js selbst mit.
- **Ein Server ohne jede**: `blyss serve`, für die Vorschau auf Ihrem Rechner, nutzt nichts als Node.js und liefert nur die Dateien in `public/` aus.
- **Nichts, was nachts gepatcht werden muss**: Die veröffentlichte Website besteht aus einfachen Dateien, ohne Datenbank, ohne Anmeldung und ohne Code auf dem Server, den jemand ausnutzen könnte.
- **Sichere Links**: Ein Link zu einer anderen Website öffnet sich in einem neuen Tab, und die andere Website kann nicht in Ihre Seite zurückgreifen. Probieren Sie es mit [Blyss auf Github](https://github.com/Blooniverse/Blyss).

Dieser Link, wie der Build ihn schreibt:

```html
<a target=_blank rel=noopener href="https://github.com/Blooniverse/Blyss">Blyss auf Github</a>
```

## Der Code

Sie schreiben den Link wie gewohnt: Der Build ergänzt `target=_blank` und `rel=noopener` selbst, bei jedem Link, der von `site.baseUrl` wegführt, in den Texten, den Vorlagen, der Navigation und den Komponenten gleichermaßen.

```markdown
Probieren Sie es mit [Blyss auf Github](https://github.com/Blooniverse/Blyss).
```

## So geht's

1. Schreiben Sie Links zu anderen Websites mit ihrer vollständigen URL, beginnend mit `https://`.
2. Schreiben Sie Links innerhalb Ihrer Website von deren Wurzel aus, etwa `/de/posts/`: Sie öffnen sich im selben Tab.
3. Halten Sie Blyss mit `npm update` aktuell: eine Handvoll Pakete, schnell geprüft.
4. Veröffentlichen Sie nur `public/`, nie die Quellen darum herum.

## Mehr erfahren

- [Markdown in Kürze](/de/books/blyss/markdown-und-mehr/#markdown-in-kürze), zu Links zu anderen Websites.
