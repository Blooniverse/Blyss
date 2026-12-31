---
title: Karten
description: Kurze Texte nebeneinander in einer Seite, einem Beitrag, einem Dokument, dem Hero oder dem Overlay, geschrieben als Raster aus Karten.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 6
translationKey: demo-look-cards
tags: [design, markdown, karten]
---

*Karten* zeigen ein paar Kernpunkte auf einen Blick: kurze Texte nebeneinander unter einer gemeinsamen Überschrift. Die Texte stehen in so vielen Spalten, wie der Bildschirm Platz bietet. Sie schreiben die Karten als `{grid}` aus `{card}`-Blöcken in beliebigem Markdown, und Blyss ordnet sie an.

## So sieht es aus

Öffnen Sie das Overlay mit der Schaltfläche **Overlay** unten in diesem Fenster: Seine drei Karten "Gut zu wissen" stehen nebeneinander unter dem Schieberegler. Auf der [Startseite](/de/) zeigt der Hero die Karten "Warum Blyss" mit Listen, Links und einer Hinweisbox.

```{figure} /assets/img/blyss/books/demo/look/cards.svg
:alt: Skizze von drei Karten nebeneinander unter einer dunklen Überschrift. Jede hat einen blauen Titel und eine Liste, eine auch eine Hinweisbox.
:width: 60%
:align: center

Karten unter ihrer Überschrift, jede so lang wie ihr Text.
```

## Der Code

Die Karten des Overlays stehen in `_content/de/overlay.md`, unter einer `###`-Überschrift. Ein `{grid}` umschließt sie; seine Begrenzung ist länger als ihre. Das Argument jeder `{card}` ist ihr Titel:

```markdown
### Gut zu wissen

::::{grid} 1 1 2 3

:::{card} Auf den Seiten Ihrer Wahl
Das Overlay wartet als Leiste am unteren Fensterrand. `overlay.showOn` in `blyss.config.js` schaltet es für jede Art von Seite ein oder aus: Seiten, Beiträge, Dokumente, Startseiten, Listen und "Nicht gefunden"-Seiten.
:::

:::{card} Eigene Inhalte
Die Datei `_content/de/overlay.md` enthält alles in ihrer Reihenfolge: den Schieberegler oben, diese Karten und jedes weitere Markdown. Jede Komponente steht dort mit ihren Einstellungen und ihrem Text. Der Hero der Startseiten hat eine eigene Datei, `hero.md`.
:::

:::{card} Oder eine Kopie des Heros
Mit `synchroniseHeroOverlay: true` zeigt das Overlay den Inhalt von `hero.md` statt seines eigenen.
:::

::::
```

## So geht's

1. Schreiben Sie ein `{grid}` mit einer `{card}` für jeden Kernpunkt: in `_content/<Sprache>/hero.md` oder `overlay.md` oder in einer beliebigen Seite, einem Beitrag oder einem Dokument.
2. Geben Sie jeder Karte ihren Titel hinter `{card}`; innerhalb einer Karte sind Listen, Links und Hinweisboxen willkommen.
3. Wählen Sie die Spalten mit den Zahlen hinter `{grid}`, etwa `1 1 2 3` (vom schmalsten Raster bis zum breitesten).
4. Machen Sie eine ganze Karte mit `:link:` zum Link, und ergänzen Sie mit `:header:` und `:footer:` eine Zeile über oder unter ihrem Text.

## Mehr erfahren

- [Raster und Karten](/de/books/blyss/verfassen/markdown-wuerze/#raster-und-karten)
- [Hero und Overlay](/de/books/blyss/vorlagen/#hero-und-overlay)
