---
title: Code highlighting
description: Code in colour, in almost any programming language, highlighted while the website is built.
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

Code is easier to read in colour. Name the language of a code block, and Blyss highlights it with highlight.js while it builds the website: the page needs no script for it, and readers see the colours at once.

## See it

```python
def greet(name: str) -> str:
    """Return a friendly greeting."""
    return f"Hello, {name}!"
```

```js
const prices = [4.5, 12, 7.25];
const total = prices.reduce((sum, price) => sum + price, 0);
console.log(`Total: ${total.toFixed(2)}`);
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
WHERE language = 'en'
ORDER BY published DESC;
```

:::{seealso} `backup.sh`
A callout can give a code block a title:

```bash
tar -czf "backup-$(date +%F).tar.gz" photos/
```
:::

## The code

````markdown
```python
def greet(name: str) -> str:
    """Return a friendly greeting."""
    return f"Hello, {name}!"
```

```js
const prices = [4.5, 12, 7.25];
const total = prices.reduce((sum, price) => sum + price, 0);
console.log(`Total: ${total.toFixed(2)}`);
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
WHERE language = 'en'
ORDER BY published DESC;
```

:::{seealso} `backup.sh`
A callout can give a code block a title:

```bash
tar -czf "backup-$(date +%F).tar.gz" photos/
```
:::
````

## How to

- Write the language after the three backticks that open a code block, such as `python`, `js`, `css`, `bash`, `yaml` or `sql`.
- Use any of the many languages that highlight.js knows; a block without a language or with an unknown one stays plain.
- Give a code block a title, such as the name of a file: put it in a callout between colons.
- Let long lines be: a code block scrolls sideways, also with the keyboard.

## Learn more

- [Code in "Markdown spice"](/en/books/blyss/authoring/markdown-spice/#code)
