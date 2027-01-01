---
title: Konfiguration und Sprachen
description: Website, Sprachen, Verzeichnisse und Darstellung konfigurieren.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 6
translationKey: blyss-configuration
tags: [konfiguration, sprachen, navigation]
---

## Website einstellen

Die Kommentare in `blyss.config.js` erklären die Einstellungen des Starters und seiner Komponenten. Die Liste am Anfang der Datei nennt sie in fünf Gruppen: die Website, ihre Inhalte, ihr Aussehen, die veröffentlichten Dateien und die technischen Einstellungen. Ersetzen Sie vor der Veröffentlichung insbesondere die mit `CHANGE BEFORE PRODUCTION` markierten Werte für Website und Publisher. `site.baseUrl` bestimmt die öffentlichen URLs für Canonical-Links, `hreflang` und JSON-LD; mit einem Pfad, wie in `https://example.com/docs`, liegt die Website [unterhalb dieses Pfads](/de/books/blyss/bereitstellung/#unterhalb-eines-pfads).

Weitere Einstellungen:

- `pagination.pageSize` legt die Anzahl der Texte je Archiv- und Schlagwortseite fest. Der Standard ist 10; erlaubt sind positive ganze Zahlen.
- `tags.order` ordnet die Schlagwörter eines Textes: `"author"` (der Standard), `"frequency"` oder `"alphabetical"`. Siehe [Beiträge und Listen](/de/books/blyss/verfassen/seiten-und-beitraege/#beiträge-und-listen).
- `books` ordnet die [Bücher](/de/books/blyss/verfassen/buecher/#mehrere-bücher) der Website (die Verzeichnisse von `_content/<Sprache>/books/`). Die genannten kommen zuerst; die übrigen folgen nach ihrem Namen.
- `mainNavigation` zählt die Links der Kopfleiste auf; siehe [Hauptnavigation](#hauptnavigation).
- `site.authors`, `site.affiliations` und `site.license` beschreiben Verfassende und ihre Institutionen einmal und legen die Lizenz der Website fest. Alle drei sind optional; siehe [Verfassende, Lizenz und Bild](/de/books/blyss/verfassen/seiten-und-beitraege/#verfassende-lizenz-und-bild).
- `site.vocabularies` und `site.statements` ergänzen das JSON-LD um Aussagen mit Begriffen anderer Vokabulare. Beide sind optional; siehe [Eigene Aussagen](/de/books/blyss/verfassen/seiten-und-beitraege/#eigene-aussagen).
- `site.provenance: true` beschreibt im JSON-LD jeden Wechsel eines Menschen oder eines KI-Agenten: wer ihn verfasst hat und wann; siehe [Herkunft für Programme](/de/books/blyss/agentisches-co-authoring/#herkunft-für-programme).
- `markdown` bestimmt, was das Markdown liest: `"marked"` (der Standard) oder `"myst"` (eine experimentelle Option). Siehe [Mit myst-parser lesen](/de/books/blyss/markdown-und-mehr/#mit-myst-parser-lesen).
- `layout` steuert Abstände und Ausrichtung; Hero und Overlay sowie ihre Schalter beschreibt [Vorlagen](/de/books/blyss/vorlagen/).
- `components` enthält die Einstellungen einzelner Komponenten; ein [Block](/de/books/blyss/komponenten/) kann sie für eine einzelne Verwendung ersetzen.

Für die Verzeichnisse unter `directories` gilt:

- Alle Verzeichnisse werden relativ zum Website-Wurzelverzeichnis aufgelöst.
- Jeder Build löscht und erstellt `directories.public` neu. Die bisherige Ausgabe verschiebt er dazu nach `.blyss.deleting/` neben `directories.public` und löscht sie dort: Schreibt ein anderes Programm währenddessen in die Ausgabe (etwa der Finder von Macos), bricht der Build deshalb nicht ab. Legen Sie in jenem Verzeichnis keine eigenen Dateien ab: Kein Verzeichnis aus `directories` darf darin liegen oder so heißen.
- `directories.public` muss ein Unterverzeichnis der Website sein und darf weder `components`, das konfigurierte Inhaltsverzeichnis, `static` oder `templates` enthalten noch darin liegen.

Ungültige Einstellungen werden vor dem Löschen der bisherigen Ausgabe abgelehnt.

## Hauptnavigation

`mainNavigation` zählt die Links der Kopfleiste in ihrer Reihenfolge auf, und `templates/document.html` zeigt sie mit dem Platzhalter `{{mainNavigation}}`. Jeder Link hat entweder einen `translationKey` oder eine `href`:

```js
mainNavigation: [
  { translationKey: "home", label: "home" },
  { translationKey: "blyss:posts", label: "posts" },
  { translationKey: "blyss:books", label: "books" },
  { translationKey: "about" },
  { href: "https://github.com/Blooniverse/Blyss", label: "github", icon: "/assets/img/blyss/github.svg" }
],
```

- Ein `translationKey` verlinkt die Seite, den Beitrag oder das Dokument mit diesem [`translationKey`](/de/books/blyss/verfassen/uebersetzungen/) in der Sprache der jeweiligen Seite. `blyss:posts` und `blyss:tags` verlinken das Archiv und die Schlagwörter. `blyss:tags/` mit dem Slug eines Schlagworts (etwa `blyss:tags/markdown`) verlinkt dessen Seite. Einer Sprache ohne eine solche Seite oder nur mit einem Entwurf davon fehlt der Link.
- `blyss:books` verlinkt die [Bücher](/de/books/blyss/verfassen/buecher/): Bei mehreren Büchern in einer Sprache ist es ein Menü, das die Startseite jedes Buchs aufzählt. Die Startseiten stehen in der Reihenfolge der Bücher, jeweils mit ihrem Titel. Die Schaltfläche des Menüs zeigt das Label des Links, ohne Label das Label `book`. Ein Klick daneben oder Escape schließt das Menü, dank `static/assets/js/menu.js` des Starters. Bei einem Buch in einer Sprache ist es ein gewöhnlicher Link zu dessen Startseite.
- Eine `href` verlinkt eine andere Website.
- `label` nennt ein Label aus `site.languages`, etwa `home`. Es ist in jeder Sprache der Text des Links. Ein eigenes Label wie `github` braucht einen Text in jeder Sprache. Ohne Label zeigt ein Link zu einer Seite deren Titel; ein Link zu einer anderen Website braucht ein Label.
- `icon` ist der Pfad eines Bildes in `static/`, etwa `/assets/img/blyss/github.svg`. Der Link zeigt dieses Bild statt des Textes, der zu seinem Alternativtext wird. Das Stylesheet des Starters macht das Bild so hoch wie den Text; das Github-Zeichen des Starters ist `static/assets/img/blyss/github.svg`.
- Der Link zur aktuellen Seite erhält `aria-current="page"`. Ein Link zu einer Seite, die sie enthält, erhält `aria-current="true"`. Beispiele sind die Startseite ihres Buchs und das Archiv der Beiträge. Das Stylesheet des Starters hebt außerdem die Schaltfläche des Menüs der Bücher hervor, solange eine Seite eines Buchs angezeigt wird. Die Startseite enthält jede Seite, wird aber nur auf sich selbst markiert.
- Ein `translationKey`, den keine Seite hat (etwa ein falsch geschriebener), stoppt den Build. Ohne Links ist der Platzhalter leer.

## Sprachen

`site.languages` enthält beliebig viele Sprachen in der Reihenfolge des Sprachwechslers und der `hreflang`-Alternativen. Jede Sprache braucht:

- Einen Schlüssel wie `de` oder `pt-br`. Er benennt das Verzeichnis unter `_content/` und beginnt die URLs. Erlaubt sind nur kleine lateinische Buchstaben, Ziffern und Bindestriche.
- Ein `label`.
- Ein `locale` wie `de` oder `en-GB`.
- Eine `description` als Ersatz für Seiten ohne eigene Beschreibung.
- Dieselben `labels` wie die anderen Sprachen. Die Labels der von Blyss erzeugten Elemente fallen andernfalls auf Englisch zurück, darunter die Titel der [Hinweisboxen](/de/books/blyss/verfassen/markdown-wuerze/#hinweisboxen) wie `note` und `warning`.

Zwei weitere Einstellungen betreffen die Sprachen:

- `site.defaultLanguage` bestimmt das Ziel der Weiterleitung von `/` und die Sprache von `/404.html`; ohne Angabe ist es die erste Sprache.
- `site.languageSwitcher: false` versteckt den Sprachwechsler, nicht aber die `hreflang`-Links.

[Übersetzte Dateien](/de/books/blyss/verfassen/uebersetzungen/) erhalten denselben `translationKey`, dürfen aber unterschiedliche Pfade und Slugs haben.

### Sprache hinzufügen

1. Ergänzen Sie etwa `fr` in `site.languages`, mit `label`, `locale`, `description` und allen übersetzten `labels`.
2. Ergänzen Sie französische Beschreibungen in jedem Schritt von `components.componentSlider.steps`.
3. Legen Sie `_content/fr/` nach dem Vorbild von `_content/en/` an: `pages/index.md`, `pages/about.md`, `pages/privacy.md`, `pages/404.md` und die `index.md` jedes Buchs (etwa `books/blyss/index.md`). Ergänzen Sie `hero.md`, `overlay.md`, `footer.md`, die benötigten Texte unter `components/` sowie Dokumente und Beiträge. Gleiche `translationKey`-Werte verknüpfen Übersetzungen.
4. Erstellen Sie die Website mit `npm run build` und prüfen Sie die Sprachlinks.

Zum Entfernen einer Sprache löschen Sie ihren Eintrag, ihr Inhaltsverzeichnis und ihre Slider-Beschreibungen. Ändern Sie gegebenenfalls `defaultLanguage`; bei nur einer Sprache können Sie den Sprachwechsler ausblenden. Die Dateien der Hosts in [`hosting`](/de/books/blyss/bereitstellung/#dateien-der-hosts) folgen der Standardsprache von selbst. Wenn Sie diese ändern, passen Sie nur die Weiterleitung im Deployment-Workflow an.
