---
title: Galerie
description: Zeigen Sie eine Bildserie als Streifen, den Besuchende durchblättern, vergrößern und dessen Bildtexte sie lesen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: demo-components-gallery
tags: [komponenten, medien, abbildungen, storytelling]
---

Erzählen Sie eine Geschichte in Bildern: Die Galerie reiht Ihre Bilder auf und holt jeweils eines in die Mitte. Dort zeigt das Bild seinen Bildtext, und ein Klick oder Fingertipp vergrößert es. Sie schreiben eine einfache Liste von Bildern, um den Rest kümmert sich Blyss.

## So sieht es aus

Ein Tag am See, vom Morgengrauen bis zur Nacht. Blättern Sie mit den Pfeilen oder den Pfeiltasten weiter. Klicken oder tippen Sie auf das Bild in der Mitte, um es größer zu sehen: Auch dort blättern die Pfeiltasten weiter.

```{componentGallery}
---
title: Ein Tag am See
---

- ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel, die Sonne knapp über den Hügeln](/assets/img/blyss/books/demo/components/dawn.svg) Morgengrauen: das erste Licht auf dem Wasser
- ![Der See am Morgen unter einem hellblauen Himmel, mit grünen Hügeln](/assets/img/blyss/books/demo/components/morning.svg) Morgen: Die Hügel werden grün
- ![Der See am Mittag unter einem leuchtend blauen Himmel, die Sonne hoch oben](/assets/img/blyss/books/demo/components/noon.svg) Mittag: die Sonne im Zenit
- ![Der See bei Sonnenuntergang unter einem orangefarbenen Himmel, die rote Sonne tief rechts](/assets/img/blyss/books/demo/components/sunset.svg) Sonnenuntergang: Das Wasser leuchtet *orange*
- ![Der See in der Abenddämmerung unter einem violetten Himmel, mit dem ersten Stern](/assets/img/blyss/books/demo/components/dusk.svg) Abenddämmerung: Der erste Stern erscheint
- ![Der See bei Nacht unter einer Mondsichel und Sternen](/assets/img/blyss/books/demo/components/night.svg) Nacht: Mondlicht auf dem See
```

Dieselbe Galerie kann ganz anders aussehen. Diese zeigt nur den Abend, mit höheren Bildern, einer kaum wachsenden Mitte und langsamerem Blättern:

```{componentGallery}
---
title: Der Abend
heightOverall: 12rem
heightCenter: 110%
animationSpeedScrolling: 800ms
---

- ![Der See bei Sonnenuntergang unter einem orangefarbenen Himmel, die rote Sonne tief rechts](/assets/img/blyss/books/demo/components/sunset.svg) Sonnenuntergang
- ![Der See in der Abenddämmerung unter einem violetten Himmel, mit dem ersten Stern](/assets/img/blyss/books/demo/components/dusk.svg) Abenddämmerung
- ![Der See bei Nacht unter einer Mondsichel und Sternen](/assets/img/blyss/books/demo/components/night.svg) Nacht
```

## Der Code

Jede Galerie ist ein Block namens `{componentGallery}`. Ihre Einstellungen stehen zwischen den beiden Zeilen `---`, die Liste der Bilder folgt darauf:

````markdown
```{componentGallery}
---
title: Ein Tag am See
---

- ![Ein See im Morgengrauen unter einem pfirsichfarbenen Himmel, die Sonne knapp über den Hügeln](/assets/img/blyss/books/demo/components/dawn.svg) Morgengrauen: das erste Licht auf dem Wasser
- ![Der See am Morgen unter einem hellblauen Himmel, mit grünen Hügeln](/assets/img/blyss/books/demo/components/morning.svg) Morgen: Die Hügel werden grün
- ![Der See am Mittag unter einem leuchtend blauen Himmel, die Sonne hoch oben](/assets/img/blyss/books/demo/components/noon.svg) Mittag: die Sonne im Zenit
- ![Der See bei Sonnenuntergang unter einem orangefarbenen Himmel, die rote Sonne tief rechts](/assets/img/blyss/books/demo/components/sunset.svg) Sonnenuntergang: Das Wasser leuchtet *orange*
- ![Der See in der Abenddämmerung unter einem violetten Himmel, mit dem ersten Stern](/assets/img/blyss/books/demo/components/dusk.svg) Abenddämmerung: Der erste Stern erscheint
- ![Der See bei Nacht unter einer Mondsichel und Sternen](/assets/img/blyss/books/demo/components/night.svg) Nacht: Mondlicht auf dem See
```

```{componentGallery}
---
title: Der Abend
heightOverall: 12rem
heightCenter: 110%
animationSpeedScrolling: 800ms
---

- ![Der See bei Sonnenuntergang unter einem orangefarbenen Himmel, die rote Sonne tief rechts](/assets/img/blyss/books/demo/components/sunset.svg) Sonnenuntergang
- ![Der See in der Abenddämmerung unter einem violetten Himmel, mit dem ersten Stern](/assets/img/blyss/books/demo/components/dusk.svg) Abenddämmerung
- ![Der See bei Nacht unter einer Mondsichel und Sternen](/assets/img/blyss/books/demo/components/night.svg) Nacht
```
````

## So geht's

- Legen Sie Ihre Bilder in `static/` ab, zum Beispiel in `static/assets/img/`, und verlinken Sie sie mit `/assets/img/…`.
- Schreiben Sie einen Listenpunkt pro Bild: das Bild mit seinem Alternativtext, dann seinen Bildtext; der Bildtext darf Markdown wie *Hervorhebungen* enthalten.
- Setzen Sie `title` und jede Einstellung der Galerie im Block. `heightOverall` etwa ist die Höhe des Streifens, `heightExpanded` die des vergrößerten Bildes.
- Lassen Sie eine Einstellung weg, behält die Galerie die aus `components.componentGallery` in `blyss.config.js`.

## Mehr erfahren

- [Blöcke pro Verwendung in der Dokumentation](/de/books/blyss/komponenten/#blöcke-pro-verwendung)
