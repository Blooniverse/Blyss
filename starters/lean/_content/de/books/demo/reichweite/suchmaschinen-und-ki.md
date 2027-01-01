---
title: Von Suchmaschinen und KI gefunden
description: Jede Seite trägt strukturierte Daten nach Schema.org in einem Graphen, den Suchmaschinen und KI-Assistenten ohne Plugin lesen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 1
translationKey: demo-reach-search-engines
tags: [seo, ki, json-ld, front matter]
---

Suchmaschinen und Assistenten auf Basis künstlicher Intelligenz (KI) verstehen eine Seite besser, wenn sie ihnen sagt, was sie ist. Blyss schreibt diese Beschreibung für Sie in jede Seite. Sie sagt, welche Art Text die Seite enthält und wer sie veröffentlicht. Außerdem nennt sie die zugehörige Website, das Buch und den Weg zur Seite.

## So sieht es aus

Dieses Dokument selbst trägt Schema.org-JSON-LD, einen kleinen Graphen von Angaben. Er steht in einem `<script>`-Element im HTML des Dokuments, wo Besuchende ihn nicht sehen. Ein Auszug daraus, ohne den Publisher, die Website und die Startseiten oberhalb des Dokuments:

```json
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#webpage",
      "url": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/",
      "name": "Von Suchmaschinen und KI gefunden",
      "description": "Jede Seite trägt strukturierte Daten nach Schema.org in einem Graphen, den Suchmaschinen und KI-Assistenten ohne Plugin lesen.",
      "inLanguage": "de",
      "publisher": { "@id": "https://example.com/#publisher" },
      "isPartOf": { "@id": "https://example.com/de/books/demo/reichweite/#webpage" },
      "mainEntity": { "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#article" }
    },
    {
      "@type": "TechArticle",
      "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#article",
      "url": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/",
      "name": "Von Suchmaschinen und KI gefunden",
      "description": "Jede Seite trägt strukturierte Daten nach Schema.org in einem Graphen, den Suchmaschinen und KI-Assistenten ohne Plugin lesen.",
      "inLanguage": "de",
      "publisher": { "@id": "https://example.com/#publisher" },
      "mainEntityOfPage": { "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#webpage" },
      "workTranslation": [{ "@id": "https://example.com/en/books/demo/reach/search-engines-and-ai/#article" }],
      "headline": "Von Suchmaschinen und KI gefunden",
      "author": {
        "@type": "Organization",
        "name": "Blooniverse",
        "url": "https://blooniverse.com",
        "sameAs": "https://github.com/Blooniverse"
      },
      "keywords": [
        { "@id": "https://example.com/de/tags/seo/#term" },
        { "@id": "https://example.com/de/tags/ki/#term" },
        { "@id": "https://example.com/de/tags/json-ld/#term" },
        { "@id": "https://example.com/de/tags/front-matter/#term" }
      ],
      "datePublished": "2027-01-01",
      "dateModified": "2027-01-01",
      "hasPart": [
        { "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#section-so-sieht-es-aus" },
        { "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#section-der-code" },
        { "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#section-so-gehts" },
        { "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#section-mehr-erfahren" }
      ]
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#breadcrumb",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Demo-Buch", "item": "https://example.com/de/books/demo/" },
        { "@type": "ListItem", "position": 2, "name": "Ihre Leserschaft erreichen", "item": "https://example.com/de/books/demo/reichweite/" },
        { "@type": "ListItem", "position": 3, "name": "Von Suchmaschinen und KI gefunden", "item": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/" }
      ]
    },
    {
      "@type": "WebPageElement",
      "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#section-so-sieht-es-aus",
      "url": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#so-sieht-es-aus",
      "name": "So sieht es aus",
      "position": 1
    },
    {
      "@type": "WebPageElement",
      "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#section-der-code",
      "url": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#der-code",
      "name": "Der Code",
      "position": 2
    },
    {
      "@type": "WebPageElement",
      "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#section-so-gehts",
      "url": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#so-gehts",
      "name": "So geht's",
      "position": 3
    },
    {
      "@type": "WebPageElement",
      "@id": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#section-mehr-erfahren",
      "url": "https://example.com/de/books/demo/reichweite/suchmaschinen-und-ki/#mehr-erfahren",
      "name": "Mehr erfahren",
      "position": 4
    }
  ]
}
```

