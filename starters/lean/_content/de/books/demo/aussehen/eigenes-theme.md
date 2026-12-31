---
title: Ihr eigenes Theme
description: Gestalten Sie Ihre Website mit eigenen Vorlagen, Stylesheets und Komponenten, ohne Blyss selbst zu ändern.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 8
translationKey: demo-look-own-theme
tags: [design, vorlagen, komponenten]
---

Das Lean-Theme ist ein Ausgangspunkt, kein Korsett. Seine Vorlagen, Stylesheets und Komponenten sind Dateien Ihrer Website: Ändern Sie sie, ersetzen Sie sie oder halten Sie mehrere Themes nebeneinander bereit. Ihre Texte bleiben, wie sie sind, und kein Update von Blyss überschreibt Ihre Gestaltung.

## So sieht es aus

```{figure} /assets/img/blyss/books/demo/look/own-theme.svg
:alt: Skizze: ein Text und eine Vorlage mit Platzhaltern ergeben zusammen mit einer Farbpalette eine Seite mit eigenem Auftritt
:width: 80%
:align: center

Ihr Text, Ihre Vorlage und Ihre Farben ergeben Ihre Seite.
```

Jede Seite dieser Website ist schlichtes HTML aus einer Vorlage. Das ist `templates/hero.html` des Starters, die den [Hero](/de/books/demo/aussehen/hero/) und den Inhalt danach einrahmt: Blyss füllt jeden Platzhalter in doppelten geschweiften Klammern.

```html
<aside class="hero" aria-label="{{heroLabel}}">
  <div class="hero-panel">
{{content}}
  </div>
</aside>
<section class="hero-after" aria-labelledby="hero-after-title">
  <h3 id="hero-after-title">{{heroAfterTitle}}</h3>
{{heroAfterContent}}
</section>
```

## Der Code

Eine eigene Inhaltsvorlage für die Seiten (`templates/page.html`), mit einer Zeile unter dem Titel:

```html
<main>
  <article>
    <header>
      <h1>{{title}}</h1>
      <p class="lead">{{description}}</p>
    </header>
{{content}}
  </article>
</main>
```

Und eine eigene Farbe, oben in `static/assets/css/main.css`:

```css
:root {
  --color202: hsla(150, 60%, 25%, 1);
}
```

## So geht's

1. Passen Sie die Dateien an, die `blyss init` kopiert hat: `templates/`, `static/assets/` und `components/`.
2. Verwenden Sie die Platzhalter in doppelten geschweiften Klammern, etwa `{{title}}` und `{{content}}`; ein falsch geschriebener stoppt den Build und nennt die Vorlage.
3. Halten Sie mehrere Themes bereit: Lassen Sie `directories.templates`, `directories.static` und `directories.components` in `blyss.config.js` auf die Verzeichnisse eines Themes zeigen.
4. Beginnen Sie eine neue Website mit Ihrer eigenen als Vorlage: `blyss init --starter <pfad>`.

## Mehr erfahren

- [Eigenes Theme](/de/books/blyss/vorlagen/#eigenes-theme)
- [Vorlagen und ihre Platzhalter](/de/books/blyss/vorlagen/#vorlagen)
