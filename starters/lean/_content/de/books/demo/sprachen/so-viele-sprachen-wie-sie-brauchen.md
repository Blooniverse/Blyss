---
title: So viele Sprachen, wie Sie brauchen
description: Eine dritte Sprache oder eine zehnte, mit einem Eintrag in der Konfiguration und einem Verzeichnis für die Inhalte.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
order: 4
translationKey: demo-languages-more
tags: [sprachen, konfiguration]
---

Englisch und Deutsch sind nur der Anfang des Starters. Vielleicht spricht Ihr Publikum auch Französisch, Portugiesisch oder Japanisch. Blyss gibt jeder Sprache denselben Rang, ohne Plugin und ohne Änderung an den Vorlagen.

## So sieht es aus

![Drei Seiten nebeneinander, jede mit einer eigenen Form markiert und unten durch eine Linie mit einem gemeinsamen Punkt verbunden](/assets/img/blyss/books/demo/languages/three-languages.svg)

Jede Sprache ist ein Eintrag in `blyss.config.js` und ein Verzeichnis in `_content/`. Die Reihenfolge der Einträge ist die Reihenfolge des Sprachwechslers. Der Schlüssel jeder Sprache, etwa `fr`, benennt ihr Verzeichnis und beginnt ihre URLs. Blyss selbst kennt weder Englisch noch Deutsch: Es übernimmt jede Sprache aus der Konfiguration.

## Der Code

Eine dritte Sprache (Französisch) in `blyss.config.js`, nach den beiden des Starters:

```js
site: {
  defaultLanguage: "en",
  languages: {
    en: { label: "English", locale: "en", /* … */ },
    de: { label: "Deutsch", locale: "de", /* … */ },
    fr: {
      label: "Français",
      locale: "fr",
      description: "Un site web multilingue, créé avec Blyss.",
      labels: {
        home: "Accueil",
        previous: "Précédent",
        next: "Suivant"
        // … und alle übrigen Labels der anderen Sprachen
      }
    }
  }
}
```

## So geht's

1. Ergänzen Sie die Sprache in `site.languages`, mit `label`, `locale`, einer `description` und denselben Labels wie die anderen Sprachen.
2. Ergänzen Sie in jedem Schritt des Sliders, `components.componentSlider`, eine Beschreibung in der neuen Sprache.
3. Legen Sie `_content/fr/` nach dem Vorbild von `_content/de/` an. Es braucht die Startseite, die Seite "Über uns", die Fehlerseite und die Startseite jedes Buchs. Ergänzen Sie die Texte von Hero, Overlay und Komponenten.
4. Übersetzen Sie Beiträge und Dokumente, sobald Sie so weit sind. Geben Sie ihnen denselben `translationKey` wie ihren Originalen.
5. Führen Sie `npx blyss check` aus: Es nennt jede Seite, der noch ihre französische Fassung fehlt.

## Mehr erfahren

- [Sprache hinzufügen](/de/books/blyss/konfiguration/#sprache-hinzufügen)
