---
title: Ein Sonnensystem zum Erkunden
description: Mit wenigen Zeilen Markdown zeigt ein Widget die Planeten in drei Dimensionen dort, wo sie am gewählten Datum wirklich stehen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-widgets-solar-system
tags: [visualisierung, datenvisualisierung, widgets, wissenschaft, interaktiv, astronomie]
---

Wie viel passt in ein einziges [Widget](/de/books/demo/widgets/)? Ein ganzes Sonnensystem: Die Planeten umkreisen die Sonne in drei Dimensionen, jeder dort, wo er am angezeigten Datum wirklich steht.

## So sieht es aus

Ziehen Sie am Bild, um es zu drehen, und klicken Sie auf einen Planeten, um ihn zu besuchen. Saturn ist die Reise wert.

```{anywidget} /widgets/blyss/solar-system/solar-system.mjs
:css: /widgets/blyss/solar-system/solar-system.css

{
  "locale": "de",
  "speed": 10,
  "moments": [
    { "text": "1982: alle Planeten auf einer Seite der Sonne", "date": "1982-03-10" },
    { "text": "2012: Venus zieht vor der Sonne vorbei", "date": "2012-06-06T01:30Z", "zoom": 3 },
    { "text": "2020: Jupiter und Saturn treffen sich am Himmel", "date": "2020-12-21", "true": true, "zoom": 1.5 }
  ],
  "names": {
    "all": "Alle Planeten", "mercury": "Merkur", "venus": "Venus", "earth": "Erde", "mars": "Mars",
    "jupiter": "Jupiter", "saturn": "Saturn", "uranus": "Uranus", "neptune": "Neptun"
  },
  "labels": {
    "stage": "Sonnensystem. Die Pfeiltasten drehen es, Plus und Minus zoomen. Die Tabelle darunter nennt die Positionen.",
    "play": "Zeit laufen lassen", "pause": "Zeit anhalten", "speed": "Tempo", "date": "Datum", "today": "Heute", "true": "Wahre Abstände", "closer": "Näher", "farther": "Weiter weg",
    "tilt": "Neigung", "full": "Vollbild", "table": "Positionen als Tabelle", "planet": "Planet", "angle": "Winkel um die Sonne",
    "sun": "Von der Sonne", "earth": "Von der Erde", "light": "Licht braucht", "orbit": "Ein Umlauf"
  }
}
```

Zum Ausprobieren:

- **Ihr Geburtstag**: Wählen Sie das Datum, und sehen Sie, wo die Planeten standen.
- **Wahre Abstände**: Setzen Sie das Häkchen, und die inneren Planeten schrumpfen zu einem Punkt neben der Sonne. Das Bild zeigt sie zunächst weiter auseinander und alle Planeten viel zu groß – sonst könnten Sie sie nicht sehen.
- **Ein Moment**: Ein Klick auf einen der drei Buttons bringt Sie dorthin. Als sich Jupiter und Saturn 2020 trafen, standen die Erde und die beiden auf einer Linie.
- **Die Zahlen**: Öffnen Sie "Positionen als Tabelle" unter dem Bild. Planeten mit demselben Winkel stehen von der Sonne aus in derselben Richtung. Die Tabelle folgt dem Datum und dient auch Besuchenden, die das Bild nicht sehen.

Mit der Tastatur drehen die Pfeiltasten das Bild; + und − zoomen. Auf einem Touchscreen dreht ein Finger es, und zwei Finger zoomen. Der Regler "Neigung" kippt das Bild; bewegt sich ein Finger auf oder ab, scrollt er die Seite. Für Besuchende, die weniger Bewegung bevorzugen, steht die Zeit still, bis sie sie starten.

## Der Code

Die ersten beiden Zeilen nennen das Widget und sein Stylesheet. Die Daten gehören Ihnen: die Sprache der Zahlen und Daten, die Momente mit ihren Texten und alle Wörter auf Deutsch. Dazu kommt das Tempo: die Zahl der Tage, die in einer Sekunde vergehen (1 bis 1000).

````markdown
```{anywidget} /widgets/blyss/solar-system/solar-system.mjs
:css: /widgets/blyss/solar-system/solar-system.css

{
  "locale": "de",
  "speed": 10,
  "moments": [
    { "text": "1982: alle Planeten auf einer Seite der Sonne", "date": "1982-03-10" },
    { "text": "2012: Venus zieht vor der Sonne vorbei", "date": "2012-06-06T01:30Z", "zoom": 3 },
    { "text": "2020: Jupiter und Saturn treffen sich am Himmel", "date": "2020-12-21", "true": true, "zoom": 1.5 }
  ],
  "names": {
    "all": "Alle Planeten", "mercury": "Merkur", "venus": "Venus", "earth": "Erde", "mars": "Mars",
    "jupiter": "Jupiter", "saturn": "Saturn", "uranus": "Uranus", "neptune": "Neptun"
  },
  "labels": {
    "stage": "Sonnensystem. Die Pfeiltasten drehen es, Plus und Minus zoomen. Die Tabelle darunter nennt die Positionen.",
    "play": "Zeit laufen lassen", "pause": "Zeit anhalten", "speed": "Tempo", "date": "Datum", "today": "Heute", "true": "Wahre Abstände", "closer": "Näher", "farther": "Weiter weg",
    "tilt": "Neigung", "full": "Vollbild", "table": "Positionen als Tabelle", "planet": "Planet", "angle": "Winkel um die Sonne",
    "sun": "Von der Sonne", "earth": "Von der Erde", "light": "Licht braucht", "orbit": "Ein Umlauf"
  }
}
```
````

## So geht's

1. Kopieren Sie den Block oben in eine Seite. Der Starter hat `solar-system.mjs` und `solar-system.css` in `widgets/blyss/solar-system/`.
2. Schreiben Sie eigene Momente, jeden mit einem `text` und einem `date` von 1800 bis 2050. Bei Bedarf kommt `"true": true` für wahre Abstände oder ein `zoom` hinzu. Ein Datum gilt als Mittag in koordinierter Weltzeit (UTC); für ein Ereignis von wenigen Stunden ergänzen Sie die Uhrzeit, wie in `"2012-06-06T01:30Z"`.
3. Legen Sie mit `"start": "1969-07-20"` ein erstes Datum fest; ohne es beginnt das Bild heute.
4. Übersetzen Sie für eine weitere Sprache die Wörter in `names` und `labels`. Ohne die beiden spricht das Widget Englisch, wie in der [englischen Übersetzung](/en/books/demo/widgets/solar-system/) dieses Dokuments.

Das Widget ist eine Datei von rund 32 Kilobyte und kommt ohne Bibliothek aus. Es lädt erst, wenn es in die Nähe des Fensters kommt. Die Bahnen stammen aus der [Tabelle der ungefähren Positionen](https://ssd.jpl.nasa.gov/planets/approx_pos.html) des Jet Propulsion Laboratory (JPL), das Raumsonden steuert. Sie sind genau genug für einen Blick an den Himmel, aber nicht für einen Flug zum Mars.

## Mehr erfahren

- [Widgets](/de/books/demo/widgets/), mit einem kleinen Widget für den Anfang
- [Widgets in der Dokumentation](/de/books/blyss/komponenten/#widgets), zum Selbstschreiben
