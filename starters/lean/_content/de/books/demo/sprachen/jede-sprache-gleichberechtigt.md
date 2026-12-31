---
title: Jede Sprache gleichberechtigt
description: Jede Sprache hat ihr eigenes Verzeichnis, eigene Texte und saubere URLs, und die Wurzel der Website führt zur Standardsprache.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 1
translationKey: demo-languages-equal
tags: [sprachen]
---

In einer Website mit Blyss liegt keine Sprache als Übersetzungsschicht über einer anderen. Jede hat ihre eigenen Inhalte und ihre eigenen Adressen: Für Ihr deutschsprachiges Publikum schreiben Sie daher so frei wie für das englischsprachige.

## So sieht es aus

Dieses Dokument gehört zum deutschen Teil der Website, und seine Adresse zeigt es: Sie beginnt mit `/de/`. Die englische Fassung beginnt mit `/en/` und trägt einen englischen Namen. So werden aus den Dateien einer Website ihre Seiten:

```text
_content/de/pages/datenschutz.md              →  /de/pages/datenschutz/
_content/en/pages/privacy.md                  →  /en/pages/privacy/
_content/de/posts/000000-init-hallo-welt.md   →  /de/posts/000000-init-hallo-welt/
_content/en/posts/000000-init-hello-world.md  →  /en/posts/000000-init-hello-world/
```

Die Wurzel der Website, `/`, hat keine eigene Seite. Sie leitet Besuchende mit einer vorübergehenden Weiterleitung, dem HTTP-Status 302, zur Standardsprache:

```text
GET /
HTTP/1.1 302 Found
Location: /en/
```

Probieren Sie es aus: [Die Wurzel dieser Website](/) führt Sie zur englischen Startseite, denn Englisch ist hier die Standardsprache.

## Der Code

Zwei Einstellungen in `blyss.config.js` legen fest, welche Sprachen es gibt und wohin die Wurzel führt:

```js
site: {
  defaultLanguage: "en", // die Sprache von / und /404.html
  languages: {
    en: { label: "English", locale: "en", /* … */ },
    de: { label: "Deutsch", locale: "de", /* … */ }
  }
}
```

## So geht's

- Schreiben Sie jeden Text in `_content/<Sprache>/`, etwa `_content/de/` und `_content/en/`.
- Benennen Sie die Dateien jeder Sprache so, wie ihr Publikum es erwartet: Aus dem Namen einer Datei wird ihre URL.
- Wählen Sie mit `site.defaultLanguage` die Sprache, zu der `/` führt; ohne diese Einstellung ist es die erste Sprache.
- Veröffentlichen Sie bei einem Host, für den Blyss die Weiterleitung schreibt. Bei jedem anderen richten Sie sie selbst ein.

## Mehr erfahren

- [Sprachen in der Konfiguration](/de/books/blyss/konfiguration/#sprachen)
- [Dateien der Hosts](/de/books/blyss/bereitstellung/#dateien-der-hosts)
