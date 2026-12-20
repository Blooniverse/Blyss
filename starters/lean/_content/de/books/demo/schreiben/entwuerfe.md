---
title: Entwürfe
description: Markieren Sie einen Text als Entwurf, und er erscheint in Ihrer Vorschau, aber nie auf der veröffentlichten Website.
order: 7
translationKey: demo-writing-drafts
---

Gute Texte brauchen Zeit. Markieren Sie einen als *Entwurf*, und Sie können tagelang daran arbeiten und ihn in Ihrer Vorschau ansehen, während die veröffentlichte Website weiterläuft, als gäbe es ihn nicht.

## So sieht es aus

Ein Entwurf erreicht nie die veröffentlichte Website. Dieses Dokument kann Ihnen also nur zeigen, was Blyss Ihnen über einen Entwurf sagt. In Ihrer Vorschau, `npm run dev`, erstellt Blyss den Entwurf mit allem anderen und zählt ihn mit:

````text
Rebuilt: Blyss built 63 localized page(s), including 1 draft(s).
````

`npm run build`, das die Website zum Veröffentlichen erstellt, lässt ihn aus und sagt es:

````text
Left out the draft _content/de/posts/261220-mein-naechster-beitrag.md
````

Bis dahin hat der Entwurf keine Seite, erscheint in keiner Liste, auf keiner Schlagwortseite, in keiner Navigation und in keiner Sitemap.

## Der Code

Eine Zeile im Front Matter macht einen Text zum Entwurf:

````markdown
---
title: Mein nächster Beitrag
description: Ein Beitrag, an dem ich noch arbeite.
datePublished: 2026-12-20
translationKey: 261220-mein-naechster-beitrag
draft: true
---
````

## So geht's

1. Setzen Sie `draft: true` ins Front Matter. `npx blyss new` erledigt das bei jedem neuen Text für Sie.
2. Schreiben Sie und sehen Sie sich den Entwurf in Ihrer Vorschau mit `npm run dev` an.
3. Fertig? Löschen Sie die Zeile `draft: true` oder setzen Sie sie auf `false`.
4. Führen Sie `npm run build` aus und veröffentlichen Sie: Der Text geht mit allen anderen online.

## Mehr erfahren

- [Entwürfe](/de/books/blyss/verfassen/seiten-und-beitraege/#entwürfe) in der Dokumentation
