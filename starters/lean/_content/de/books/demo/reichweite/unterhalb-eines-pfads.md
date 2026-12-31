---
title: Unterhalb eines Pfads
description: Eine Website kann unterhalb eines Pfads ihrer Domain liegen, etwa unter https://example.com/docs/, ohne dass sich ihr Inhalt ändert.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 5
translationKey: demo-reach-below-a-path
tags: [publizieren, konfiguration, hosting]
---

Nicht jede Website erhält eine eigene Domain. Ihre Dokumentation liegt vielleicht unter `https://example.com/docs/`, eine Github-Pages-Projektseite unter `https://user.github.io/repository/`. Blyss erledigt das mit einer einzigen Einstellung: Ihre Texte, Vorlagen und Komponenten bleiben unverändert.

## So sieht es aus

Sie schreiben Links weiterhin von der Wurzel der Website aus. Bei einer Website unter `/docs` setzt der Build den Pfad vor jeden Link und jede Datei, die mit einem einzelnen `/` beginnen:

```markdown
Lesen Sie die [Beiträge](/de/posts/).

![Ein Ordner mit Dateien, von dem Pfeile zu drei Webservern führen](/assets/img/blyss/books/demo/reach/anywhere.svg)
```

Daraus wird in der fertigen Seite:

```html
<p>Lesen Sie die <a href="/docs/de/posts/">Beiträge</a>.</p>
<p><img src="/docs/assets/img/blyss/books/demo/reach/anywhere.svg" alt="Ein Ordner mit Dateien, von dem Pfeile zu drei Webservern führen"></p>
```

Auch die kanonischen URLs, die Sitemap, die Feeds, die strukturierten Daten und die Dateien der Hosts enthalten den Pfad. `blyss serve` liefert die Website ebenfalls darunter aus, unter `http://localhost:3000/docs/`. So sehen Sie die Website lokal genauso wie Ihre Besuchenden.

## Der Code

`site.baseUrl` in `blyss.config.js`, samt Pfad:

```js
site: {
  baseUrl: "https://example.com/docs",
  // …
},
```

## So geht's

1. Setzen Sie `site.baseUrl` auf die vollständige öffentliche URL der Website, einschließlich des Pfads.
2. Schreiben Sie Links und Bilder weiterhin von der Wurzel aus, etwa `/de/posts/` und `/assets/img/blyss/logo.svg`.
3. Erstellen Sie die Website. Laden Sie `public/` dann in das Verzeichnis des Pfads hoch oder zu einem Host, dessen Proxy den Pfad ergänzt.
4. Schreiben Sie in einer eigenen Vorlage `{{basePath}}` vor eine URL in einem Skript oder einem `data-`-Attribut: Diese URLs sieht der Build nicht.

## Mehr erfahren

- [Unterhalb eines Pfads](/de/books/blyss/bereitstellung/#unterhalb-eines-pfads)