Jede Art von Seite erhält den passenden Typ:

- Ein Beitrag ist ein `BlogPosting`, mit seinen Daten und Schlagwörtern.
- Ein Dokument ist ein `TechArticle`, mit denselben Angaben. Seine Seite ist Teil der Startseiten seines Kapitels und seines Buchs.
- Das Archiv, die Schlagwörter und die Seite eines Schlagworts sind jeweils eine `CollectionPage` mit der Liste ihrer Inhalte.
- Jede andere Seite ist eine `WebPage`.

Ein Beitrag oder ein Dokument und die zugehörige Seite sind zwei Knoten, die einander nennen (`mainEntity` und `mainEntityOfPage`). Die Seite hat ihren Platz in der Website; der Artikel hat Verfassende, Daten und Lizenz. Er nennt auch seine Schlagwörter und seine Quellen.

Jeder Abschnitt eines Textes ist ein Teil davon (`hasPart`): ein `WebPageElement` mit seiner Überschrift und dem Link, der dorthin führt. Ein Programm kann so auf einen Abschnitt statt auf die ganze Seite verweisen.

Ein Text nennt auch seine Übersetzungen (`workTranslation`), hier die englische Fassung dieses Dokuments.

Den ganzen Graphen sehen Sie im Quelltext dieser Seite: Suchen Sie dort nach `<script type="application/ld+json">`. Die Graphen aller deutschen Seiten stehen auch zusammen in einer Datei, [`/de/graph.jsonld`](/de/graph.jsonld).

## Der Code

Der Graph entsteht aus dem Front Matter und aus `blyss.config.js`, die Sie ohnehin schreiben. Das Front Matter dieses Dokuments:

```yaml
---
title: Von Suchmaschinen und KI gefunden
description: Jede Seite trägt strukturierte Daten nach Schema.org in einem Graphen, den Suchmaschinen und KI-Assistenten ohne Plugin lesen.
authors:
  - name: Blooniverse
    by: organization
    url: https://blooniverse.com
    github: Blooniverse
date: 2027-01-01
dateModified: 2027-01-01
order: 1
translationKey: demo-reach-search-engines
tags: [seo, ki, json-ld, front matter]
---
```

Dazu die Website und ihr Publisher in `blyss.config.js`:

```js
site: {
  name: "My Website",
  baseUrl: "https://example.com",
  publisher: {
    type: "Organization", // oder "Person"
    name: "Example Publisher",
    url: "https://example.com"
  },
  // …
},
```

## So geht's

1. Setzen Sie `site.name`, `site.baseUrl` und `site.publisher` in `blyss.config.js` auf Ihre tatsächlichen Werte.
2. Geben Sie jeder Seite einen `title` und eine `description`: Sie werden zu ihrem Namen und ihrer Beschreibung im Graphen.
3. Datieren Sie Ihre Beiträge mit `date` und nach einer späteren Änderung mit `dateModified`.
4. Erstellen Sie die Website und prüfen Sie eine Seite mit einem Validator für strukturierte Daten, etwa dem von Schema.org.

## Mehr erfahren

- [Veröffentlichung: Vor der Veröffentlichung](/de/books/blyss/bereitstellung/#vor-der-veröffentlichung)
- [Eigene Aussagen](/de/books/blyss/verfassen/seiten-und-beitraege/#eigene-aussagen): Fakten, die Blyss nicht kennt (auch mit anderen Vokabularen)
- [Veröffentlichung: Für KI-Agenten und andere Programme](/de/books/blyss/bereitstellung/#für-ki-agenten-und-andere-programme), über das Markdown jeder Seite, `/llms.txt` und `graph.jsonld`
