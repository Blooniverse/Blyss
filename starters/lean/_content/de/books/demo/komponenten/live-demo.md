---
title: Live-Demo
description: Lassen Sie Besuchende Markdown mit Beispielen Ihrer Wahl direkt in der Seite bearbeiten und sofort sehen, was Blyss daraus macht.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 9
translationKey: demo-components-live-demo
tags: [visualisierung, komponenten, markdown, interaktiv]
---

Zeigen statt erklären: Die Live-Demo stellt einen Editor neben sein Ergebnis. Besuchende probieren Markdown selbst aus und sehen, wie sich die Seite beim Tippen ändert. Sie wählen die Beispiele aus, und was Besuchende schreiben, bleibt in ihrem Browser.

## So sieht es aus

````{componentLiveDemo}
---
title: Probieren Sie ein Rezept
rows: 8
---

Wählen Sie ein Beispiel, ändern Sie es und sehen Sie das Ergebnis. **Zurücksetzen** holt das Beispiel zurück.

### Rezept

```markdown
## Limonade

- 3 Zitronen
- 1 Liter Wasser
- 2 Löffel *Honig*

1. Die Zitronen auspressen.
2. Wasser und Honig einrühren.
```

### Einkaufsliste

```markdown
- [x] Zitronen
- [ ] Honig
- [ ] Eiswürfel
```

### Hinweisbox

```markdown
> [!TIP]
> Kalt servieren, mit einem Zweig Minze.
```
````

## Der Code

Der Block enthält eine kurze Notiz, gefolgt von einem Beispiel pro `###`-Überschrift (jedes in einem eigenen Codeblock). Weil der Block selbst Codeblöcke enthält, ist sein eigener Zaun länger und hat vier Backticks:

`````markdown
````{componentLiveDemo}
---
title: Probieren Sie ein Rezept
rows: 8
---

Wählen Sie ein Beispiel, ändern Sie es und sehen Sie das Ergebnis. **Zurücksetzen** holt das Beispiel zurück.

### Rezept

```markdown
## Limonade

- 3 Zitronen
- 1 Liter Wasser
- 2 Löffel *Honig*

1. Die Zitronen auspressen.
2. Wasser und Honig einrühren.
```

### Einkaufsliste

```markdown
- [x] Zitronen
- [ ] Honig
- [ ] Eiswürfel
```

### Hinweisbox

```markdown
> [!TIP]
> Kalt servieren, mit einem Zweig Minze.
```
````
`````

## So geht's

- Schreiben Sie einen Block namens `{componentLiveDemo}`, dessen Zaun länger ist als die seiner Beispiele.
- Beginnen Sie nach Belieben mit einer Notiz. Geben Sie dann jedem Beispiel eine `###`-Überschrift und einen Codeblock mit seinem Markdown.
- Setzen Sie mit `rows` die Höhe des Editors, von 2 bis 40 Zeilen.
- Die Demo liest, was eine Seite liest: Tabellen, Aufgabenlisten, Code, Formeln, Hinweisboxen, Fußnoten und Mermaid-Diagramme. Andere Komponenten, Quellenangaben und Front Matter bleiben, wie sie geschrieben sind.

## Mehr erfahren

- [Markdown im Browser in der Dokumentation](/de/books/blyss/komponenten/#markdown-im-browser)
