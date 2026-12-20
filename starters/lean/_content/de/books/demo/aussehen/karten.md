---
title: Karten
description: Kurze Texte nebeneinander in Hero und Overlay, jeder als Abschnitt einer einzigen Markdown-Datei geschrieben.
order: 6
translationKey: demo-look-cards
---

*Karten* zeigen ein paar Kernpunkte auf einen Blick: kurze Texte nebeneinander unter einer gemeinsamen Überschrift, in so vielen Spalten, wie der Bildschirm Platz bietet. Sie schreiben sie als einfache Markdown-Abschnitte, Blyss ordnet sie an.

## So sieht es aus

Öffnen Sie das Overlay mit der Schaltfläche **Overlay** unten in diesem Fenster: Seine drei Karten "Gut zu wissen" stehen nebeneinander unter dem Schieberegler. Auf der [Startseite](/de/) zeigt der Hero die Karten "Warum Blyss", mit Listen, Links und einer Hinweisbox.

```{figure} /assets/img/demo/look/cards.svg
:alt: Skizze von drei Karten nebeneinander unter einer dunklen Überschrift, jede mit blauem Titel und einer Liste, eine davon mit einer Hinweisbox
:width: 60%
:align: center

Karten unter ihrer Überschrift, jede so lang wie ihr Text.
```

## Der Code

Die Karten des Overlays sind `_content/de/overlayCards.md`. Ihr `title` ist ihre Überschrift, und jede `####`-Überschrift beginnt eine Karte:

```markdown
---
title: Gut zu wissen
---

#### Auf den Seiten Ihrer Wahl

Das Overlay wartet als Leiste am unteren Fensterrand. `overlay.showOn` in `blyss.config.js` schaltet es für jede Art von Seite ein oder aus: Seiten, Beiträge, Dokumente, Startseiten, Listen und "Nicht gefunden"-Seiten.

#### Eigene Inhalte

Diese Karten stammen aus `_content/de/overlayCards.md`, die Komponenten darüber aus `_content/de/overlay.md`: Die Datei gibt jeder ihre Einstellungen und ihren Text und kann sie auch unter die Karten stellen. Der Hero der Startseiten hat eigene Dateien.

#### Oder eine Kopie des Heros

Mit `synchroniseHeroOverlay: true` zeigt das Overlay die Komponenten und die Karten des Heros statt seiner eigenen.
```

## So geht's

1. Schreiben Sie die Karten des Heros in `_content/<Sprache>/heroCards.md` und die des Overlays in `overlayCards.md`.
2. Beginnen Sie jede Karte mit einer `####`-Überschrift; innerhalb einer Karte sind `#####`- und `######`-Überschriften, Listen, Links und Hinweisboxen willkommen.
3. Verzichten Sie in diesen Dateien auf `#`-, `##`- und `###`-Überschriften: Der Build hält an und sagt Ihnen, wo.
4. Schalten Sie die Karten mit `hero.cards` und `overlay.cards` in `blyss.config.js` ein oder aus.

## Mehr erfahren

- [Hero und Overlay, mit den Karten](/de/books/blyss/vorlagen/#hero-und-overlay)
