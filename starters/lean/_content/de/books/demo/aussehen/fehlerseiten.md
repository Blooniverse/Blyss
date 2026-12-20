---
title: Freundliche Fehlerseiten
description: Eine hilfreiche Seite in der Sprache der Lesenden für jede Adresse, die ins Leere führt, in Markdown geschrieben wie jede andere Seite.
order: 7
translationKey: demo-look-not-found
---

Eine vertippte Adresse oder ein veralteter Link soll niemanden im Regen stehen lassen. Blyss gibt jeder Sprache ihre eigene Fehlerseite, in Markdown geschrieben wie jede andere, die zurück zu Ihren Inhalten führt.

## So sieht es aus

Öffnen Sie die [deutsche Fehlerseite](/de/404.html). Auf Ihrer veröffentlichten Website zeigt der Hoster bei jeder Adresse, die es nicht gibt, die Fehlerseite der Standardsprache mit dem Status 404, und die lokale Vorschau von Blyss tut es ebenso.

```{figure} /assets/img/demo/look/not-found.svg
:alt: Skizze einer Seite mit einem Wegweiser, dessen Pfeile zurück zur Startseite und zu den Beiträgen zeigen
:width: 50%
:align: center

Eine Fehlerseite zeigt den Weg zurück.
```

Die Seite hat die Kopfleiste, die Fußzeile und das Overlay jeder anderen Seite, sodass Besuchende von dort aus weiterkommen.

## Der Code

Die Seite ist `_content/de/pages/404.md`:

```markdown
---
title: Seite nicht gefunden
description: Die angeforderte Seite existiert nicht.
translationKey: not-found
---

Die angeforderte Seite existiert nicht. Vielleicht wurde sie verschoben oder gelöscht.

- [Startseite](/de/)
- [Alle Beiträge](/de/posts/)
```

## So geht's

1. Schreiben Sie `pages/404.md` in jeder Sprache, im Ton Ihrer Website.
2. Verlinken Sie mit Pfaden ab der Wurzel, etwa `/de/`, denn die Seite kann unter jeder Adresse erscheinen.
3. Den Rest erledigt Blyss: Es veröffentlicht die Seite als `/<Sprache>/404.html`, die der Standardsprache zusätzlich als `/404.html`, lässt sie aus der Sitemap heraus, und die Vorlage des Starters bittet Suchmaschinen, sie nicht zu indexieren.
4. Nennen Sie Ihren Hoster in `hosting` in `blyss.config.js`, und der Build schreibt die Datei, mit der er die Seite zeigt.

## Mehr erfahren

- [Fehlerseite](/de/books/blyss/verfassen/seiten-und-beitraege/#fehlerseite)
- [Dateien der Hosts](/de/books/blyss/bereitstellung/#dateien-der-hosts)
