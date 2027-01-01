---
title: Das Lean-Theme
description: So sieht eine Blyss-Website von Anfang an aus, vom farbigen Rahmen und der Kopfleiste bis zu Karten und Fußzeile.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 1
translationKey: demo-look-theme
tags: [design, vorlagen]
---

Jede neue Blyss-Website beginnt mit dem Lean-Theme: einer klaren, ruhigen Gestaltung, die Ihren Text in den Mittelpunkt stellt. Auf dem Smartphone sieht sie ebenso gut aus wie auf einem breiten Bildschirm. Sie können damit sofort veröffentlichen oder das Theme zum Ausgangspunkt für einen eigenen Auftritt machen.

## So sieht es aus

Sie sehen es gerade vor sich. Diese Seite zeigt jeden Teil des Lean-Themes:

```{figure} /assets/img/blyss/books/demo/look/lean-theme.svg
:alt: Skizze einer Seite des Lean-Themes mit einem Rahmen von Bernstein zu Hellblau. Die Kopfleiste hat Logo, Links, Suchfeld und Sprachwechsler. Darunter folgen eine Textspalte, die Fußzeile und die Schaltfläche des Overlays.
:width: 80%
:align: center

Die Teile jeder Seite des Lean-Themes.
```

- **Ein farbiger Rahmen** umgibt jede Seite, von warmem Bernstein bis Hellblau.
- **Die Kopfleiste** bleibt beim Scrollen oben. Sie enthält das Logo, die [Hauptnavigation](/de/books/demo/aussehen/hauptnavigation/), ein [Suchfeld](/de/books/blyss/bereitstellung/#für-das-suchfeld) und den Sprachwechsler. Auf schmalen Bildschirmen bricht sie in mehrere Zeilen um.
- **Schriften**: Fira Sans Condensed für den Text, Fira Mono für Code. Der Text wächst ein wenig mit dem Fenster, bleibt aber auch auf dem Smartphone gut lesbar.
- **Die Startseite** empfängt Besuchende mit einem sanften Leuchten hinter dem Titel und mit dem [Hero](/de/books/demo/aussehen/hero/) unter dem Text. Der Hero enthält die [Karten](/de/books/demo/aussehen/karten/) und Komponenten Ihrer Wahl. Sehen Sie sich die [Startseite](/de/) an.
- **Seiten, Beiträge und Dokumente** haben ein Inhaltsverzeichnis und die Schaltfläche "Markdown kopieren". Dokumente wie dieses erhalten dazu die Navigation ihres Buchs und Links zum vorigen und zum nächsten Dokument.
- **Die Fußzeile** schließt jede Seite mit einem flachen Streifen ab, Ihre Links nebeneinander.
- **Das Overlay** wartet als Leiste am unteren Fensterrand; seine Schaltfläche öffnet ein [Panel](/de/books/demo/aussehen/overlay/).

## Der Code

Am einfachsten machen Sie die Fußzeile zu Ihrer eigenen. Ihr Text ist `_content/de/footer.md`: Jede `####`-Überschrift beginnt einen Abschnitt, die nächste Spalte rechts daneben.

```markdown
---
title: Fußzeile
---

#### Über uns
[Impressum & Kontakt](/de/pages/about/)

#### Datenschutz
[Datenschutz](/de/pages/datenschutz/)

#### Blyss
[Generiert mit Blyss](https://blyss-ssg.dev)
```

## So geht's

1. Ersetzen Sie das Logo (`static/assets/img/blyss/logo.svg`) und das Favicon (`static/assets/img/blyss/favicon.svg`) durch Ihre eigenen.
2. Schreiben Sie Ihre Fußzeile für jede Sprache in `_content/<Sprache>/footer.md`; eine kurze bleibt einzeilig.
3. Wählen Sie die Links der Kopfleiste mit `mainNavigation` in `blyss.config.js`.
4. Hosten Sie die beiden Schriften für den Datenschutz selbst, statt sie von Google Fonts zu laden; die Dokumentation beschreibt, wie.
5. Ändern Sie Farben und Abstände in `static/assets/css/main.css`.

## Mehr erfahren

- [Gestaltung und Schriften](/de/books/blyss/vorlagen/#gestaltung-und-schriften)
- [Hero und Overlay, mit der Fußzeile](/de/books/blyss/vorlagen/#hero-und-overlay)
