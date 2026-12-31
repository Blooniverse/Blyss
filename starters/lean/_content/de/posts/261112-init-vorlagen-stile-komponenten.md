---
title: Vorlagen, Stile, Komponenten
description: Wo die Vorlagen, das Stylesheet und die Komponenten dieser Website liegen.
date: 2026-11-12
authors:
  - name: Blooniverse
    by: organization
translationKey: 261112-init-templates-styles-components
tags: [blyss]
---

Das HTML rund um den Inhalt stammt aus den Vorlagen in `templates/`: `document.html` enthält den Rahmen jeder Seite mit der Navigation und der Fußzeile. `hero.html` und `overlay.html` enthalten den Hero der Startseiten und das Overlay. Drei weitere ordnen den Inhalt selbst an: `home.html` für die Startseiten, `page.html` für die übrigen Seiten und `post.html` für die Beiträge.

Das Aussehen stammt aus einem einzigen Stylesheet, `static/assets/css/main.css`. Die Startseiten enden mit dem Hero; auf den anderen Seiten wartet das Overlay als Leiste am unteren Fensterrand.

Der Schieberegler, die Galerie und die Blume sind Komponenten. Jede hat ihre Vorlage, ihr Stylesheet und ihr Skript in einem eigenen Verzeichnis in `components/`. Die Texte liegen in `_content/de/components/` und die Einstellungen in `blyss.config.js`. Der Hero und das Overlay zeigen die Komponenten aus `_content/de/hero.md` und `overlay.md`, jede mit eigenen Einstellungen und eigenem Text. Ein Block mit dem Namen einer Komponente zeigt sie in einer Seite oder einem Beitrag, wie hier den Schieberegler:

```{componentSlider}
```

Ein solcher Block ist eine Direktive, `{componentSlider}`, deren Optionen und Inhalt der Komponente eigene Einstellungen und einen eigenen Text geben. Der folgende Block legt in seinen Optionen Titel, Bereich und Schritte dieses Schiebereglers fest; darunter steht sein Text:

```{componentSlider}
---
title: Ein eigener Schieberegler
start: 0
end: 10
steps: []
---

Er reicht von 0 bis 10 und hat keine Schritte.
```
