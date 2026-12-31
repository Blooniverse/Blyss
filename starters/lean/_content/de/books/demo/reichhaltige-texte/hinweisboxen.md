---
title: Hinweisboxen
description: Anmerkungen, Tipps und Warnungen, die sich vom Text abheben, in zehn Arten und vier Farben.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 2
translationKey: demo-rich-texts-callouts
tags: [markdown, hinweisboxen]
---

Eine *Hinweisbox* hebt eine Anmerkung, einen Tipp oder eine Warnung vom umgebenden Text ab. So sehen Lesende das Wichtige auf einen Blick. Sie wählen die Art und, wenn Sie möchten, den Titel; die Farbe wählt Blyss.

## So sieht es aus

```{note}
Der Laden öffnet werktags um neun Uhr.
```

:::{tip} Zeit sparen an der Kasse
Bestellen Sie online und holen Sie Ihr Paket noch am selben Tag ab.
:::

:::{warning} Vorsicht, Stufe
Der Eingang hat eine einzelne **hohe Stufe**. Fragen Sie uns nach der Rampe.
:::

```{danger}
Lassen Sie brennende Kerzen nie unbeaufsichtigt.
```

:::{admonition} Öffnungszeiten an Feiertagen
:class: dropdown seealso
Wir öffnen von zehn bis vierzehn Uhr, außer an Neujahr.
:::

## Der Code

````markdown
```{note}
Der Laden öffnet werktags um neun Uhr.
```

:::{tip} Zeit sparen an der Kasse
Bestellen Sie online und holen Sie Ihr Paket noch am selben Tag ab.
:::

:::{warning} Vorsicht, Stufe
Der Eingang hat eine einzelne **hohe Stufe**. Fragen Sie uns nach der Rampe.
:::

```{danger}
Lassen Sie brennende Kerzen nie unbeaufsichtigt.
```

:::{admonition} Öffnungszeiten an Feiertagen
:class: dropdown seealso
Wir öffnen von zehn bis vierzehn Uhr, außer an Neujahr.
:::
````

## So geht's

- Öffnen Sie einen Block mit drei Backticks oder drei Doppelpunkten und der Art in geschweiften Klammern, etwa `{note}`, und schließen Sie ihn mit derselben Begrenzung.
- Wählen Sie aus zehn Arten in vier Farben: `note` und `important` informieren; `hint`, `seealso` und `tip` raten. `attention`, `caution` und `warning` mahnen zur Vorsicht; `danger` und `error` warnen vor Schaden.
- Schreiben Sie einen Titel hinter die Art, oder lassen Sie ihn weg. Ohne Titel trägt die Hinweisbox den Namen ihrer Art in der Sprache der Seite, etwa "Anmerkung".
- Nehmen Sie Doppelpunkte für eine Hinweisbox mit mehreren Absätzen oder einem Codeblock.
- Ergänzen Sie `:class: dropdown`, damit sich eine Hinweisbox erst bei einem Klick auf ihren Titel öffnet.

## Mehr erfahren

- [Hinweisboxen in "Markdown-Würze"](/de/books/blyss/verfassen/markdown-wuerze/#hinweisboxen)
