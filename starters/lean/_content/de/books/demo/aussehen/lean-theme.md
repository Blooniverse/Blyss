---
title: Das Lean-Theme
description: So sieht eine Blyss-Website von Anfang an aus, vom farbigen Rahmen und der Kopfleiste bis zu den Karten und der Fußzeile.
order: 1
translationKey: demo-look-theme
---

Jede neue Blyss-Website beginnt mit dem Lean-Theme: einer klaren, ruhigen Gestaltung, die Ihren Text in den Mittelpunkt stellt und auf dem Smartphone ebenso gut aussieht wie auf einem breiten Bildschirm. Sie können damit sofort veröffentlichen oder es zum Ausgangspunkt für einen eigenen Auftritt machen.

## So sieht es aus

Sie sehen es gerade vor sich. Diese Seite zeigt jeden Teil des Lean-Themes:

```{figure} /assets/img/demo/look/lean-theme.svg
:alt: Skizze einer Seite des Lean-Themes: ein Rahmen von Bernstein zu Hellblau, die Kopfleiste mit Logo, Links, Suchfeld und Sprachwechsler, eine Textspalte, die Fußzeile und die Schaltfläche des Overlays
:width: 80%
:align: center

Die Teile jeder Seite des Lean-Themes.
```

- **Ein farbiger Rahmen** umgibt jede Seite, von warmem Bernstein bis Hellblau.
- **Die Kopfleiste** bleibt beim Scrollen oben: das Logo, die [Hauptnavigation](/de/books/demo/aussehen/hauptnavigation/), ein Platz für ein Suchfeld und der Sprachwechsler. Auf schmalen Bildschirmen bricht sie in mehrere Zeilen um.
- **Schriften**: Fira Sans Condensed für den Text, Fira Mono für Code. Der Text wächst ein wenig mit dem Fenster, bleibt aber auch auf dem Smartphone gut lesbar.
- **Die Startseite** empfängt Besuchende mit einem sanften Leuchten hinter dem Titel und mit dem [Hero](/de/books/demo/aussehen/hero/) unter dem Text: den [Karten](/de/books/demo/aussehen/karten/) und Komponenten Ihrer Wahl. Sehen Sie sich die [Startseite](/de/) an.
- **Dokumente** wie dieses erhalten die Navigation ihres Buchs, ein Inhaltsverzeichnis, Links zum vorigen und zum nächsten Dokument und eine Schaltfläche, die ihr Markdown kopiert.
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

1. Ersetzen Sie das Logo, `static/assets/img/logo.svg`, und das Favicon, `static/assets/img/favicon.svg`, durch Ihre eigenen.
2. Schreiben Sie Ihre Fußzeile in `_content/<Sprache>/footer.md`, für jede Sprache; eine kurze bleibt einzeilig.
3. Wählen Sie die Links der Kopfleiste mit `mainNavigation` in `blyss.config.js`.
4. Hosten Sie die beiden Schriften für den Datenschutz selbst, statt sie von Google Fonts zu laden; die Dokumentation beschreibt, wie.
5. Ändern Sie Farben und Abstände in `static/assets/css/main.css`.

## Mehr erfahren

- [Gestaltung und Schriften](/de/books/blyss/vorlagen/#gestaltung-und-schriften)
- [Hero und Overlay, mit der Fußzeile](/de/books/blyss/vorlagen/#hero-und-overlay)
