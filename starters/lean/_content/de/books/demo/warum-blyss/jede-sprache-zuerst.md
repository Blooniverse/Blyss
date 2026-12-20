---
title: Jede Sprache zuerst
description: Blyss behandelt jede Sprache einer Website gleichberechtigt, von der URL bis zur Suchmaschine.
order: 2
translationKey: demo-languages
---

## Gleichberechtigt, nicht nachgereicht

In Blyss hat jede Sprache ihr eigenes Verzeichnis für Inhalte, ihre eigenen sauberen URLs wie `/de/books/demo/` und `/en/books/demo/` und ihre eigenen Texte, geschrieben für ihre Leserinnen und Leser. Keine Sprache ist bloß eine Übersetzungsschicht über einer anderen.

## Verknüpft durch einen Schlüssel

Seiten, die dasselbe in verschiedenen Sprachen sagen, teilen einen `translationKey`. Darüber verknüpft Blyss sie: Der Sprachumschalter führt zur selben Seite in der anderen Sprache, und Suchmaschinen erfahren über hreflang-Links von den Fassungen. `blyss check` listet die Seiten auf, denen noch eine Übersetzung fehlt, jeweils mit dem Befehl, der sie anlegt.

## So viele, wie Sie brauchen

Der Starter ist englisch und deutsch, doch Blyss nimmt seine Sprachen, ihre Reihenfolge und die Standardsprache aus `blyss.config.js`. Fügen Sie dort und in `_content/` eine dritte Sprache hinzu, und die Website wächst mit.
