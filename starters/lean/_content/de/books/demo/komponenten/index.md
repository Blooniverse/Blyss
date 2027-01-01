---
title: Komponenten
description: Galerien, Schieberegler, Diagramme, Player und ein Markdown-Editor zum Ausprobieren, jeweils mit einem eigenen Block in die Seite gesetzt.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: demo-components
tags: [visualisierung, datenvisualisierung, komponenten, diagramme, medien, interaktiv, storytelling]
---

Eine *Komponente* ist eine native Markdown-Komponente von Blyss: ein fertiger Baustein, etwa eine Galerie oder ein Schieberegler. Sie setzen ihn mit einem Block aus zwei Zeilen in eine Seite, einen Beitrag oder ein Dokument. Mit eigenen Einstellungen und eigenem Text zeigt dieselbe Komponente an jeder Stelle andere Bilder, Texte und Einstellungen; ihre Vorgaben bleiben dabei unverändert.

```{componentGallery}
---
heightOverall: 5rem
---

- ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel](/assets/img/blyss/books/demo/components/dawn.svg) Morgengrauen
- ![Der See am Mittag unter einem leuchtend blauen Himmel](/assets/img/blyss/books/demo/components/noon.svg) Mittag
- ![Der See bei Nacht unter einer Mondsichel](/assets/img/blyss/books/demo/components/night.svg) Nacht
```

[Widgets](/de/books/demo/widgets/) sind etwas anderes: kleine Programme in Javascript, die ein Text mit der Direktive `{anywidget}` von Myst zeigt.

## Die Dokumente dieses Kapitels

1. [Medienplayer](/de/books/demo/komponenten/medienplayer/): Videos, Klänge, Bilder und Texte in einer Wiedergabeliste.
2. [Videoplayer](/de/books/demo/komponenten/videoplayer/): eine Liste von Videos, von Ihrer Website, aus Streams, von Youtube oder Vimeo.
3. [Audioplayer](/de/books/demo/komponenten/audioplayer/): ein kompakter Player für Klänge, Musik und Podcasts.
4. [Galerie](/de/books/demo/komponenten/galerie/): ein Bildstreifen mit Bildtexten, den Besuchende durchblättern und vergrößern.
5. [Schieberegler](/de/books/demo/komponenten/schieberegler/): ein Wertebereich mit benannten Schritten, etwa den Phasen eines Projekts.
6. [Mermaid-Diagramme](/de/books/demo/komponenten/mermaid-diagramme/): Flussdiagramme, Tortendiagramme und Zeitleisten aus wenigen Zeilen Text.
7. [Flussdiagramme](/de/books/demo/komponenten/flussdiagramme/): Entscheidungen und Schritte, gezeichnet von flowchart.js.
8. [Vega-Lite-Diagramme](/de/books/demo/komponenten/vega-lite-diagramme/): Balken- und Liniendiagramme aus Ihren eigenen Zahlen.
9. [Live-Demo](/de/books/demo/komponenten/live-demo/): Besuchende bearbeiten Markdown und sehen das Ergebnis, während sie tippen.
10. [Blume](/de/books/demo/komponenten/blume/): eine experimentelle, verspielte Komponente, die bei jedem Klick ein Blütenblatt verliert.
11. [Eine Komponente, viele Gesichter](/de/books/demo/komponenten/eine-komponente-viele-gesichter/): dieselbe Komponente zweimal auf einer Seite und dazu im Hero und im Overlay.
