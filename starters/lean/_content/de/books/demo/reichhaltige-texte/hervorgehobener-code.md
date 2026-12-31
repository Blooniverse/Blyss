---
title: Hervorgehobener Code
description: Code in Farbe, in fast jeder Programmiersprache, hervorgehoben beim Erstellen der Website.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: demo-rich-texts-code
tags: [markdown]
---

In Farbe liest sich Code leichter. Nennen Sie die Sprache eines Codeblocks, und Blyss hebt ihn beim Erstellen der Website mit highlight.js hervor: Die Seite braucht dafür kein Skript, und Lesende sehen die Farben sofort.

## So sieht es aus

```python
def greet(name: str) -> str:
    """Gibt einen freundlichen Gruß zurück."""
    return f"Hallo, {name}!"
```

```js
const prices = [4.5, 12, 7.25];
const total = prices.reduce((sum, price) => sum + price, 0);
console.log(`Summe: ${total.toFixed(2)}`);
```

```css
.button:hover {
  background: #005180;
  color: #fff;
}
```

```sql
SELECT title, published
FROM posts
WHERE language = 'de'
ORDER BY published DESC;
```

:::{seealso} `backup.sh`
Eine Hinweisbox kann einem Codeblock einen Titel geben:

```bash
tar -czf "backup-$(date +%F).tar.gz" fotos/
```
:::

## Der Code

````markdown
```python
def greet(name: str) -> str:
    """Gibt einen freundlichen Gruß zurück."""
    return f"Hallo, {name}!"
```

```js
const prices = [4.5, 12, 7.25];
const total = prices.reduce((sum, price) => sum + price, 0);
console.log(`Summe: ${total.toFixed(2)}`);
```

```css
.button:hover {
  background: #005180;
  color: #fff;
}
```

```sql
SELECT title, published
FROM posts
WHERE language = 'de'
ORDER BY published DESC;
```

:::{seealso} `backup.sh`
Eine Hinweisbox kann einem Codeblock einen Titel geben:

```bash
tar -czf "backup-$(date +%F).tar.gz" fotos/
```
:::
````

## So geht's

- Schreiben Sie die Sprache hinter die drei Backticks, die einen Codeblock öffnen, etwa `python`, `js`, `css`, `bash`, `yaml` oder `sql`.
- Nutzen Sie jede der vielen Sprachen, die highlight.js kennt; ein Block ohne Sprache oder mit einer unbekannten bleibt schlicht.
- Geben Sie einem Codeblock einen Titel, etwa den Namen einer Datei: Setzen Sie ihn in eine Hinweisbox zwischen Doppelpunkten.
- Lassen Sie lange Zeilen ruhig stehen: Ein Codeblock lässt sich seitwärts scrollen, auch mit der Tastatur.

## Mehr erfahren

- [Code in "Markdown-Würze"](/de/books/blyss/verfassen/markdown-wuerze/#code)
